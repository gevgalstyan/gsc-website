"use client";

/**
 * Auth-aware public header for desktop and mobile navigation.
 * It owns drawer focus/scroll behavior and the compact signed-in profile menu.
 */

import { LanguageSwitch } from "@/components/language-switch";
import { privacyProtectionEnabled } from "@/lib/privacy-protection";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Menu, UserCircle, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NotificationBell } from "@/components/notification-bell";
import { ThemeToggle } from "@/components/theme-toggle";
import { navigation } from "@/lib/site-data";
import type { Viewer } from "@/lib/viewer";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useBrowserViewer } from "@/hooks/use-browser-viewer";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

// ======================================================
// DESKTOP / MOBILE NAVIGATION
// ======================================================
export function Header({ onAuth, viewer, liveViewer }: { onAuth?: () => void; viewer: Viewer; liveViewer?: Viewer }) {
  const restoredViewer = useBrowserViewer(viewer, !liveViewer);
  const browserViewer = liveViewer ?? restoredViewer;
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { language } = useDashboardLanguage();
  const ru = language === "ru";
  const isAuthenticated = browserViewer.role !== "loggedOut";

  // Locks background scrolling and traps keyboard focus while the mobile drawer is open.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("button")?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Closes the desktop profile menu after an outside click or Escape key.
  useEffect(() => {
    if (!profileOpen) return;
    function closeProfile(event: MouseEvent) {
      if (!profileRef.current?.contains(event.target as Node)) setProfileOpen(false);
    }
    function closeProfileOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setProfileOpen(false);
    }
    document.addEventListener("mousedown", closeProfile);
    window.addEventListener("keydown", closeProfileOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeProfile);
      window.removeEventListener("keydown", closeProfileOnEscape);
    };
  }, [profileOpen]);

  function closeMenu() {
    setOpen(false);
  }

  function openAuth() {
    if (onAuth) onAuth();
  }
  async function signOut() {
    await getSupabaseBrowserClient()?.auth.signOut();
    router.replace("/");
  }

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  }

  const profileInitial = browserViewer.name.trim().charAt(0).toUpperCase() || "G";
  const profileControl = <div className="profile-control" ref={profileRef}>
    <button className="profile-trigger" type="button" aria-expanded={profileOpen} aria-haspopup="menu" onClick={() => setProfileOpen((value) => !value)}>
      {browserViewer.avatarUrl ? <Image src={browserViewer.avatarUrl} alt="" width={34} height={34} unoptimized /> : <span>{profileInitial}</span>}
      <b>{browserViewer.name}</b><ChevronDown size={15} />
    </button>
    {profileOpen && <div className="profile-menu" role="menu">
      <Link href="/account" role="menuitem" onClick={() => setProfileOpen(false)}>{ru ? "Личный кабинет" : "My account"}</Link>
      <Link href="/account#settings" role="menuitem" onClick={() => setProfileOpen(false)}>{ru ? "Профиль" : "Profile"}</Link>
      <Link href="/account#bookings" role="menuitem" onClick={() => setProfileOpen(false)}>{ru ? "Встречи и записи" : "Meetups & bookings"}</Link>
      {browserViewer.role === "admin" && <Link href="/admin" role="menuitem" onClick={() => setProfileOpen(false)}>{ru ? "Панель администратора" : "Admin dashboard"}</Link>}
      <button type="button" role="menuitem" onClick={signOut}>{ru ? "Выйти" : "Log out"}</button>
    </div>}
  </div>;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="wordmark" href="/" aria-label="GSC home">
          <Image src="/gsc-logo.jpg" alt={ru ? "Логотип Galstyan’s Speaking Club" : "Galstyan’s Speaking Club logo"} width={48} height={48} loading="eager" />
          <span><b>Galstyan&apos;s</b><small>Speaking Club</small></span>
        </Link>
        <nav className="desktop-nav" aria-label={ru ? "Главная навигация" : "Main navigation"}>
          {navigation.map((item) => <Link prefetch={false} className={isActive(item.href) ? "active" : undefined} aria-current={isActive(item.href) ? "page" : undefined} key={item.href} href={item.href}>{ru ? ({Home:"Главная",About:"О клубе",Meetups:"Встречи",Questions:"Вопросы", "How it works":"Как это работает",Community:"Сообщество",FAQ:"Вопросы и ответы",Contact:"Контакты"}[item.label] ?? item.label) : item.label}</Link>)}
        </nav>
        <div className="header-actions">
          <LanguageSwitch />
          <ThemeToggle compact />
          {isAuthenticated && <NotificationBell key={browserViewer.userId} initialNotifications={browserViewer.notifications} />}
          {browserViewer.authLoading ? <span role="status">{ru ? "Проверяем доступ…" : "Checking access…"}</span> : isAuthenticated ? profileControl : onAuth ? <button className="button button-small button-outline desktop-auth" onClick={openAuth}>{privacyProtectionEnabled ? (ru ? "Войти" : "Sign in") : (ru ? "Вступить / Войти" : "Join / Login")}</button> : <Link className="button button-small button-outline desktop-auth" href="/?auth=login">{privacyProtectionEnabled ? (ru ? "Войти" : "Sign in") : (ru ? "Вступить / Войти" : "Join / Login")}</Link>}
          <button ref={menuButtonRef} className="menu-button" onClick={() => setOpen(true)} aria-label={ru ? "Открыть меню" : "Open menu"} aria-expanded={open} aria-controls="mobile-navigation"><Menu /></button>
        </div>
      </div>
      {open && (
        <div ref={drawerRef} id="mobile-navigation" className="mobile-drawer" role="dialog" aria-modal="true" aria-label={ru ? "Меню навигации" : "Navigation menu"}>
          <div className="drawer-head">
            <span className="eyebrow">{ru ? "Навигация" : "Navigate"}</span>
            <button className="menu-button" onClick={() => { closeMenu(); menuButtonRef.current?.focus(); }} aria-label={ru ? "Закрыть меню" : "Close menu"}><X /></button>
          </div>
          <nav aria-label={ru ? "Мобильная навигация" : "Mobile navigation"}>
            {navigation.map((item, index) => (
              <Link prefetch={false} className={isActive(item.href) ? "active" : undefined} aria-current={isActive(item.href) ? "page" : undefined} key={item.href} href={item.href} onClick={closeMenu}>
                <span>0{index + 1}</span>{ru ? ({Home:"Главная",About:"О клубе",Meetups:"Встречи",Questions:"Вопросы", "How it works":"Как это работает",Community:"Сообщество",FAQ:"Вопросы и ответы",Contact:"Контакты"}[item.label] ?? item.label) : item.label}
              </Link>
            ))}
          </nav>
          {browserViewer.authLoading ? <p role="status">{ru ? "Проверяем доступ…" : "Checking access…"}</p> : isAuthenticated ? <div className="mobile-account-panel">
            <div className="mobile-account-heading">{browserViewer.avatarUrl ? <Image src={browserViewer.avatarUrl} alt="" width={38} height={38} unoptimized /> : <span>{profileInitial}</span>}<div><small>{ru ? "Вход выполнен:" : "Signed in as"}</small><strong>{browserViewer.name}</strong></div></div>
            <Link className="mobile-profile-link" href="/account" onClick={closeMenu}><UserCircle size={18} />{ru ? "Личный кабинет" : "My account"}</Link>
            <Link className="mobile-profile-link" href="/account#settings" onClick={closeMenu}>{ru ? "Профиль" : "Profile"}</Link>
            <Link className="mobile-profile-link" href="/account#bookings" onClick={closeMenu}>{ru ? "Встречи и записи" : "Meetups & bookings"}</Link>
            {browserViewer.role === "admin" && <Link className="mobile-profile-link" href="/admin" onClick={closeMenu}>{ru ? "Панель администратора" : "Admin dashboard"}</Link>}
            <button className="mobile-logout" type="button" onClick={signOut}>{ru ? "Выйти" : "Log out"}</button>
          </div> : onAuth ? <button className="button button-primary mobile-auth-action" onClick={() => { closeMenu(); openAuth(); }}>{privacyProtectionEnabled ? (ru ? "Войти" : "Sign in") : (ru ? "Вступить / Войти" : "Join / Login")}</button> : <Link className="button button-primary mobile-auth-action" href="/?auth=login" onClick={closeMenu}>{privacyProtectionEnabled ? (ru ? "Войти" : "Sign in") : (ru ? "Вступить / Войти" : "Join / Login")}</Link>}
          <p>{ru ? "Говорим по-английски." : "English ON."} <span>•</span> {ru ? "Сергиев Посад" : "Sergiev Posad"}</p>
        </div>
      )}
    </header>
  );
}
