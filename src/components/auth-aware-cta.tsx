"use client";
/** Reusable CTA renderer for logged-out visitors, members, and administrators. */

import { useBrowserViewer } from "@/hooks/use-browser-viewer";
import { privacyProtectionEnabled } from "@/lib/privacy-protection";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { resolveAuthCta, type AuthCtaKind } from "@/lib/auth-ui";
import type { ViewerRole } from "@/lib/viewer";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

// ======================================================
// AUTHENTICATION — SMART CTA SYSTEM
// ======================================================
export function AuthAwareCta({
  kind,
  role,
  className = "button button-primary",
  loggedOutLabel,
  loggedOutHref,
  adminDestination,
  onLoggedOutAuth,
}: {
  kind: AuthCtaKind;
  role: ViewerRole;
  className?: string;
  loggedOutLabel?: string;
  loggedOutHref?: string;
  adminDestination?: "account" | "admin";
  onLoggedOutAuth?: () => void;
}) {
  const viewer = useBrowserViewer();
  const ru = useDashboardLanguage().language === "ru";
  role = viewer.role;
  if (viewer.authLoading) return <button className={className} type="button" disabled aria-busy="true">{ru ? "Проверяем доступ…" : "Checking member access…"}</button>;
  if (privacyProtectionEnabled && role === "loggedOut") return <Link className={className} href="/login/">{ru ? "Войти" : "Sign in"} <ArrowRight /></Link>;
  const cta = resolveAuthCta(kind, role, { loggedOutLabel, loggedOutHref, adminDestination });
  const russianLabels: Record<string, string> = { "Join the club":"Вступить в клуб", "See membership":"Об участии", "Create your profile":"Создать профиль", "Sign in to book":"Войти, чтобы записаться", "Manage meetups":"Управлять встречами", "Book my place":"Записаться на встречу", "Admin dashboard":"Панель администратора", "View my profile":"Мой профиль", "View my dashboard":"Личный кабинет" };
  const label = ru ? (russianLabels[cta.label] ?? cta.label) : cta.label;
  if (role === "loggedOut" && onLoggedOutAuth) {
    return <button className={className} type="button" onClick={onLoggedOutAuth}>{label} <ArrowRight /></button>;
  }
  return <Link className={className} href={cta.href}>{label} <ArrowRight /></Link>;
}
