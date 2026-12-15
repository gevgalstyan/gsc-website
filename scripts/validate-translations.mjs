import crypto from "node:crypto";
import fs from "node:fs";

const EXPECTED_ENGLISH_HASH = "dc18d9559a612a6a1f12e095618164a39cb236d29948642ca959ac37253435e2";
const bank = JSON.parse(fs.readFileSync("src/data/questions.json", "utf8"));
const all = Object.entries(bank).flatMap(([category, items]) => items.map((question) => ({ ...question, category })));
const failures = [];
const assert = (condition, message) => { if (!condition) failures.push(message); };
const englishRecords = all.map(({ id, category, text, difficulty }) => ({ id, category, text, difficulty }));
const englishHash = crypto.createHash("sha256").update(JSON.stringify(englishRecords)).digest("hex");
const translated = all.filter((question) => Object.hasOwn(question, "translations"));
const iceBreakers = bank["Ice Breakers"] ?? [];
const travel = bank.Travel ?? [];
const translatedQuestions = [...iceBreakers, ...travel];
const otherQuestions = all.filter((question) => !["Ice Breakers", "Travel"].includes(question.category));

assert(all.length === 2000, `Expected 2,000 total questions; found ${all.length}`);
assert(iceBreakers.length === 100, `Expected 100 Ice Breakers; found ${iceBreakers.length}`);
assert(travel.length === 100, `Expected 100 Travel questions; found ${travel.length}`);
assert(translated.length === 200, `Expected exactly 200 translated questions; found ${translated.length}`);
assert(otherQuestions.length === 1800, `Expected 1,800 questions outside translated categories; found ${otherQuestions.length}`);
assert(otherQuestions.every((question) => !Object.hasOwn(question, "translations")), "A question outside Ice Breakers and Travel has a translation placeholder");
assert(englishHash === EXPECTED_ENGLISH_HASH, "An existing English ID, category, text, or difficulty changed");

const travelTranslationSet = new Set();
for (const question of translatedQuestions) {
  const russian = question.translations?.ru;
  assert(typeof russian === "string" && russian.trim().length > 0, `${question.id} has no Russian translation`);
  if (typeof russian !== "string") continue;
  assert(russian.trim() !== question.text.trim(), `${question.id} has a translation identical to its English source`);
  assert(/[А-Яа-яЁё]/u.test(russian), `${question.id} has no Russian Cyrillic characters`);
  assert(!russian.includes("�"), `${question.id} contains an invalid Unicode replacement character`);
  if (question.category === "Travel") {
    const normalized = russian.normalize("NFKC").toLocaleLowerCase("ru-RU").replace(/[\p{P}\p{S}\s]/gu, "");
    assert(!travelTranslationSet.has(normalized), `${question.id} repeats a Russian Travel translation`);
    travelTranslationSet.add(normalized);
  }
}

const levelCounts = Object.groupBy(all, (question) => question.difficulty);
assert((levelCounts.beginner?.length ?? 0) === 600, "Expected 600 beginner questions");
assert((levelCounts.intermediate?.length ?? 0) === 800, "Expected 800 intermediate questions");
assert((levelCounts.advanced?.length ?? 0) === 600, "Expected 600 advanced questions");

const longest = [...translatedQuestions].sort((left, right) =>
  (right.text.length + right.translations.ru.length) - (left.text.length + left.translations.ru.length),
)[0];

if (failures.length) {
  console.error(failures.map((failure) => `✗ ${failure}`).join("\n"));
  process.exit(1);
}

console.log("✓ 2,000 questions remain; English IDs, text, categories, and levels are unchanged");
console.log("✓ All 100 Ice Breakers and all 100 Travel questions have non-empty Russian translations");
console.log("✓ Exactly 200 questions have translations; the other 1,800 have no placeholder");
console.log("✓ Travel Russian translations are unique");
console.log("✓ Russian Cyrillic Unicode is valid");
console.log("✓ Global levels remain 600 beginner, 800 intermediate, 600 advanced");
console.log(`✓ Longest combined entry reviewed: ${longest.id} (${longest.text.length + longest.translations.ru.length} characters)`);
