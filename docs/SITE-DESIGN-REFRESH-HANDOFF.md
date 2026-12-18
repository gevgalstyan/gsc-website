# Recovered redesign handoff

Updated 2026-12-18. This is a local review build; production and production databases were not changed.

## Recovery and review branch

- Recovered commit: `9a191573e1ec7e1292dc49ccaf43272fad99b678` (`Refresh club site and add safe question editor`). It is a child of the reviewed production branch commit `7aa63cef1d3075818023e251cfe37d97e0167e56`.
- Review worktree: `D:\gsc-project\tmp\site-design-refresh-review`.
- Review branch: `codex/site-design-refresh-recovered`.
- Local implementation/fix commit: `5fa69ee38f477e426569e57557ca78a75cc91413` (on top of recovered `9a19157`).
- The original checkout at `D:\gsc-project\tmp\atnet` was preserved. Its previously uncommitted changes were copied into this separate review worktree; the original checkout was not reset or cleaned.
- Recovery searches found the commit in that original local repository/worktree. The parent checkout and `D:\gsc-website` did not contain it; the latter was left untouched. No checkout was reset or cleaned.
- Build output uses the ignored local `.env.local`; it is excluded from Git. The preview uses production-mode public Tatnet settings with registration and new bookings paused and legal date `2026-12-16`.

## What this work contains

Recovered from `9a19157`: restrained club identity and local photography, readable public meetups and homepage content during the account/booking pause, safer public social links, protected draft/publish question overrides, and regression coverage. The 2,000 source question records and their Russian translations remain bundled unchanged.

Additional local fixes: contact-page Russian copy now includes the eyebrow, breadcrumb and final local-club section; editor actions prevent duplicate submissions and report recoverable connection failures without exposing provider details; Windows build/test wrappers use the active Node npm CLI; representative navigation, policy, contact and dashboard controls meet the 44px touch-size target. The bilingual bundled-question override editor is explicitly disabled in this release until its migration and real Tatnet authorization/persistence flows are verified. Existing managed-question additions remain available.

The admin question editor stores bilingual changes as overlays keyed by the existing IDs. Drafts are not substituted into the published question library until the database publication operation succeeds. Existing authorization policies remain the boundary; this work did not weaken them.

## Local preview and screenshots

Open **http://127.0.0.1:3002**. This server is the separate recovered worktree preview; the existing server on port 3001 was left untouched. It serves the `out` directory produced by the production-mode build in this worktree.

Desktop and mobile review captures, including Russian contact, privacy, terms, cookies and the anonymous admin gate, are saved at:

- `D:\gsc-project\review-artifacts\site-design-refresh\before`
- `D:\gsc-project\review-artifacts\site-design-refresh\after`

The preview was checked at 1440px and 390px. The six audited routes (home, questions, contact, meetups, login and anonymous admin) returned HTTP 200 and their visible links, buttons, inputs and selects passed the 44px touch-target audit. Exported HTML for home, login, questions, contact, meetups, privacy, terms and cookies returned byte-for-byte identical content through port 3002 and the worktree's `out` files.

## Checks and evidence

Passed in this worktree:

- `npm run validate:questions`: 2,000 questions, 20 categories, 2,000 unique IDs; original English text and IDs preserved.
- `npm run validate:translations`: 2,000 non-empty Russian translations across all 20 categories; original English IDs, text, categories and levels unchanged.
- `npm run type-check` and `npm run lint`.
- `npm run build:auth-production` with legal date `2026-12-16`; the resulting non-secret build marker says `mode: production`, Tatnet configured, Turnstile configured and privacy protection enabled.
- `node scripts/verify-tatnet-preview.mjs --release`: production export targets the configured Tatnet project, pause flags are enabled, and all three legal exports retain the published date and wording.
- `npm run validate:static`: 27 HTML documents and 467 local link destinations.
- `npm run test:auth`: 42 tests; `npm run tatnet:schema:check`; `npm run test:tatnet`: 12 isolated PGlite tests.
- `npm run test:audit:browser`: 15/15 with synthetic browser/data fixtures. Targeted refinement browser tests passed for contact language switching and responsive help/policy layouts. `node scripts/verify-question-translations.mjs` passed its category, All Categories, Favorites, reveal/reset and copy checks at desktop/mobile sizes.
- Auth test diagnosis: the original 4 failures were fixture issues, not login/CAPTCHA defects. The static export test waited for `networkidle` while session activity continued and attempted browser navigation to text downloads/protected guest shells; profile save expected `age` although the form intentionally patches only requested `first_name` and `surname`. The fixtures now test exported resources directly and assert the actual requested fields. All mocked Auth browser cases passed: 78/78 across desktop/mobile. Missing-CAPTCHA and missing-Supabase safety fixtures passed. No live Tatnet account login was performed.
- The anonymous admin browser regression passes at narrow, desktop and iPhone-emulated widths and confirms the bilingual override editor is absent while the existing managed-question form remains available.

Automated browser fixtures and PGlite tests use synthetic sessions/data. They do **not** establish successful login with a real account or database authorization in Tatnet.

## Database and admin verification boundary

Migration prepared, **not applied**: `supabase/migrations/20261218090000_question_editor_overrides.sql`. `supabase/tatnet/install.sql` is generated for empty projects only and must not be used to replace an existing database.

Available database connection is the separate Supabase Cloud project `gsc` in `eu-west-3`; it is not Tatnet staging and was not modified. No isolated Tatnet staging project or real administrator/member test accounts were available. Therefore real admin create/edit/save/publish/unpublish/restore persistence, refresh behavior, public visibility, anonymous denial and ordinary-member denial remain unverified. Mocked admin interaction is not evidence for those operations.

To complete this verification, the owner must provide access to an isolated Tatnet staging project and real staging administrator plus ordinary-member accounts. In that project's Tatnet Studio SQL Editor, first verify its schema and migration history, then review and apply only `20261218090000_question_editor_overrides.sql`; afterward run the documented admin save/publish/unpublish/restore checks and direct anonymous/member denial checks against that same project. Do not apply this migration to Supabase Cloud or production as a substitute.

## Known limits and release state

- Public FAQ projection and search metadata remain static/build-time and are not immediately editable through the admin workspace.
- Real CMS, meetup, image storage and question overlay persistence were not tested against a staging database. No migrations were applied. The bilingual override editor must stay disabled until a real isolated Tatnet staging test completes.
- Chromium responsive emulation is not physical iPhone/Safari testing.
- GitHub read-only confirmation on 2026-12-18 shows current remote `timeweb-static` at `7aa63cef1d3075818023e251cfe37d97e0167e56`. The GitHub push path in this environment has previously failed with `SEC_E_NO_CREDENTIALS`, and the Timeweb credential/API path is only accessible from ordinary PowerShell; therefore no production branch change, database change or deployment occurred here. The prior publish attempt failed at the deployment-intent path, before rollback capture, Git push or any deploy request. Git had returned an absolute `D:/.../.git/worktrees/...` path; the script incorrectly joined that rooted path with the repository root, producing an invalid drive-qualified path. Resolution now distinguishes absolute drive/UNC paths from relative paths. Its Windows PowerShell 5.1 test exercises the actual worktree Git path and a relative path while running from outside the repository. The publishing script targets this branch and exact caller-supplied commit, checks the `7aa63cef1d3075818023e251cfe37d97e0167e56` production base as an ancestor (not necessarily the direct parent), preserves and checks legal date `2026-12-16`, verifies the unchanged question JSON and disabled editor gate, checks the ignored token file, records the previous successful deployment and a secret-free rollback procedure outside temporary folders, and tests public Auth/Tatnet, question translation, language and theme behavior after deployment. Offline curl-argument and Git-state tests passed under Windows PowerShell 5.1; no API credential or production API request was used in this environment. When run in ordinary PowerShell, it fetches production again and aborts if the branch advanced beyond the reviewed base.

## Recovery bundle

The verified Git bundle from the preceding recovery stage is at `D:\gsc-project\recovery\gsc-site-design-refresh-review-final.bundle`. The final prepared release bundle is at `D:\gsc-project\recovery\gsc-site-design-refresh-review-publish-pathfix.bundle`; it contains the review branch and verified remote-tracking base `7aa63cef1d3075818023e251cfe37d97e0167e56` (not the stale local branch of the same name).

The next step is to run `scripts/publish-timeweb.ps1` in ordinary Windows PowerShell with the ignored token file at `D:\gsc-project\tmp\tatnet\.env.timeweb.local`. Its `-ExpectedCommit` argument must match the exact current branch HEAD. It fetches GitHub before changing anything, captures rollback metadata from Timeweb, pushes only this reviewed commit to `timeweb-static`, waits for the matching deployment, and performs the public checks. No stale commit is embedded as the release target.
