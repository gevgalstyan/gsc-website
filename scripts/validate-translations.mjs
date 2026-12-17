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
const translationCategories = [
  "Ice Breakers", "Travel", "Funny", "Deep", "Career", "Movies", "Food",
  "Dreams", "Tech & AI", "Mindset & Habits", "Friendship & Relationships",
  "Would You Rather", "Storytelling", "Culture & Traditions", "Music", "Health & Lifestyle",
  "Education & Learning", "Nature & Environment", "Language & Communication", "Society & the Future",
];
const translatedQuestions = translationCategories.flatMap((category) => (bank[category] ?? []).map((question) => ({ ...question, category })));
const otherQuestions = all.filter((question) => !translationCategories.includes(question.category));

assert(all.length === 2000, `Expected 2,000 total questions; found ${all.length}`);
assert(translationCategories.every((category) => bank[category]?.length === 100), "Each translated category must contain exactly 100 questions");
assert(translated.length === 2000, `Expected exactly 2,000 translated questions; found ${translated.length}`);
assert(otherQuestions.length === 0, `Expected no questions outside translated categories; found ${otherQuestions.length}`);
assert(otherQuestions.every((question) => !Object.hasOwn(question, "translations")), "A question outside the twenty translated categories has a translation placeholder");
assert(englishHash === EXPECTED_ENGLISH_HASH, "An existing English ID, category, text, or difficulty changed");
for (const category of translationCategories) {
  const levelCounts = Object.groupBy(bank[category], (question) => question.difficulty);
  assert((levelCounts.beginner?.length ?? 0) === 30, `${category} should have 30 beginner questions`);
  assert((levelCounts.intermediate?.length ?? 0) === 40, `${category} should have 40 intermediate questions`);
  assert((levelCounts.advanced?.length ?? 0) === 30, `${category} should have 30 advanced questions`);
}

const translationSets = new Map(translationCategories.map((category) => [category, new Set()]));
for (const question of translatedQuestions) {
  const russian = question.translations?.ru;
  assert(typeof russian === "string" && russian.trim().length > 0, `${question.id} has no Russian translation`);
  if (typeof russian !== "string") continue;
  assert(russian.trim() !== question.text.trim(), `${question.id} has a translation identical to its English source`);
  assert(/[\u0400-\u04FF]/u.test(russian), `${question.id} has no Russian Cyrillic characters`);
  assert(!russian.includes("\uFFFD"), `${question.id} contains an invalid Unicode replacement character`);
  assert(!/\b(?:TODO|TBD|PLACEHOLDER)\b|\[(?:translation|перевод)\]|(?:перевод|translation)\s*[:—-]\s*(?:здесь|here)/iu.test(russian), `${question.id} contains a translation placeholder`);
  const normalized = russian.normalize("NFKC").toLocaleLowerCase("ru-RU").replace(/[\p{P}\p{S}\s]/gu, "");
  const translationSet = translationSets.get(question.category);
  assert(!translationSet.has(normalized), `${question.id} repeats a Russian ${question.category} translation`);
  translationSet.add(normalized);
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
console.log("✓ All twenty categories have 100 non-empty Russian translations each: " + translationCategories.join(", "));
console.log("✓ All 2,000 questions have Russian translations");
console.log("✓ Russian translations are unique within each translated category");
console.log("✓ Russian Cyrillic Unicode is valid");
console.log("✓ Global levels remain 600 beginner, 800 intermediate, 600 advanced");
console.log(`✓ Longest combined entry checked: ${longest.id} (${longest.text.length + longest.translations.ru.length} characters)`);
