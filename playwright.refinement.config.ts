import { defineConfig } from "@playwright/test";
export default defineConfig({
 testDir:"./tests/refinement",fullyParallel:true,workers:2,timeout:60000,
 use:{baseURL:"http://127.0.0.1:4175",headless:true,launchOptions:process.platform === "win32" ? {executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe"} : {}},
 projects:[{name:"chromium"}],
 webServer:{command:"node scripts/serve-static-export.mjs --port 4175",url:"http://127.0.0.1:4175",reuseExistingServer:process.env.GSC_REUSE_STATIC_PREVIEW === "1"},
});
