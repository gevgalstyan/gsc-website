"use client";
import { DataNotice } from "@/components/data-notice";
import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { AuthPasswordInput } from "./auth-password-input";
import styles from "./email-auth.module.css";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";
export function PasswordResetForm() {
  const ru = useDashboardLanguage().language === "ru";
  const ruRef = useRef(ru);
  useEffect(() => { ruRef.current = ru; }, [ru]);
  const [status, setStatus] = useState("Checking your secure link…");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const lock = useRef(false);
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const client = getSupabaseBrowserClient();
        const result = await client?.auth.getUser();
        if (!active) return;
        if (!result?.data.user?.email_confirmed_at || result.error) { setStatus(ruRef.current ? "Ссылка для сброса пароля недействительна или устарела. Запросите новую." : "This reset link is invalid or expired. Please request a new one."); return; }
        setReady(true); setStatus("");
      } catch { if (active) setStatus(ruRef.current ? "Не удалось проверить ссылку. Попробуйте ещё раз или запросите новую." : "We couldn’t check your link. Please try again or request a new one."); }
    })();
    return () => { active = false; };
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (lock.current) return;
    const form = new FormData(event.currentTarget); const password = String(form.get("password") ?? "");
    const nextErrors: Record<string, string> = {};
    if (password.length < 8) nextErrors.password = ru ? "Используйте не менее 8 символов." : "Use at least 8 characters.";
    if (password !== form.get("confirmation")) nextErrors.confirmation = ru ? "Пароли не совпадают." : "Passwords do not match.";
    setErrors(nextErrors); if (Object.keys(nextErrors).length) return;
    lock.current = true; setBusy(true); setStatus("");
    try {
      const client = getSupabaseBrowserClient();
      if (!client) throw new Error();
      const { error } = await client.auth.updateUser({ password });
      if (error) throw error;
      await client.auth.signOut({ scope: "local" });
      setDone(true); setStatus(ru ? "Пароль обновлён. Теперь можно войти с новым паролем." : "Your password has been updated. You can now log in with your new password.");
    } catch { setStatus(ru ? "Не удалось обновить пароль. Возможно, срок действия ссылки истёк; запросите новое письмо и попробуйте снова." : "We couldn’t update your password. The link may have expired; request a new reset email and try again."); }
    finally { lock.current = false; setBusy(false); }
  }
  return <>{ready && !done && <form className={styles.form} onSubmit={submit} noValidate aria-busy={busy}><DataNotice kind="password" /><fieldset disabled={busy}><AuthPasswordInput name="password" label={ru ? "Новый пароль" : "New password"} error={errors.password} /><AuthPasswordInput name="confirmation" label={ru ? "Повторите пароль" : "Confirm password"} error={errors.confirmation} /></fieldset><button className={styles.primary} disabled={busy}>{busy ? (ru ? "Обновляем…" : "Updating…") : (ru ? "Обновить пароль" : "Update password")}</button></form>}{status && <p className={done ? styles.success : styles.notice} role="status">{status}</p>}<Link className={styles.textButton} href={done ? "/login/" : "/forgot-password/"}>{done ? (ru ? "Войти" : "Log In") : (ru ? "Запросить новую ссылку" : "Request a new reset link")}</Link></>;
}
