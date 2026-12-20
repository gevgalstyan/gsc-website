"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

type Theme = "light" | "dark";

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const ru = useDashboardLanguage().language === "ru";
  const theme = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("gsc-theme-change", onStoreChange);
      return () => window.removeEventListener("gsc-theme-change", onStoreChange);
    },
    currentTheme,
    () => "light",
  );

  function toggleTheme() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try { localStorage.setItem("gsc-theme", next); } catch { /* Theme still works when Safari blocks storage. */ }
    window.dispatchEvent(new Event("gsc-theme-change"));
  }

  const isDark = theme === "dark";
  const label = ru ? (isDark ? "Переключить на светлую тему" : "Переключить на тёмную тему") : `Switch to ${isDark ? "light" : "dark"} mode`;
  return <button className={`theme-toggle${compact ? " theme-toggle-compact" : ""}`} type="button" onClick={toggleTheme} aria-label={label} title={label}>
    {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    {!compact && <span>{ru ? (isDark ? "Светлая" : "Тёмная") : (isDark ? "Light" : "Dark")}</span>}
  </button>;
}
