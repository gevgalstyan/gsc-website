/** Only local assets and the configured project's public site-media bucket. */
export function isSiteMedia(value: string | undefined, backend = process.env.NEXT_PUBLIC_SUPABASE_URL) {
  if (!value || /[\\\s]/.test(value)) return false;
  if (value.startsWith("/")) return !value.startsWith("//");
  if (!backend) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password &&
      url.origin === new URL(backend).origin &&
      url.pathname.startsWith("/storage/v1/object/public/site-media/");
  } catch {
    return false;
  }
}
