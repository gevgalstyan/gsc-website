export type ExistingPublicContentRow = {
  key: string;
  value: string;
  published_value: string | null;
};

/** Old schema has one copy only. Russian UI may use language-neutral assets and links, never stored prose. */
export function selectExistingPublicContent(
  language: "en" | "ru",
  rows: readonly ExistingPublicContentRow[],
): Record<string, string> {
  return Object.fromEntries(rows
    .filter((row) => language === "en" || row.key === "settings.logo" || row.key === "settings.club_name" || row.key.endsWith("_url"))
    .map((row) => [row.key, row.published_value ?? row.value]));
}
