/** Regression tests for missing static build settings; produces MOCK artifacts only. */
import { spawn, spawnSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { npmRunInvocation } from "./npm-invocation.mjs";
function runNpm(script, env) {
  const npm = npmRunInvocation(script);
  return spawnSync(npm.command, npm.args, { stdio: "inherit", env, shell: npm.shell });
}
async function waitForPreview(server) {
  const url = "http://127.0.0.1:4173/login/";
  for (let attempt = 0; attempt < 30; attempt++) {
    if (server.exitCode !== null) throw new Error("The isolated Auth fixture preview exited before tests started.");
    try { if ((await fetch(url)).status === 200) return; } catch { /* Wait for the local server socket. */ }
    await delay(250);
  }
  throw new Error("The isolated Auth fixture preview did not start on port 4173.");
}
let code = 0;
let server;
try {
  server = spawn(process.execPath, ["scripts/serve-static-export.mjs", "--port", "4173"], { stdio: "inherit" });
  await waitForPreview(server);
  for (const fixture of ["missing-captcha", "missing-supabase"]) {
    const env = { ...process.env, GSC_AUTH_TEST_FIXTURE: fixture };
    for (const script of ["test:auth:build", "test:auth:browser"]) {
      const browserEnv = script === "test:auth:browser" ? { ...env, GSC_REUSE_STATIC_PREVIEW: "1" } : env;
      const result = runNpm(script, browserEnv);
      if (result.error || result.status !== 0) { code = result.error ? 1 : result.status ?? 1; throw new Error(`Configuration fixture failed: ${fixture}`); }
    }
  }
} catch (error) { console.error(error.message); code ||= 1; }
finally {
  if (server && server.exitCode === null) {
    server.kill();
    await new Promise((resolve) => server.once("exit", resolve));
  }
  // Restore the normal mocked fixture for the complete browser suite. Still not deployable.
  const restored = runNpm("test:auth:build", { ...process.env, GSC_AUTH_TEST_FIXTURE: "" });
  if (restored.error || restored.status !== 0) code = restored.error ? 1 : restored.status ?? 1;
}
process.exitCode = code;
