"use client";

import { isSiteMedia } from "@/lib/site-media";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";
import Image from "next/image";
import Link from "next/link";
import { Instagram, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { socialLinks } from "@/lib/site-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { selectExistingPublicContent, type ExistingPublicContentRow } from "@/lib/public-content-locale";

export function Footer() {
  const ru = useDashboardLanguage().language === "ru";
  const [socialsInteracted, setSocialsInteracted] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    const client = getSupabaseBrowserClient();
    if (!client) return;
    let active = true;
    const controller = new AbortController();
    void client.from("site_content_public").select("key,value,published_value").eq("is_public", true).eq("published_is_enabled", true).abortSignal(controller.signal)
      .then(({ data }) => {
        if (!active || !data) return;
        setSettings(selectExistingPublicContent(ru ? "ru" : "en", data as ExistingPublicContentRow[]));
      }, () => { /* Keep authored footer links when the optional public projection is unavailable. */ });
    const refresh = () => { if (document.visibilityState === "visible") setRefreshVersion((version) => version + 1); };
    window.addEventListener("focus", refresh); document.addEventListener("visibilitychange", refresh);
    return () => { active = false; controller.abort(); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, [refreshVersion, ru]);

  const logo = isSiteMedia(settings["settings.logo"]) ? settings["settings.logo"] : "/gsc-logo.jpg";

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Image src={logo} alt="Galstyan’s Speaking Club logo" width={60} height={60} />
          <div><strong>{settings["settings.club_name"] || "Galstyan’s Speaking Club"}</strong><span>{ru ? "Говорим по-английски." : "English ON."}</span></div>
        </div>
      <div className="footer-entity"><p>{ru ? "Разговорный клуб английского языка в Сергиевом Посаде." : "English conversation club in Sergiev Posad."}</p><small>{ru ? "Организатор — Геворг Галстян" : "Hosted by Gevorg Galstyan"}</small></div>
      </div>
      <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Galstyan’s Speaking Club</span>
        <nav className="legal-links" aria-label={ru ? "Навигация в подвале сайта" : "Footer navigation"}><Link href="/about">{ru ? "О клубе" : "About"}</Link><Link href="/meetups">{ru ? "Встречи" : "Meetups"}</Link><Link href="/questions">{ru ? "Вопросы" : "Questions"}</Link><Link href="/how-it-works">{ru ? "Как это работает" : "How it works"}</Link><Link href="/community">{ru ? "Сообщество" : "Community"}</Link><Link href="/membership">{ru ? "Участие" : "Membership"}</Link><Link href="/faq">{ru ? "Вопросы и ответы" : "FAQ"}</Link><Link href="/contact">{ru ? "Контакты" : "Contact"}</Link><Link href="/privacy/">{ru ? "Конфиденциальность" : "Privacy"}</Link><Link href="/terms/">{ru ? "Условия" : "Terms"}</Link><Link href="/cookies/">{ru ? "Файлы cookie" : "Cookies"}</Link><Link href="/privacy-requests/">{ru ? "Запрос о данных" : "Data requests"}</Link></nav>
        <div className={`social-links${socialsInteracted ? " interacted" : ""}`} aria-label={ru ? "Социальные сети" : "Social media"}>
          {socialLinks.map((social) => <a className={`social-${social.label.toLowerCase()}`} key={social.label} href={settings[`settings.${social.label.toLowerCase()}_url`] || social.href} target="_blank" rel="noreferrer" aria-label={ru ? `Открыть GSC в ${social.label}` : `Follow GSC on ${social.label}`} onPointerDown={() => setSocialsInteracted(true)} onFocus={() => setSocialsInteracted(true)}>{social.label === "Telegram" ? <Send aria-hidden="true" /> : social.label === "Instagram" ? <Instagram aria-hidden="true" /> : <span aria-hidden="true">{social.label === "Threads" ? "@" : "VK"}</span>}</a>)}
        </div>
      </div>
    </footer>
  );
}
