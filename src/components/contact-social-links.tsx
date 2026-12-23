"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";
import { socialLinks } from "@/lib/site-data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { selectExistingPublicContent, type ExistingPublicContentRow } from "@/lib/public-content-locale";
import { SupportEmail } from "@/components/operator-details";

function safeHttpsLink(value: string | undefined, fallback: string) {
  if (!value) return fallback;
  try { return new URL(value).protocol === "https:" ? value : fallback; }
  catch { return fallback; }
}

export function ContactSocialLinks() {
  const ru = useDashboardLanguage().language === "ru";
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    const client = getSupabaseBrowserClient();
    if (!client) return;
    const controller = new AbortController();
    let active = true;
    void client.from("site_content_public").select("key,value,published_value").eq("is_public", true).eq("published_is_enabled", true).abortSignal(controller.signal)
      .then(({ data }) => {
        if (active && data) setSettings(selectExistingPublicContent(ru ? "ru" : "en", data as ExistingPublicContentRow[]));
      }, () => { /* Keep the checked-in public channel links when the projection is unavailable. */ });
    const refresh = () => { if (document.visibilityState === "visible") setRefreshVersion((version) => version + 1); };
    window.addEventListener("focus", refresh); document.addEventListener("visibilitychange", refresh);
    return () => { active = false; controller.abort(); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, [refreshVersion, ru]);

  const telegram = safeHttpsLink(settings["settings.telegram_url"] ?? settings["contact.telegram_url"], socialLinks[0].href);
  return <section className="section public-section public-contact-settings" aria-label={ru ? "Контакты клуба" : "Club contact links"}>
    <div><p className="dashboard-kicker">{ru ? "Связаться с клубом" : "Contact the club"}</p><h2>{ru ? "Новости и вопросы" : "Updates and questions"}</h2><p>{ru ? "Актуальные ссылки на каналы клуба и адрес поддержки." : "Current club channels and the support address."}</p><div className="public-actions"><a className="button button-primary" href={telegram} target="_blank" rel="noreferrer"><Send aria-hidden="true" />{ru ? "Канал Telegram" : "Telegram channel"}</a><SupportEmail /></div></div>
    <nav className="contact-social-list" aria-label={ru ? "Социальные сети" : "Social links"}>{socialLinks.slice(1).map((social) => <a key={social.label} href={safeHttpsLink(settings[`settings.${social.label.toLowerCase()}_url`], social.href)} target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" /><span>{social.label}</span></a>)}</nav>
  </section>;
}
