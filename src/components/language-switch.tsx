"use client";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";
import { useEffect } from "react";

/** One persistent site language control shared by public and dashboard chrome. */
export function LanguageSwitch() {
  const { language, setLanguage } = useDashboardLanguage();
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  return <div className="language-switch-group" role="group" aria-label={language === "ru" ? "Язык сайта" : "Website language"}>
    <button type="button" className="language-switch" lang="en" aria-label="English" aria-pressed={language === "en"} onClick={() => { if (language !== "en") setLanguage("en"); }}>EN</button>
    <button type="button" className="language-switch" lang="ru" aria-label="Русский" aria-pressed={language === "ru"} onClick={() => { if (language !== "ru") setLanguage("ru"); }}>РУ</button>
  </div>;
}
