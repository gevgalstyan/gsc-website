/** Regression tests for missing static build settings; produces MOCK artifacts only. */
import { spawnSync } from "node:child_process";
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const npmShell = process.platform === "win32";
let code = 0;
try {
  for (const fixture of ["missing-captcha", "missing-supabase"]) {
    const env = { ...process.env, GSC_AUTH_TEST_FIXTURE: fixture };
    for (const script of ["test:auth:build", "test:auth:browser"]) {
      const result = spawnSync(npmCommand, ["run", script], { stdio: "inherit", env, shell: npmShell });
      if (result.error || result.status !== 0) { code = result.error ? 1 : result.status ?? 1; throw new Error(`Configuration fixture failed: ${fixture}`); }
    }
  }
} catch (error) { console.error(error.message); code ||= 1; }
finally {
  // Restore the normal mocked fixture for the complete browser suite. Still not deployable.
  const restored = spawnSync(npmCommand, ["run", "test:auth:build"], { stdio: "inherit", env: { ...process.env, GSC_AUTH_TEST_FIXTURE: "" }, shell: npmShell });
  if (restored.error || restored.status !== 0) code = restored.error ? 1 : restored.status ?? 1;
}
process.exitCode = code;
