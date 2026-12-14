"use client";
import { useEffect } from "react";
import { OperatorDetails } from "@/components/operator-details";
import Link from "next/link";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";
import { legalDocuments, type LegalKind } from "@/lib/legal-data";
import { PublishedLegalContent } from "@/components/published-legal-content";
const publicationDate = process.env.NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE;
function openArchive() { document.querySelector("details#current-policy")?.setAttribute("open", ""); }
export function LegalDocument({ kind }: { kind: LegalKind }) {
  const { language } = useDashboardLanguage(); const ru = language === "ru";
  useEffect(() => { if (window.location.hash === "#current-policy") openArchive(); }, []);
  const document = legalDocuments[kind];
  return <main className="legal-main" lang={language}>
    <nav aria-label={ru ? "Путь к документу" : "Breadcrumb"}><Link href="/">{ru ? "Главная" : "Home"}</Link> / {ru ? document.titleRu : document.title}</nav>
    <span className="eyebrow">{ru ? "Документы клуба" : "Club documents"}</span><h1>{ru ? document.titleRu : document.title}</h1>
    {publicationDate && <p className="legal-effective">{ru ? "Действует с " : "Effective from "}<time dateTime={publicationDate}>{new Intl.DateTimeFormat(ru ? "ru-RU" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(publicationDate))}</time></p>}
    <nav className="legal-toc" aria-label={ru ? "Содержание документа" : "Document contents"}><strong>{ru ? "В этой редакции" : "In this revision"}</strong><ol>{document.sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{ru ? section.titleRu : section.title}</a></li>)}</ol></nav>
    <article className="legal-document">{document.sections.map(section => <section id={section.id} key={section.id}><h2>{ru ? section.titleRu : section.title}</h2>{(ru ? section.paragraphsRu : section.paragraphs).map((text, index) => <p key={index}>{text}</p>)}</section>)}
      <section id="privacy-contact"><h2>{ru ? "Связаться с организатором" : "Contact the organizer"}</h2><OperatorDetails /><p>{ru ? "Для обращений используется почта Beget. Не отправляйте пароли или коды входа. Уточните безопасный способ подтверждения личности перед отправкой документов." : "Support uses Beget email. Keep passwords and login codes private. Ask about secure identity verification before sending documents."}</p><Link href="/privacy-requests/">{ru ? "Подготовить запрос о данных" : "Prepare a data request"}</Link> · <Link href="/contact/">{ru ? "Контакты клуба" : "Club contact page"}</Link></section>
    </article>
    <nav className="policy-links" aria-label={ru ? "Другие документы" : "Related documents"}><Link href="/privacy/">{ru ? "Конфиденциальность" : "Privacy"}</Link><Link href="/terms/">{ru ? "Условия" : "Terms"}</Link><Link href="/cookies/">{ru ? "Хранилище браузера" : "Browser storage"}</Link><Link href="/faq/">FAQ</Link></nav>
    <details className="legal-current-version" id="current-policy"><summary>{ru ? `Прежний опубликованный текст · ${document.previousDateRu} · English` : `Previously published text · ${document.previousDate} · English`}</summary><p>{ru ? "Архивная редакция на английском языке." : "Archived English version."}</p><article lang="en"><PublishedLegalContent kind={kind} /></article></details>
    <Link className="button button-outline-dark legal-back-link" href="/">{ru ? "На главную GSC" : "Back to GSC"}</Link>
  </main>;
}
