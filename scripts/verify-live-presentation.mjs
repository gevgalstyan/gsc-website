import { chromium } from "@playwright/test";
import { existsSync } from "node:fs";

const origin = process.env.GSC_LIVE_VERIFY_ORIGIN ?? "https://galstyansspeakingclub.ru";
const browserPath = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((path) => existsSync(path));
const browser = await chromium.launch({ headless: true, ...(browserPath ? { executablePath: browserPath } : {}) });
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    const response = await page.goto(`${origin}/privacy/`, { waitUntil: "domcontentloaded", timeout: 60000 });
    if (response?.status() !== 200) throw new Error(`Privacy page returned HTTP ${response?.status() ?? "no response"}.`);

    const heading = page.locator("main h1").first();
    const englishHeading = await heading.innerText();
    const languageSwitch = page.locator(".language-switch");
    const themeSwitch = page.locator(".theme-toggle").first();
    if (!(await languageSwitch.isVisible()) || !(await themeSwitch.isVisible())) throw new Error("Language or theme control is not visible.");
    await languageSwitch.click();
    await page.waitForFunction((previous) => document.querySelector("main h1")?.textContent?.trim() !== previous, englishHeading);
    const russianHeading = await heading.innerText();
    if (russianHeading === englishHeading || !(await languageSwitch.getAttribute("aria-label"))?.toLowerCase().includes("английский")) {
      throw new Error("Language switch did not reveal the Russian policy text.");
    }
    await themeSwitch.click();
    const theme = await page.locator("html").getAttribute("data-theme");
    if (theme !== "dark") throw new Error("Theme control did not switch the document to dark mode.");
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction((expected) => document.querySelector("main h1")?.textContent?.trim() === expected, russianHeading);
    if ((await page.locator("html").getAttribute("data-theme")) !== "dark") throw new Error("Dark theme preference did not persist after refresh.");
    console.log(`Passed EN/RU and light/dark switching with refresh persistence at ${viewport.width}px.`);
    await context.close();
  }
} finally {
  await browser.close();
}
