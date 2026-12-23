# EN/RU localization verification

## Schema-compatible production release — 2026-12-24

This release is based on locally verified `origin/timeweb-static@b7fe52f8cc96e467a6f2622d7e7bc92b8a930412` in branch `codex/localization-existing-schema-release`. A fresh remote fetch has not been verified in this environment. It includes public interface localization and admin UI translations that use the legacy single-language CMS schema. It does **not** include or apply the bilingual CMS migration from the retained `codex/full-site-localization` branch at `34240a6bbb33768606719db016282238e99dc76c`.

A read-only PostgREST schema probe against the configured Tatnet endpoint used `limit=0` and returned no rows. Existing `site_content_public` / `site_faq_public` column selections returned HTTP 200; requests for `value_ru` / `question_ru` returned missing-column errors. No production data was read or modified beyond schema validation.

The legacy public projection has one prose value. When Russian is selected, the homepage now keeps checked-in reviewed Russian copy instead of overlaying single-language CMS prose; only neutral links, logo and the club name are retained from CMS settings. English continues to use published English CMS copy. User-authored meetup descriptions and other records without a stored translation remain in the language supplied by their author and are not represented as fully localized.

Admin controls and editor chrome use EN/RU copy. Existing page and FAQ editors still operate on the legacy single-language fields; the Russian UI explicitly warns that switching the interface does not translate saved CMS text. No bilingual fields, new public projections or migration-dependent controls are included. Authenticated real-admin/member behavior remains unverified in this environment.

The release keeps all 2,000 English questions and their 2,000 Russian translations, separate from the website language switch. Existing legal effective date and registration/booking safeguards remain unchanged. No database migration or production data write is part of this release.

### Final schema-compatible preflight — 2026-12-24

- `npm run validate:translations`, `npm run validate:questions`, `npm run type-check`, `npm run lint`, `npm run test:auth` (44 passed), `npm run test:tatnet` (12 passed), the public-content locale unit test (2 passed), the production build, `scripts/verify-tatnet-preview.mjs --release`, and `npm run validate:static` passed. Static validation covered 27 HTML documents and 472 local links.
- Playwright audit: all 96 cases passed, including the 72 route/state localization cases and CMS/admin/error fixtures at 320px, 1440px, and 375px iPhone Chromium emulation. These use controlled mock sessions and prove UI behavior only, not real account authorization or database writes.
- A read-only live schema probe checked legacy public projections and missing Russian columns; no rows were returned and no data was modified. Source inspection plus fixture requests confirm the admin dashboard no longer queries `question_overrides`; the bilingual bundled-question editor remains hard-disabled.
- The prepared public build used the Tatnet configuration copied locally to ignored `.env.local`; the verifier confirmed its Tatnet host, configured public key, privacy pause, and legal effective date `2026-12-16`. The browser test artifact is separate and must never be deployed.
- `src/data/questions.json` is byte-for-byte unchanged from the local production base `b7fe52f8cc96e467a6f2622d7e7bc92b8a930412`; both validators confirm all 2,000 English/Russian pairs remain present. No `supabase/` file changed.
- The full bilingual CMS implementation remains saved on `codex/full-site-localization` at `34240a6bbb33768606719db016282238e99dc76c`. It is not part of this release; the reduced release does not need a second database or staging project.
- The local Timeweb script safety checks for the exact release commit, production ancestry, Git worktree path resolution and `curl.exe` argument formation passed without network access or credentials. Deployment was not attempted: the ignored `.env.timeweb.local` token file is absent in this worktree, and fresh GitHub authentication is unavailable in this environment. No push or production change occurred.

The full audit suite also contains unrelated legacy photo/admin fixture scenarios. They were not used as release evidence. Real Tatnet administrator/member sessions and actual CMS save/publish persistence remain unverified. User-authored meetup descriptions and other records with no Russian value remain in their authored language; this release does not claim those dynamic records are translated.

## Earlier full-localization audit (historical snapshot)

This matrix and the notes beneath it record the broader `codex/full-site-localization` audit as of 2026-12-21. The schema-compatible release status above supersedes its claims about admin translations and publication scope; the protected real-account limits remain applicable.

Checked 2026-12-21 in `D:\gsc-project\tmp\site-design-refresh-review`, branch `codex/full-site-localization`. The branch is based on the locally available `timeweb-static` commit `b7fe52f8cc96e467a6f2622d7e7bc92b8a930412`; fetching newer refs failed with Windows Git `SEC_E_NO_CREDENTIALS`, so remote freshness is unverified.

## Browser matrix

The focused Playwright suite passed 72 cases at 320px, 1440px, and iPhone 12 Mini Chromium emulation. Each listed public/static route was opened, switched to Russian and English, checked for its route’s expected heading/primary copy and active language state, refreshed in Russian, and checked for narrow-screen horizontal overflow. The `/how-it-works/` regression additionally checks the hero, question-library callout, FAQ and navigation persistence. This is route-level switching coverage; it is not a line-by-line linguistic audit of every conditional form state.

| Route / state | EN/RU status | Scope / limit |
|---|---|---|
| `/` | PASS | Primary hero and switching/persistence at all three widths |
| `/about/` | PASS | Primary heading and switching/persistence; default host biography now has RU copy |
| `/community/` | PASS | Primary heading and switching/persistence |
| `/contact/` | PASS | Primary heading and switching/persistence; guest pause notice is single-language |
| `/membership/` | PASS | Primary heading and switching/persistence; Russian tier names localized |
| `/meetups/` | PASS | Primary heading and switching/persistence; meetup records are authored content |
| `/questions/` | PASS | Interface heading and switching; 2,000 English learning questions remain English, with separate Russian reveal controls |
| `/faq/` | PASS | Primary heading and switching/persistence |
| `/privacy/` | PASS | Current public page heading and switching; archived original-language text is inside historical disclosure content |
| `/terms/` | PASS | Current public page heading and switching; archived original-language text is inside historical disclosure content |
| `/cookies/` | PASS | Primary heading and switching/persistence |
| `/privacy-requests/` | PASS | Primary heading and switching/persistence |
| `/login/` | PASS | Anonymous login form and switching; no real authentication performed |
| `/signup/` | PASS | Registration-paused state and switching |
| `/forgot-password/` | PASS | Anonymous recovery form and switching; no email sent |
| `/verify-email/` | PASS | Anonymous verification form and switching; no email sent |
| `/reset-password/` | PASS | Anonymous reset state and switching; no authenticated reset performed |
| `/auth/callback/` | PASS | Anonymous callback state and switching |
| `/auth/confirm/` | PASS | Missing-link confirmation state and switching |
| `/auth/verified/` | PASS | Anonymous “verification needed” state and switching |
| `/admin/` anonymous gate | PASS | Denial/loading shell only; authenticated dashboard is separately BLOCKED |
| `/account/` authenticated view | BLOCKED | Anonymous redirect was checked; no authorized real member session available |
| `/onboarding/` authenticated view | BLOCKED | Anonymous redirect was checked; no authorized real member session available |
| Authenticated `/admin/` dashboard, editors and dialogs | BLOCKED / known gap | Source inspection shows English-only dashboard and content-editor strings; no authorized admin session/fixture validated actual access in Tatnet |
| Exported `/404.html` | PASS | Both language states and heading verified at the three widths |
| Application error / loading states | BLOCKED | Error/loading components were source-reviewed and some strings localized, but the suite did not force every error boundary/provider failure |

## Implemented and checked

- The existing shared language preference remains authoritative (`gsc-language` and its cross-component event). The existing adjacent EN and РУ controls set explicit values, expose `aria-pressed`, and update `html[lang]`; reselecting the active language is a no-op.
- Public shell, pause notice, home, about, contact, membership, auth states, recovery states, notification controls and privacy-request interactions received targeted localization fixes. The help page regression verifies all previously mixed section landmarks.
- `npm run type-check`, `npm run lint`, question and translation validators, production build, Tatnet/privacy/legal release validator, static export validator and 72 browser cases passed. The legal build retained `2026-12-16`. The question validator confirms all 2,000 IDs, English texts, categories, levels and non-empty Russian translations are preserved.
- A local preview serves the final export at `http://127.0.0.1:4174`; it returned HTTP 200 for `/`, `/about/`, `/how-it-works/`, `/admin/`, and `/404.html`. Existing port 3001 was not used.

## Release blockers and intentional exceptions

- **Do not publish this branch as complete localization.** Authenticated admin dashboard and ContentEditor are English-only. The browser test only verifies the anonymous `/admin/` gate.
- The current `site_content` records and `site_faq_items` schema contain single-language values. The public CMS cannot reliably provide selected-language content or detect a missing translation. A reviewed bilingual schema/read/write migration and tests are needed. Do not apply it to production. No isolated Tatnet staging and no real staging admin/member accounts are available.
- Member/onboarding views have not been opened as a real authorized account. Real Tatnet Auth, RLS, CMS reads and member data states remain unverified. Local fixtures are not real authorization evidence.
- User-authored event/announcement/profile content, brand and proper names, contact identifiers and English learning questions are intentional language exceptions unless the product stores a verified translation. CMS-managed bilingual content is not yet a supported exception because its fields do not exist.
- GitHub write authentication and a fresh fetch are unavailable in this environment. No push, merge, Timeweb update or production deployment occurred. The current live commit was not verified.

## Deferred work

The migration-dependent bilingual CMS remains deferred. It requires the migration and real authenticated persistence/authorization checks before activation; no second database is required to publish this schema-compatible interface release. Current admin editor fields continue to read and write the existing single-language schema, with an explicit notice that the interface language does not translate saved copy. Real-account verification is a separate limitation, not a prerequisite for the static interface changes in this release.
