# EN/RU localization verification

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

## One action needed to finish protected localization safely

Provide access to an isolated Tatnet staging project with an authorized staging administrator and ordinary-member test accounts. The implementation then needs bilingual CMS fields and localized authenticated admin/member UI, followed by real persistence and authorization checks. This access must not be the old Supabase Cloud project or production.
