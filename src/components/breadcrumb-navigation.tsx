"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

const labels: Record<string, string> = {
  "/": "Главная", "/about": "О клубе", "/meetups": "Встречи", "/questions": "Вопросы",
  "/how-it-works": "Как это работает", "/community": "Сообщество", "/faq": "Вопросы и ответы",
  "/contact": "Контакты", "/membership": "Участие", "/privacy": "Политика конфиденциальности",
  "/terms": "Условия использования", "/cookies": "Файлы cookie", "/privacy-requests": "Запросы по персональным данным",
};

export function BreadcrumbNavigation({ label, path }: { label: ReactNode; path: string }) {
  const { language } = useDashboardLanguage();
  const ru = language === "ru";
  return <nav className="breadcrumbs" aria-label={ru ? "Навигационная цепочка" : "Breadcrumb"}>
    <Link href="/">{ru ? "Главная" : "Home"}</Link><span aria-hidden="true">/</span><span aria-current="page">{ru && labels[path] ? labels[path] : label}</span>
  </nav>;
}
