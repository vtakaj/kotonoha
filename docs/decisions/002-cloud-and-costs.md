English | [日本語](002-cloud-and-costs.ja.md)

# Decision 002: No cloud until a requirement needs it; then Supabase's free plan

Status: proposed by the assistant on 2026-12-09. Merging the pull request that adds this file is the owner's approval.

**Superseded in part on 2026-12-27** ([#54](https://github.com/vtakaj/kotonoha/issues/54#issuecomment-8105522238), [#202](https://github.com/vtakaj/kotonoha/issues/202#issuecomment-8105520154), [#392](https://github.com/vtakaj/kotonoha/issues/392#issuecomment-8105518190)): the premise that 1.0 runs with no cloud no longer holds. 1.0 includes the cloud: serving phrase sets and syncing the user's data (one's own phrases, the practice records and the settings), so the records (R-3) are no longer "No" in the table below. Supabase's free plan (item 2) is not decided again: the method, accounts, privacy, deletion and costs are decided on #202. Current source: [the cloud in 1.0](../requirements.md#the-cloud-in-10-2026-12-27). The rest is kept as the record.

The owner's condition: 「最初はなるべくお金かけたくない」 (spend as little as possible at first).

## Decision

1. Nothing runs in the cloud until work starts on a requirement that needs it. The first purpose, practising output, is built without it
2. When it is needed, start on Supabase's free plan: accounts and the database in one service
3. Money is spent in the order below, each step only when its reason arrives

## Which requirements need the cloud

| Requirement | Cloud | Why |
|---|---|---|
| Registering, practising, records, text-to-speech (R-1 to R-3, R-14) | No | Data is on the device; speech is the operating system's |
| User accounts (R-10) | Yes | Knowing who someone is across devices |
| Sharing, likes, hot, standards (R-4, R-6 to R-9) | Yes | Seeing other people's data |
| Asking the AI and registering the answer (R-15) | Yes | The key for an AI service cannot be put in the app |

## The order of spending

| Step | When | Cost |
|---|---|---|
| 1 | The move to Expo and the rest of stage 1. Simulators and the owner's own devices | Nothing |
| 2 | The owner wants the app on their iPhone every day | Apple Developer Program: 99 USD per year ([Apple](https://developer.apple.com/programs/whats-included/)) |
| 3 | Work starts on accounts, sharing, or study companions | Supabase free plan: 0 USD ([Supabase pricing](https://supabase.com/pricing)) |
| 4 | Work starts on asking the AI (R-15) | Pay per use. A limit is decided first |

Publishing on Google Play costs a one-time 25 USD registration ([Play Console Help](https://support.google.com/googleplay/android-developer/answer/6112435)). Installing directly on the owner's own Android device does not need it.

## Supabase's free plan, as checked on 2026-12-09

- 0 USD per month: 50,000 monthly active users, a 500 MB database, 2 active projects
- A free project is paused after 1 week of inactivity. During the prototype this means resuming it by hand when it has stopped
- The next plan starts at 25 USD per month

## Not checked

- Other services (Firebase, Cloudflare, and so on). Supabase was the choice made while planning, and only its free plan was checked now
- That Supabase runs locally in Docker for verification. Checked while planning, not again now
- What free on-device testing with Xcode allows without the paid program. Apple's comparison table lists it for free accounts; its limits were not checked
- The cost of an AI service, and of macOS runners in CI

## What this decision does not settle

- The shape of the data on the server, and who may read what
- Which AI service, and what is sent to it
- When to publish to the stores
