"use client";
import { DataNotice } from "@/components/data-notice";
import { FormEvent, useEffect, useRef, useState } from "react";
import { missingProfileColumns, dataLoadExplanation } from "@/lib/profile-schema";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { validateNames, type RegistrationDetails } from "@/lib/registration";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

import styles from "./email-auth.module.css";
export function MemberPersonalDetails({ userId }: { userId: string }) {
  const ru = useDashboardLanguage().language === "ru";
  const [revision,setRevision] = useState(0);
  const [legacy,setLegacy] = useState(false);
  const [details, setDetails] = useState<Pick<RegistrationDetails, "first_name" | "surname"> | null>(null);
  const [email, setEmail] = useState(""); const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false); const lock = useRef(false);
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const client = getSupabaseBrowserClient(); if (!client) return;
        const { data, error } = await client.from("profiles").select("first_name,surname,email").eq("id", userId).maybeSingle();
        if (!active) return;
        if (error) { setLegacy(missingProfileColumns(error)); setNotice(missingProfileColumns(error) ? "Additional personal fields are not enabled yet. Your main profile settings are available below; no profile information has been removed." : dataLoadExplanation(error)); return; }
        if (!data) { setNotice("Your profile record could not be found. Contact the club so it can be checked without replacing your account."); return; }
        setLegacy(false); setNotice("");
        setEmail(data.email ?? ""); setDetails({ first_name: data.first_name ?? "", surname: data.surname ?? "" });
      } catch { if (active) setNotice("We couldn’t load your personal details. Please try again later."); }
    })(); return () => { active = false; };
  }, [userId,revision]);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (lock.current) return;
    const form = new FormData(event.currentTarget);
    const values = { first_name: String(form.get("first_name") ?? "").trim(), surname: String(form.get("surname") ?? "").trim() };
    const validation = validateNames(values); setErrors(validation); if (Object.keys(validation).length) return;
    lock.current = true; setBusy(true); setNotice("");
    try {
      const result = await getSupabaseBrowserClient()?.from("profiles").update(values).eq("id", userId).select("id").single();
      setNotice(result && !result.error ? "Personal details saved." : "We couldn’t save your details. Please try again.");
    } catch { setNotice("We couldn’t reach the profile service. Please try again."); }
    finally { lock.current = false; setBusy(false); }
  }
  if (legacy) return null; // Optional fields are unavailable; the main profile editor remains usable.
  const renderedNotice = ru ? ({ "Additional personal fields are not enabled yet. Your main profile settings are available below; no profile information has been removed.": "Дополнительные личные поля пока недоступны. Основные настройки профиля доступны ниже; сведения из профиля не удалялись.", "Your profile record could not be found. Contact the club so it can be checked without replacing your account.": "Профиль не найден. Свяжитесь с клубом, чтобы его проверили и не заменяли ваш аккаунт.", "We couldn’t load your personal details. Please try again later.": "Не удалось загрузить личные данные. Повторите попытку позже.", "Personal details saved.": "Личные данные сохранены.", "We couldn’t save your details. Please try again.": "Не удалось сохранить данные. Повторите попытку.", "We couldn’t reach the profile service. Please try again.": "Не удалось связаться со службой профилей. Повторите попытку." } as Record<string, string>)[notice] ?? (notice ? "Не удалось загрузить личные данные. Повторите попытку." : "") : notice;
  return <section className={styles.panel} style={{ maxWidth: "none", marginBottom: 24 }} aria-label={ru ? "Личные данные" : "Personal details"} lang={ru ? "ru" : "en"}><h2>{ru ? "Личные данные" : "Personal details"}</h2>{details && <form className={styles.form} noValidate onSubmit={save} aria-busy={busy}><DataNotice kind="profile" /><p className={styles.intro}>{ru ? "Электронная почта" : "Email"}: {email || (ru ? "Указана в аккаунте авторизации" : "Available in your Auth account")}. {ru ? "Свяжитесь с клубом, если нужна помощь с её изменением." : "Contact the club if you need help changing it."}</p><fieldset disabled={busy}>{(["first_name","surname"] as const).map(field => <label key={field} className={styles.field}>
      {field === "first_name" ? (ru ? "Имя" : "First name") : (ru ? "Фамилия" : "Surname")}
      <input name={field} defaultValue={details[field]} maxLength={80} required aria-invalid={Boolean(errors[field])} />
      {errors[field] && <small role="alert">{errors[field]}</small>}
    </label>)}</fieldset><button className={styles.primary} disabled={busy}>{busy ? (ru ? "Сохраняем…" : "Saving…") : (ru ? "Сохранить личные данные" : "Save personal details")}</button></form>}{notice && <p className={styles.notice} role="status">{renderedNotice}</p>}{!details && !legacy && <button className={styles.textButton} type="button" onClick={()=>setRevision(value=>value+1)}>{ru ? "Повторить загрузку личных данных" : "Retry personal details"}</button>}</section>;
}
