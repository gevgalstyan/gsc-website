# Website redesign: verified baseline and local work

Inspected on 2026-12-18 in local branch `codex/site-design-refresh`, based on the read-only verified `timeweb-static` commit `7aa63cef1d3075818023e251cfe37d97e0167e56`. The root checkout and its untracked `.cache/` were left untouched. Production hosting and databases were not changed.

## Observed issues and changes

- The homepage used oversized decorative logo graphics and repeated promotional cards. Replaced that hero treatment with the existing club photography, clearer hierarchy, restrained orange accents and compact club information. Header/footer brand mark remains.
- During the registration/booking pause, public safe reads were also suppressed. Published meetup and public homepage content now remain readable; signup and booking mutations stay paused. Requests finish in content, empty, or retryable error states.
- Contact details now expose the published public social links with validated external URLs and existing static fallbacks.
- Admin already used protected tables/RLS for meetup and content operations. The bundled conversation library had no safe edit workflow. Added a bilingual draft/publish overlay keyed by existing question IDs; the 2,000 source question records are unchanged. This editor requires the new migration before it can persist against a database.
- Existing CMS public projections and SEO remain build-time/static. The admin content editor does not yet publish FAQ projection data to the public FAQ component or update exported metadata without a rebuild.
- The existing booking control allowed cancel-style interaction during the pause. It now disables all booking changes while the pause is enabled; server/database protections are unchanged.
- Browser test configurations used `python3`, which was unavailable in this Windows setup. They now use a small Node static-export server; auth mock builds use `npm.cmd` on Windows.

## Data and access safety

Question overrides preserve source IDs, ordering, category and level. Published overrides are public-readable; drafts are admin-only; writes require the existing admin predicate. SQL regression tests exercise draft privacy, publication and non-admin denial in an isolated database. No live schema or records were modified. `20261218090000_question_editor_overrides.sql` must be applied and verified in a review/staging database before testing real admin persistence. `supabase/tatnet/install.sql` is for an empty project only.

The public preview is a real Tatnet-configured static build with registration/booking protection enabled and legal effective date `2026-12-16`. The ignored local `.env.local` is not tracked. No credentials were added to source.

## Preview and evidence

The local preview is `http://127.0.0.1:3001`. Desktop and 390px mobile Chromium screenshots, including Russian contact/legal pages, are saved outside the repository in `D:\gsc-project\tmp\site-audit-after`; baseline screenshots are in `D:\gsc-project\tmp\site-audit-before`. Admin screenshots/tests use synthetic browser fixtures, not a real administrator account.

## Remaining verification

- Apply the new migration only to an authorized isolated staging database, then verify save, publish, unpublish and refresh persistence with an actual admin account; verify ordinary-member and anonymous denial against that database.
- Current public FAQ projection and dynamic SEO remain incomplete and should not be represented as instantly editable.
- No production deployment was requested or performed. Chromium emulation is not physical iPhone/Safari testing.
