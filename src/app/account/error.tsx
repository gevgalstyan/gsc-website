"use client";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

/** Human-readable recovery UI for a failed private account render. */

export default function AccountError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const ru = useDashboardLanguage().language === "ru";
  return <><DashboardNavigation/><main className="dashboard-shell"><section className="member-route-error" role="alert">
    <p className="dashboard-kicker">{ru ? "Личный кабинет" : "Member space"}</p>
    <h1>{ru ? "Сейчас не удалось загрузить аккаунт." : "We couldn’t load your account right now."}</h1>
    <p>{ru ? "Ваши данные не затронуты. Попробуйте ещё раз через минуту." : "Your data is safe. Please try again in a moment."}</p>
    <button className="button button-primary" type="button" onClick={reset}>{ru ? "Повторить" : "Try again"}</button>
  </section></main></>;
}
