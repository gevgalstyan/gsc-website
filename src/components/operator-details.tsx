"use client";

import Link from "next/link";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

export const operatorName = "Gevorg Galstyan Araikovich";
const email = "support@galstyansspeakingclub.ru";

export function SupportEmail() {
  return <a className="support-email" href={`mailto:${email}`}>{email}</a>;
}

export function OperatorDetails() {
  const ru = useDashboardLanguage().language === "ru";
  return <address className="operator-details" lang={ru ? "ru" : "en"}>
    <strong>{ru ? "Оператор и исполнитель" : "Data controller and service provider"}</strong>
    <div>{operatorName} ({ru ? "самозанятый" : "self-employed"})</div>
    <div>{ru ? "Адрес для корреспонденции" : "Correspondence address"} · <span lang="ru">141311, г. Сергиев Посад, ул. Вифанская, д. 136А</span></div>
    <div>{ru ? "Поддержка и персональные данные" : "Support and privacy"} · <SupportEmail /></div>
  </address>;
}

export function ContactText({ ru, en }: { ru: string; en: string }) {
  const { language } = useDashboardLanguage();
  return <span lang={language}>{language === "ru" ? ru : en}</span>;
}

export function ContactPanel() {
  const { language } = useDashboardLanguage();
  const ru = language === "ru";
  return <section className="section public-section public-note-panel" lang={language}>
    <h2>{ru ? "Поддержка и обращения" : "Support and requests"}</h2>
    <OperatorDetails />
    <p>{ru ? "Письма поступают в почтовый ящик Beget. Не присылайте пароли, коды входа или данные карт. Для запроса о персональных данных сначала уточните, как безопасно подтвердить личность." : "Messages go to a mailbox hosted by Beget. Keep passwords, login codes and card details private. For data requests, first ask how to verify your identity securely."}</p>
    <nav className="policy-links"><Link href="/privacy-requests/">{ru ? "Подготовить обращение" : "Prepare a request"}</Link><Link href="/privacy/">{ru ? "Обработка данных" : "Privacy policy"}</Link></nav>
  </section>;
}
