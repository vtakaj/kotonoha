# Work item 118: このアプリについて, with the licenses

## Request

#475 (the licenses in the app, following the dependencies), the link to the privacy policy and the contact inside the app (#478, required by Google Play), and `engines.node` (#487, point 3). All opened or planned on 2026-12-22 as preparation for the stores.

## Decisions

1. One row 「このアプリについて」 in the settings and a screen behind it with the policy, the contact and the licenses (assistant's choice).
2. The settings scroll below their title: with one more row, the version was at the very bottom of the simulator's screen (assistant's choice, seen on the simulator).
3. The list is made by a script of this repository, with no new dependency, and a test compares it with `package-lock.json` (assistant's plan, posted on #475).
4. Every package that is neither dev nor optional is listed, the same license text kept once (assistant's choice).
5. The change is kept as `work-items/118-about-licenses.patch` (assistant's choice).
