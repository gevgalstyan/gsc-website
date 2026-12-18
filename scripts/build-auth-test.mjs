// Builds an isolated-backend browser test artifact. NEVER deploy this out/.
import { spawnSync } from "node:child_process";
import { npmRunInvocation } from "./npm-invocation.mjs";
const fixture = process.env.GSC_AUTH_TEST_FIXTURE;
if (fixture && !["missing-captcha", "missing-supabase"].includes(fixture)) throw new Error("Unknown Auth test fixture.");
const npm = npmRunInvocation("build");
const result = spawnSync(npm.command, npm.args, { shell: npm.shell, stdio: "inherit", env: {
  ...process.env,
  NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE: "2026-10-29", GSC_AUTH_BUILD_MODE: "test",
  NEXT_PUBLIC_PRIVACY_PROTECTION_MODE: process.env.GSC_PRIVACY_TEST === "enabled" ? "enabled" : "disabled",
  NEXT_PUBLIC_SUPABASE_URL: fixture === "missing-supabase" ? "" : "https://gsc-auth-test.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: fixture === "missing-supabase" ? "" : "sb_publishable_browser-test-only",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: fixture === "missing-captcha" ? "" : "1x00000000000000000000AA",
} });
if (result.error) { console.error(`Build process could not run (${result.error.code ?? "unknown"}).`); process.exit(1); }
process.exit(result.status ?? 1);
