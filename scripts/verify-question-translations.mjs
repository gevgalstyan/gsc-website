import { readFileSync, existsSync } from "node:fs";
import { chromium } from "@playwright/test";

const questionBank = JSON.parse(readFileSync(new URL("../src/data/questions.json", import.meta.url), "utf8"));
const categoriesToCheck = [
  "Ice Breakers", "Travel", "Funny", "Deep", "Career", "Movies", "Food",
  "Dreams", "Tech & AI", "Mindset & Habits", "Friendship & Relationships",
  "Would You Rather", "Storytelling", "Culture & Traditions", "Music", "Health & Lifestyle",
  "Education & Learning", "Nature & Environment", "Language & Communication", "Society & the Future",
];
const origin = process.env.GSC_QUESTIONS_VERIFY_ORIGIN ?? "https://galstyansspeakingclub.ru";
const allQuestions = Object.values(questionBank).flat();
const browserPath = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((path) => existsSync(path));

for (const category of categoriesToCheck) {
  const questions = questionBank[category];
  if (!Array.isArray(questions) || questions.length !== 100 || questions.some((question) => !question.translations?.ru?.trim())) {
    throw new Error(category + " local translation data is incomplete.");
  }
}

const browser = await chromium.launch({ headless: true, ...(browserPath ? { executablePath: browserPath } : {}) });
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    for (const category of categoriesToCheck) {
      const expected = questionBank[category][0];
      const selectedIndex = allQuestions.findIndex((question) => question.id === expected.id);
      if (selectedIndex < 0) throw new Error(category + " question is absent from the complete question pool.");
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
      const page = await context.newPage();
      await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin });
      const response = await page.goto(origin + "/questions/?translation-check=" + Date.now(), {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      if (response?.status() !== 200) throw new Error("Questions route returned HTTP " + (response?.status() ?? "no response") + ".");
      if (await page.locator("#question-category").inputValue() !== "all") throw new Error("Questions route did not start in All Categories.");

      const next = page.locator(".next-question");
      await next.waitFor({ state: "visible", timeout: 30000 });
      await next.waitFor({ state: "visible" });
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await page.evaluate((index) => { Math.random = () => (index + 0.1) / 2000; }, selectedIndex);
      await next.click();
      const categoryLabel = page.locator(".question-card-top span");
      await categoryLabel.waitFor({ state: "visible" });
      if (!(await categoryLabel.innerText()).toLowerCase().includes(category.toLowerCase())) {
        throw new Error("All Categories did not select " + category + ".");
      }

      const english = page.locator(".question-english");
      if ((await english.innerText()) !== expected.text) throw new Error(category + " English source text changed or was misselected.");
      const translate = page.locator(".translate-question");
      await translate.waitFor({ state: "visible" });
      if ((await translate.getAttribute("aria-expanded")) !== "false" || await page.locator(".question-translation").count() !== 0) {
        throw new Error(category + " translation was visible before the user chose to reveal it.");
      }
      const assertAlignment = async () => {
        const { buttonBox, badgeBox } = await page.evaluate(() => {
          const button = document.querySelector(".translate-question");
          const badge = document.querySelector(".level-badge");
          if (!button || !badge) return { buttonBox: null, badgeBox: null };
          const buttonRect = button.getBoundingClientRect();
          const badgeRect = badge.getBoundingClientRect();
          return {
            buttonBox: { x: buttonRect.x, y: buttonRect.y, width: buttonRect.width, height: buttonRect.height },
            badgeBox: { x: badgeRect.x, y: badgeRect.y, width: badgeRect.width, height: badgeRect.height },
          };
        });
        if (!buttonBox || !badgeBox) throw new Error(category + " translation control or difficulty badge has no layout box.");
        const verticalOffset = Math.abs((buttonBox.y + buttonBox.height / 2) - (badgeBox.y + badgeBox.height / 2));
        const horizontalGap = buttonBox.x - (badgeBox.x + badgeBox.width);
        if (verticalOffset > 12 || horizontalGap < -2 || horizontalGap > 40 || buttonBox.x + buttonBox.width > viewport.width) {
          throw new Error(category + " Translate alignment failed at " + viewport.width + "px: vertical offset " +
            verticalOffset.toFixed(1) + "px, horizontal gap " + horizontalGap.toFixed(1) + "px.");
        }
      };
      await assertAlignment();
      await translate.click();
      if ((await page.locator(".question-translation p").innerText()) !== expected.translations.ru) {
        throw new Error(category + " Russian text in All Categories does not match questions.json.");
      }
      await page.getByRole("button", { name: "Hide translation", exact: true }).click();
      if (await page.locator(".question-translation").count() !== 0) throw new Error(category + " Hide translation left the translation visible.");
      await page.locator(".translate-question").click();
      await page.locator(".next-question").click();
      if ((await page.locator(".translate-question").getAttribute("aria-expanded")) !== "false" ||
          await page.locator(".question-translation").count() !== 0) {
        throw new Error(category + " translation visibility did not reset on next-question navigation.");
      }
      await page.getByRole("button", { name: "Previous", exact: true }).click();
      if ((await page.locator(".question-english").innerText()) !== expected.text ||
          await page.locator(".question-translation").count() !== 0) {
        throw new Error(category + " history navigation did not restore the English question with translation hidden.");
      }
      await page.getByRole("button", { name: "Copy", exact: true }).click();
      if ((await page.evaluate(() => navigator.clipboard.readText())) !== expected.text) {
        throw new Error(category + " copy behavior no longer copies the original English question.");
      }

      await page.getByRole("button", { name: "Favorite", exact: true }).click();
      await page.locator(".favorites-filter").click();
      await next.click();
      if ((await page.locator(".question-english").innerText()) !== expected.text) {
        throw new Error(category + " favorite did not remain selectable in Favorites.");
      }
      await assertAlignment();
      await page.locator(".translate-question").click();
      if ((await page.locator(".question-translation p").innerText()) !== expected.translations.ru) {
        throw new Error(category + " Russian text in Favorites does not match questions.json.");
      }
      console.log("Passed " + category + ": All Categories, Favorites, exact Russian text, navigation reset, English copy, and badge alignment at " + viewport.width + "px.");
      await context.close();
    }
  }
} finally {
  await browser.close();
}
