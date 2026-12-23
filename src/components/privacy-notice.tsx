"use client";
import Link from "next/link";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";
import { privacyProtectionEnabled } from "@/lib/privacy-protection";
export function PrivacyNotice({ compact = false }: { compact?: boolean }) {
  const ru = useDashboardLanguage().language === "ru";
  if (!privacyProtectionEnabled) return null;
  return <aside className={compact ? "privacy-protection-notice compact" : "privacy-protection-notice"} aria-label={ru ? "Статус регистрации и записи" : "Registration and booking status"}>
    <p lang={ru ? "ru" : "en"}>{ru ? <><strong>Регистрация и новая запись на встречи временно приостановлены.</strong> Информация и вопросы для практики остаются доступны. Для существующих аккаунтов доступна форма входа.</> : <><strong>Registration and new meetup bookings are temporarily paused.</strong> Information and practice questions remain available. The sign-in form remains available for existing accounts.</>}</p>
    {!compact && <div className="public-actions"><Link href="/login/">{ru ? "Войти" : "Sign in"}</Link><Link href="/privacy-requests/">{ru ? "Запрос о данных" : "Privacy request"}</Link></div>}
  </aside>;
}
