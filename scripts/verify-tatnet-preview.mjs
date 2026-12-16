// Local, read-only. Never print environment values or bundle content.
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import nextEnv from "@next/env";
nextEnv.loadEnvConfig(process.cwd(), false);
const origin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const status = JSON.parse(await readFile("out/auth-build-status.json","utf8"));
if (origin.protocol !== "https:" || !/^[a-z0-9-]+\.supa\.tatnet\.cloud$/.test(origin.hostname) ||
    !key?.startsWith("sb_publishable_") || status.mode !== "production" ||
    !status.privacy_protection_enabled || !status.turnstile_configured) {
  throw Error("Expected a Tatnet export with privacy protection and CAPTCHA configured.");
}
const dir = "out/_next/static/chunks";
let foundOrigin = false, foundKey = false;
for (const file of await readdir(dir,{recursive:true})) {
  if (!file.endsWith(".js")) continue;
  const js = await readFile(join(dir,file),"utf8");
  foundOrigin ||= js.includes(origin.origin);
  foundKey ||= js.includes(key);
  if (/https:\/\/[\w-]+\.supabase\.co\b|sb_secret_[\w-]+|-----BEGIN (?:RSA )?PRIVATE KEY/.test(js)) {
    throw Error("Unexpected hosted backend or private credential marker in browser code.");
  }
  for (const match of js.matchAll(/https:\/\/[\w-]+\.supa\.tatnet\.cloud\b/g)) {
    if (match[0] !== origin.origin) throw Error("Unexpected second Tatnet project.");
  }
}
if (!foundOrigin || !foundKey) throw Error("Configured Tatnet connection missing from browser bundle.");
console.log("Export matches the configured Tatnet project and public key. Privacy pause enabled.");

const releaseCheck = process.argv.includes("--release");
const initialLegalPublicationCheck = process.argv.includes("--initial-legal-publication");
if (releaseCheck || initialLegalPublicationCheck) {
  const date = process.env.NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) throw Error("Set NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE to the legal edition's publication date (YYYY-MM-DD).");
  if (initialLegalPublicationCheck) {
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Moscow" }).format(new Date());
    if (date !== today) throw Error("For the first publication of a new legal edition, set its effective date to the actual Moscow release day.");
  }
  for (const route of ["privacy", "terms", "cookies"]) {
    const html = await readFile(join("out", route, "index.html"), "utf8");
    if (!html.includes('dateTime="' + date + '"') && !html.includes('datetime="' + date + '"')) {
      throw Error("Missing legal publication date in " + route);
    }
    if (/review draft|not yet effective|проект для проверки|proposed revision/i.test(html)) throw Error("Unpublished wording in " + route);
  }
  console.log(initialLegalPublicationCheck
    ? "Initial legal publication date and wording checked in all three exports."
    : "Existing legal publication date and wording checked in all three exports; no requirement to change it to today's date.");
}
