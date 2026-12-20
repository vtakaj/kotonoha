import { readFileSync } from 'fs';
import { join } from 'path';

// There are no types for js-yaml. It is installed through expo and jest-expo, and is not in package.json.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const yaml = require('js-yaml') as { load: (text: string) => unknown };

type Step = { uses?: string; run?: string; name?: string; env?: Record<string, string> };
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
    expect(iosJob.if).toContain('outputs.ios');
    expect(androidJob.if).toContain('outputs.android');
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
    expect(echoFindings(text)).toEqual([]);
  });

  it('the echo check catches a secret printed through env', () => {
    const wf = (env: string, run: string) =>
      [
        'jobs:',
        '  j:',
        '    steps:',
        '      - name: s',
        '        env:',
        `          ${env}`,
        '        run: |',
        `          ${run}`,
      ].join('\n');
    const secret = 'K: "${{ secrets.K }}"';
    const token = 'T: "${{ steps.auth.outputs.access_token }}"';
    expect(echoFindings(wf(secret, 'echo "$K"'))).toHaveLength(1);
    expect(echoFindings(wf(token, 'echo "$T"'))).toHaveLength(1);
    expect(echoFindings(wf(secret, 'echo "$K" > /dev/stderr'))).toHaveLength(1);
    expect(echoFindings(wf(secret, `printf '%s' "$K" > "$RUNNER_TEMP/k"`))).toEqual([]);
    expect(echoFindings(wf(secret, 'echo "$K"; echo done > "$RUNNER_TEMP/k"'))).toHaveLength(1);
    expect(echoFindings(wf(secret, `printf '%s' "$K" > "$RUNNER_TEMP/k" && echo "$K"`))).toHaveLength(1);
    expect(
      echoFindings(wf(secret, `printf "%s" "$K" | base64 --decode > "$RUNNER_TEMP/k"`)),
    ).toEqual([]);
    expect(echoFindings(wf(secret, 'false || echo "$K"'))).toHaveLength(1);
    expect(echoFindings(wf(secret, 'echo "$K"; echo "$K"'))).toHaveLength(1);
  });

  it('each Play call prints the error body and fails', () => {
    const playSteps = androidJob.steps.filter((s) => /\$\{?PLAY_(UPLOAD_)?API\b/.test(s.run ?? ''));
    expect(playSteps).toHaveLength(4);
    for (const step of playSteps) {
      const run = step.run ?? '';
      expect(run).toMatch(/curl[^\n]*(\\\n[^\n]*)*-o "\$RUNNER_TEMP\//);
      expect(run).toContain('%{http_code}');
      expect(run).not.toContain('--fail-with-body');
      expect(run).toMatch(/2\?\?|\^2/);
      const status = /(\w+)=\$\(\s*curl/.exec(run)?.[1];
      const out = /-o "(\$RUNNER_TEMP\/[^"]+)"/.exec(run)?.[1];
      expect(status).toBeDefined();
      expect(out).toBeDefined();
      const branch = new RegExp(
        `if \\[\\[ ! "\\$\\{?${status}\\}?" == 2\\?\\? \\]\\]; then\\n([\\s\\S]*?)\\n\\s*fi\\b`,
      ).exec(run)?.[1];
      expect(branch).toBeDefined();
      expect(branch).toMatch(new RegExp(`echo[^\\n]*\\$\\{?${status}\\b`));
      expect(branch).toContain(`cat "${out}"`);
      expect(branch).toContain('exit 1');
    }
    for (const step of [playSteps[0], playSteps[1]]) {
      const out = /-o "(\$RUNNER_TEMP\/[^"]+)"/.exec(step.run ?? '')?.[1] as string;
      expect(step.run).toMatch(new RegExp(`jq [^\\n]*"${out.replace(/[$/]/g, '\\$&')}"`));
    }
  });

  it('the iOS job uses Xcode 27.2', () => {
    const ios = iosJob as Job & { 'runs-on'?: string };
    expect(ios['runs-on']).toBe('xcode-27');
    const at = ios.steps.findIndex((s) => /xcode-select -s \/Applications\/Xcode_27\.2\.app/.test(s.run ?? ''));
    const installAt = ios.steps.findIndex((s) => /npm ci/.test(s.run ?? ''));
    expect(at).toBeGreaterThanOrEqual(0);
    expect(installAt).toBeGreaterThan(at);
    const step = ios.steps[at] as Step & { 'continue-on-error'?: unknown };
    expect(step.run).not.toMatch(/\|\|\s*true/);
    expect(step['continue-on-error']).toBeUndefined();
  });

  it('the changes job reads the commit before the push through env', () => {
    const steps = jobs[firstJobName].steps as (Step & { env?: Record<string, string> })[];
    for (const s of steps) expect(s.run ?? '').not.toContain('github.event.before');
    const step = steps.find((s) =>
      Object.values(s.env ?? {}).some((v) => String(v).includes('github.event.before')),
    );
    expect(step).toBeDefined();
    const key = Object.keys(step?.env ?? {}).find((k) =>
      String(step?.env?.[k]).includes('github.event.before'),
    ) as string;
    const run = step?.run ?? '';
    const ref = '\\$\\{?' + key + '\\}?';
    expect(run).toMatch(new RegExp(`git fetch[^\\n]*${ref}`));
    expect(run).toMatch(new RegExp(`git show "?${ref}:app\\.json`));
    expect(run).toContain('HEAD^');
    expect(run).toContain('0000000000000000000000000000000000000000');
  });
});

// Lines of a `run` that print a variable set from a secret or the access token, unless redirected to a safe path.
function echoFindings(workflowText: string): string[] {
  type EnvStep = { run?: string; env?: Record<string, unknown> };
  const wf = yaml.load(workflowText) as { jobs: Record<string, { steps: EnvStep[] }> };
  const found: string[] = [];
  for (const job of Object.values(wf.jobs)) {
    for (const step of job.steps) {
      const names = Object.entries(step.env ?? {})
        .filter(([, v]) => /secrets\.|steps\.[\w-]+\.outputs\.access_token/.test(String(v)))
        .map(([k]) => k);
      for (const line of (step.run ?? '').split('\n')) {
        // A pipeline stays one command: its output goes where its last command sends it.
        const leaks = line.split(/;|&&|\|\|/).some(
          (command) =>
            /\b(echo|printf)\b/.test(command) &&
            names.some((n) => new RegExp(`\\$\\{?${n}\\b`).test(command)) &&
            !/>>?\s*["']?\$\{?(RUNNER_TEMP|GITHUB_OUTPUT|GITHUB_ENV)\b/.test(command),
        );
        if (leaks) found.push(line.trim());
      }
    }
  }
  return found;
}
