"use client";
import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { safeAuthDestination } from "@/lib/auth-redirect";
import styles from "@/components/email-auth.module.css";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";
function VerifiedEmail() {
  const ru = useDashboardLanguage().language === "ru";
  const params = useSearchParams(); const [state, setState] = useState<"checking" | "verified" | "error">("checking");
  useEffect(() => {
    let active = true;
    void (async () => { try { const result = await getSupabaseBrowserClient()?.auth.getUser(); if (active) setState(result?.data.user?.email_confirmed_at && !result.error ? "verified" : "error"); } catch { if (active) setState("error"); } })();
    return () => { active = false; };
  }, []);
  return <main className={styles.page}><section className={styles.panel}><Image className={styles.logo} src="/gsc-logo.jpg" alt={ru ? "Логотип Galstyan’s Speaking Club" : "Galstyan’s Speaking Club"} width={62} height={62} /><span className={styles.eyebrow}>{ru ? "Личный кабинет GSC" : "GSC member space"}</span><h1>{state === "verified" ? (ru ? "Электронная почта подтверждена" : "Email verified") : state === "checking" ? (ru ? "Проверяем почту…" : "Checking your email…") : (ru ? "Требуется подтверждение" : "Verification needed")}</h1><p className={styles.intro} role="status">{state === "verified" ? (ru ? "Готово. Добро пожаловать в Galstyan’s Speaking Club!" : "You’re all set. Welcome to Galstyan’s Speaking Club!") : state === "checking" ? (ru ? "Проверяем защищённый сеанс." : "Confirming your secure session.") : (ru ? "Не удалось подтвердить сеанс. Войдите или запросите новое письмо подтверждения." : "We couldn’t confirm a verified session. Log in or request another verification email.")}</p><Link className={styles.primary} href={state === "verified" ? safeAuthDestination(params.get("next"), "/account/") : "/login/"}>{state === "verified" ? (ru ? "Открыть личный кабинет" : "Open my member dashboard") : (ru ? "Войти" : "Log In")}</Link></section></main>;
}
export default function Page() { return <Suspense fallback={<main className={styles.page}>Checking verification…</main>}><VerifiedEmail /></Suspense>; }
