"use client";
import { usePathname } from "next/navigation";
import { LanguageSwitch } from "@/components/language-switch";
import { ThemeToggle } from "@/components/theme-toggle";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

/** Supplies the shared controls on standalone auth flows that do not render site navigation. */
export function RoutePreferences() {
  const pathname = usePathname();
  const ru = useDashboardLanguage().language === "ru";
  const normalizedPath = pathname?.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  const routesWithTheirOwnControls = ["/", "/about", "/how-it-works", "/community", "/contact", "/membership", "/meetups", "/questions", "/faq", "/account", "/admin", "/login", "/signup", "/forgot-password", "/verify-email", "/privacy", "/terms", "/cookies", "/privacy-requests"];
  const standalone = normalizedPath === "/reset-password" || normalizedPath?.startsWith("/auth/") || !routesWithTheirOwnControls.includes(normalizedPath ?? "");
  if (!standalone) return null;
  return <aside className="route-preferences" aria-label={ru ? "Настройки сайта" : "Website preferences"}><LanguageSwitch /><ThemeToggle compact /></aside>;
}
