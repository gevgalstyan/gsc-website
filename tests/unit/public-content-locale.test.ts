import test from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error Native Node TypeScript import.
import { selectExistingPublicContent } from "../../src/lib/public-content-locale.ts";

const rows = [
  { key: "home.hero.title", value: "English text", published_value: "Published English text" },
  { key: "settings.banner_text", value: "Event announcement", published_value: "Published announcement" },
  { key: "settings.logo", value: "/club.svg", published_value: "/club.svg" },
  { key: "settings.telegram_url", value: "https://t.me/example", published_value: "https://t.me/example" },
  { key: "settings.club_name", value: "Galstyan’s Speaking Club", published_value: "Galstyan’s Speaking Club" },
];

test("Russian UI does not display single-language public CMS prose from the legacy schema", () => {
  assert.deepEqual(selectExistingPublicContent("ru", rows), {
    "settings.logo": "/club.svg",
    "settings.telegram_url": "https://t.me/example",
    "settings.club_name": "Galstyan’s Speaking Club",
  });
});

test("English UI retains published CMS copy and neutral values", () => {
  assert.deepEqual(selectExistingPublicContent("en", rows), {
    "home.hero.title": "Published English text",
    "settings.banner_text": "Published announcement",
    "settings.logo": "/club.svg",
    "settings.telegram_url": "https://t.me/example",
    "settings.club_name": "Galstyan’s Speaking Club",
  });
});
