import { readFileSync } from 'fs';
import { join } from 'path';

// There are no types for js-yaml. It is installed through expo and jest-expo, and is not in package.json.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const yaml = require('js-yaml') as { load: (text: string) => unknown };

type Step = { uses?: string; run?: string; name?: string };
type Job = {
  needs?: string | string[];
  if?: string;
  environment?: string;
  permissions?: Record<string, string> | string;
  steps: Step[];
};
type Workflow = {
  on: {
    push?: { branches?: string[]; paths?: string[] };
    workflow_dispatch?: unknown;
    pull_request?: unknown;
    pull_request_target?: unknown;
  };
  permissions: Record<string, string>;
  concurrency: { group?: string; 'cancel-in-progress'?: boolean };
  jobs: Record<string, Job>;
};

const file = join(__dirname, '..', '.github', 'workflows', 'release.yml');
const text = readFileSync(file, 'utf8');
const workflow = yaml.load(text) as Workflow;

const jobs = workflow.jobs;
const firstJobName = Object.keys(jobs).find((name) => !jobs[name].environment) as string;
const buildJobs = Object.values(jobs).filter((job) => job.environment !== undefined);
const [iosJob, androidJob] = [
  Object.values(jobs).find((job) => job.steps.some((s) => /xcodebuild/.test(s.run ?? ''))) as Job,
  Object.values(jobs).find((job) => job.steps.some((s) => /bundleRelease/.test(s.run ?? ''))) as Job,
];

describe('the release workflow', () => {
  it('the workflow runs on main when app.json changes, and by hand', () => {
    expect(workflow.on.push?.branches).toEqual(['main']);
    expect(workflow.on.push?.paths).toContain('app.json');
    expect(workflow.on).toHaveProperty('workflow_dispatch');
    expect(workflow.on).not.toHaveProperty('pull_request');
    expect(workflow.on).not.toHaveProperty('pull_request_target');
  });

  it('each build job runs only when its number changed', () => {
    expect(firstJobName).toBeDefined();
    expect(iosJob).toBeDefined();
    expect(androidJob).toBeDefined();
    expect(iosJob).not.toBe(androidJob);
    for (const job of [iosJob, androidJob]) {
      const needs = ([] as string[]).concat(job.needs ?? []);
      expect(needs).toContain(firstJobName);
      expect(job.if).toContain('workflow_dispatch');
      expect(job.if).toMatch(new RegExp(`needs\\.${firstJobName}\\.outputs\\.[a-z_]+`));
    }
    // Each job looks at its own output.
    expect(iosJob.if).not.toEqual(androidJob.if);
  });

  it('the build jobs use the environment release and read-only permissions', () => {
    expect(buildJobs).toHaveLength(2);
    for (const job of buildJobs) expect(job.environment).toBe('release');
    expect(workflow.permissions).toEqual({ contents: 'read' });
    for (const job of Object.values(jobs)) {
      if (job.permissions === undefined) continue;
      expect(job.permissions).not.toBe('write-all');
      expect(Object.values(job.permissions)).not.toContain('write');
    }
    expect(workflow.concurrency['cancel-in-progress']).toBe(false);
  });

  it('the actions are pinned and few', () => {
    const uses = Object.values(jobs).flatMap((job) =>
      job.steps.flatMap((s) => (s.uses === undefined ? [] : [s.uses])),
    );
    expect(uses.length).toBeGreaterThan(0);
    for (const u of uses) {
      expect(u).toMatch(/^(actions\/[a-z-]+|google-github-actions\/auth)@[0-9a-f]{40}$/);
    }
    expect(uses.filter((u) => u.startsWith('google-github-actions/auth@'))).toHaveLength(1);
  });

  it('the Play upload goes edit, bundle, track, commit', () => {
    const script = androidJob.steps.map((s) => s.run ?? '').join('\n');
    const at = (needle: string) => script.indexOf(needle);
    expect(at('/edits')).toBeGreaterThanOrEqual(0);
    expect(at('/bundles')).toBeGreaterThan(at('/edits'));
    expect(at('tracks/internal')).toBeGreaterThan(at('/bundles'));
    expect(at(':commit')).toBeGreaterThan(at('tracks/internal'));
    const trackStep = androidJob.steps.find((s) => (s.run ?? '').includes('tracks/internal'));
    expect(trackStep?.run).toContain('"completed"');
  });

  it('no secret is echoed', () => {
    for (const job of Object.values(jobs)) {
      for (const step of job.steps) expect(step.run ?? '').not.toMatch(/set\s+-[a-z]*x/);
    }
    for (const line of text.split('\n')) {
      if (line.includes('secrets.')) expect(line).not.toMatch(/echo|printf/);
    }
  });
});
