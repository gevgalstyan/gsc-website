"use client";
/** Lightweight route skeleton while private member data is loading. */
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

export default function AccountLoading() {
  const ru = useDashboardLanguage().language === "ru";
  return <><DashboardNavigation/><main className="dashboard-shell" aria-busy="true" aria-label={ru ? "Загружаем личный кабинет" : "Loading your member space"}>
    <div className="dashboard-content account-loading-shell">
      <div className="member-skeleton member-skeleton-welcome" />
      <div className="member-skeleton-grid">{Array.from({ length: 4 }, (_, index) => <div className="member-skeleton" key={index} />)}</div>
      <div className="member-skeleton-grid member-skeleton-grid-wide">{Array.from({ length: 4 }, (_, index) => <div className="member-skeleton" key={index} />)}</div>
    </div>
  </main></>;
}
