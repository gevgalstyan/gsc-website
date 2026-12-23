"use client";
/* eslint-disable react-hooks/set-state-in-effect */

/**
 * Interactive public homepage composed from authored fallbacks and published CMS data.
 * It coordinates auth-aware CTAs, featured meetups, and the conversation deck.
 */

import Link from "next/link";
import { ArrowDown, ArrowRight, BadgeCheck, CalendarDays, Check, Clock3, Coffee, MapPin, MessageCircle, Star, Ticket, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthDialog } from "@/components/auth-dialog";
import { AuthAwareCta } from "@/components/auth-aware-cta";
import { PrivacyNotice } from "@/components/privacy-notice";
import { FaqSection } from "@/components/faq-section";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { QuestionDeck } from "@/components/question-deck";
import type { PublishedMeetup } from "@/lib/public-content";
import type { MeetupBookingState } from "@/components/meetup-booking-button";
import { getMeetupBookingState, MEETUP_TIME_ZONE } from "@/lib/meetup-time";
import { socialLinks } from "@/lib/site-data";
import type { Viewer } from "@/lib/viewer";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useBrowserViewer } from "@/hooks/use-browser-viewer";
import { fetchUpcomingPublishedMeetups } from "@/lib/meetup-data";
import { privacyProtectionEnabled } from "@/lib/privacy-protection";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";
import styles from "./home-page.module.css";
import { LocalizedHostPhoto } from "@/components/localized-host-photo";
import { selectExistingPublicContent, type ExistingPublicContentRow } from "@/lib/public-content-locale";

function meetupDate(meetup: PublishedMeetup, ru: boolean) {
  const date = new Date(meetup.starts_at);
  return {
    day: new Intl.DateTimeFormat(ru ? "ru-RU" : "en-GB", { day: "2-digit", month: "short", timeZone: MEETUP_TIME_ZONE }).format(date),
    time: new Intl.DateTimeFormat(ru ? "ru-RU" : "en-GB", { hour: "numeric", minute: "2-digit", timeZone: MEETUP_TIME_ZONE }).format(date),
  };
}

function meetupPrice(meetup: PublishedMeetup) {
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: meetup.currency, maximumFractionDigits: 0 }).format(meetup.price_minor / 100);
}

function bookingState(meetup: PublishedMeetup, ru: boolean): { state: MeetupBookingState; label: string } {
  if (meetup.member_booking_status === "confirmed") return { state: "open", label: ru ? "Вы записаны ✓" : "Booked ✓" };
  if (privacyProtectionEnabled) return { state: "open", label: ru ? "Запись приостановлена" : "Booking paused" };
  const state = getMeetupBookingState(meetup);
  return { state, label: ru ? (state === "closed" ? "Запись закрыта" : state === "not_open" ? "Запись скоро откроется" : state === "full" ? "Свободных мест нет" : "Запись открыта") : state === "closed" ? "Booking closed" : state === "not_open" ? "Booking opens soon" : state === "full" ? "Meetup full" : "Booking open" };
}

// ======================================================
// PUBLIC HOMEPAGE — AUTH-AWARE MEMBER EXPERIENCE
// ======================================================
export function HomePage({ initialAuthOpen = false, viewer, meetups = [], content = {}, deferPublicData = false }: { initialAuthOpen?: boolean; viewer: Viewer; meetups?: PublishedMeetup[]; content?: Record<string, string>; deferPublicData?: boolean }) {
  const browserViewer = useBrowserViewer(viewer);
  const ru = useDashboardLanguage().language === "ru";
  const [authOpen, setAuthOpen] = useState(initialAuthOpen && browserViewer.role === "loggedOut");
  const [publicMeetups, setPublicMeetups] = useState(meetups);
  const [publicContent, setPublicContent] = useState(content);
  const [publicDataState, setPublicDataState] = useState<"loading" | "ready" | "error">(deferPublicData ? "loading" : "ready");
  const [publicDataAttempt, setPublicDataAttempt] = useState(0);
  const displayContent = ru
    ? selectExistingPublicContent("ru", Object.entries(publicContent).map(([key, value]) => ({ key, value, published_value: value })))
    : publicContent;

  useEffect(() => {
    if (browserViewer.authLoading || browserViewer.role !== "loggedOut") return;
    const authParam = new URLSearchParams(window.location.search).get("auth");
    if (!authParam) return;
    const openTimer = window.setTimeout(() => setAuthOpen(true), 0);
    return () => window.clearTimeout(openTimer);
  }, [browserViewer.role, browserViewer.authLoading]);

  useEffect(() => {
    if (!deferPublicData) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    const client = getSupabaseBrowserClient();
    if (!client) { setPublicDataState("error"); return; }
    const contentRequest = client.from("site_content_public").select("key,value,published_value").eq("is_public", true).eq("published_is_enabled", true).abortSignal(controller.signal).then((result) => result.error ? null : result);
    Promise.all([
      fetchUpcomingPublishedMeetups(client, browserViewer.userId, controller.signal),
      contentRequest,
    ])
      .then(([meetups, contentRows]) => {
        setPublicMeetups(meetups as PublishedMeetup[]);
        if (contentRows) setPublicContent(selectExistingPublicContent(ru ? "ru" : "en", (contentRows.data ?? []) as ExistingPublicContentRow[]));
        setPublicDataState("ready");
      })
      .catch(() => { if (!controller.signal.aborted) setPublicDataState("error"); })
      .finally(() => window.clearTimeout(timeout));

    const refreshWhenVisible = () => { if (document.visibilityState === "visible") setPublicDataAttempt((attempt) => attempt + 1); };
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => { controller.abort(); window.clearTimeout(timeout); window.removeEventListener("focus", refreshWhenVisible); document.removeEventListener("visibilitychange", refreshWhenVisible); };
  }, [browserViewer.userId, deferPublicData, publicDataAttempt, ru]);

  function retryPublicData() {
    setPublicDataState("loading");
    setPublicDataAttempt((attempt) => attempt + 1);
  }

  return (
    <>
      <Header onAuth={() => setAuthOpen(true)} viewer={browserViewer} liveViewer={browserViewer} />
      <main>
        {displayContent["settings.banner_text"] && <aside className="site-banner" role="status">{displayContent["settings.banner_text"]}</aside>}
        <section id="home" className="hero section">
          <div className="hero-copy">
          <span className="eyebrow"><i /> {displayContent["home.hero.eyebrow"] || (ru ? "Сергиев Посад · разговорный английский" : "Sergiev Posad · English speaking community")}</span>
            {displayContent["home.hero.title"] === "English Speaking Club in Sergiev Posad" || !displayContent["home.hero.title"] ? <h1>{ru ? <>Разговорный<br /><em>английский</em><small> в Сергиевом Посаде</small></> : <>English<br /><em>Speaking Club</em><small> in Sergiev Posad</small></>}</h1> : <h1>{displayContent["home.hero.title"]}</h1>}
            <p className="hero-lead">{displayContent["home.hero.subtitle"] || displayContent["homepage.hero.lead"] || (ru ? "Дружелюбный разговорный клуб английского языка в Сергиевом Посаде. Практикуйте английский в живом общении." : "A friendly English conversation club in Sergiev Posad. Practice spoken English with real people.")}</p>
            <div className="hero-buttons">
              <AuthAwareCta kind="join" role={browserViewer.role} className={`button button-primary${browserViewer.role === "loggedOut" ? ` ${styles.joinPulse}` : ""}`} loggedOutLabel={displayContent["home.hero.cta"] || (ru ? "Присоединиться к клубу" : "Join the club")} loggedOutHref={displayContent["home.hero.cta_url"] || "/?auth=register"} adminDestination="admin" onLoggedOutAuth={() => setAuthOpen(true)} />
              <Link className="button button-quiet" href="/meetups">{ru ? "Посмотреть встречи" : "Explore meetups"} <ArrowDown /></Link>
            </div>
            <p className="hero-proof"><span>{ru ? "Встречи офлайн" : "Offline meetups"}</span><i aria-hidden="true" /><span>{ru ? "Разговорный английский" : "Spoken English"}</span><i aria-hidden="true" /><span>Сергиев Посад</span></p>
          </div>
          <div className="hero-visual hero-photo">
            <LocalizedHostPhoto src="/gevorg-galstyan-host.jpg" width={1200} height={1600} priority sizes="(max-width: 800px) 100vw, 46vw" />
            <div className="hero-photo-caption"><span>Galstyan’s Speaking Club</span><small>{ru ? "Ведущий — Геворг Галстян" : "Hosted by Gevorg Galstyan"}</small></div>
          </div>
          <div className="scroll-cue"><span>{ru ? "Прокрутите, чтобы узнать больше" : "Scroll to explore"}</span><ArrowDown /></div>
        </section>

        <section className="manifesto">
          <div><span className="eyebrow">{ru ? "Это не урок" : "This isn’t a lesson"}</span><h2>{ru ? <>Местный разговорный клуб английского в <em>Сергиевом Посаде.</em></> : <>A local English speaking club in <em>Sergiev Posad.</em></>}</h2></div>
          <div><p>{ru ? "Galstyan’s Speaking Club — разговорный клуб английского языка в Сергиевом Посаде, который ведёт Геворг Галстян. Здесь можно меньше переживать и больше говорить: без учебников, тестов и необходимости быть идеальным." : "Galstyan’s Speaking Club is an English conversation club in Sergiev Posad hosted by Gevorg Galstyan. It is a space to stop overthinking and start speaking — no textbooks, no tests, and no pressure to be perfect."}</p><p>{ru ? "Знакомьтесь с жителями Сергиева Посада, практикуйте разговорный английский и находите поводы использовать его в жизни." : "Meet people from Sergiev Posad, practice spoken English, and find a reason to use your English in real conversation."}</p><Link href="/about">{ru ? "Познакомиться с ведущим" : "Meet the club host"} <ArrowRight /></Link></div>
        </section>

        <section className="section local-intro" aria-labelledby="local-intro-title">
          <div className="section-heading"><div><span className="eyebrow">{ru ? "Живое общение рядом с домом" : "Real conversation, close to home"}</span><h2 id="local-intro-title">{ru ? <>Практикуйте разговорный английский в <em>местном сообществе.</em></> : <>Practice spoken English with a <em>local community.</em></>}</h2></div><p>{ru ? "Galstyan’s Speaking Club объединяет практику английского и живое общение в Сергиевом Посаде Московской области." : "Galstyan’s Speaking Club brings English conversation practice and social connection together in Sergiev Posad, Moscow Region."}</p></div>
          <div className="local-intro-grid">
            <article><span>01</span><h3>{ru ? "Кто может прийти?" : "Who can join?"}</h3><p>{ru ? "Все, кто хочет больше говорить по-английски, знакомиться и развивать уверенность в дружелюбной группе. В библиотеке есть вопросы от начального до продвинутого уровня." : "People who want to speak more English, meet others, and grow their confidence in a friendly group. The question library supports beginner through advanced practice."}</p></article>
            <article><span>02</span><h3>{ru ? "Что происходит на встрече?" : "What happens at a meetup?"}</h3><p>{ru ? "Небольшие группы начинают беседу с интересных вопросов. Атмосфера непринуждённая и дружелюбная, а общаются только на английском — от начала до конца." : "Small groups use interesting prompts to start conversations. The public format is relaxed, social, and English-only from the first minute to the last."}</p></article>
            <article><span>03</span><h3>{ru ? "Где проходят встречи?" : "Where do we meet?"}</h3><p>{ru ? "Клуб находится в Сергиевом Посаде. Даты и точное место указываются при публикации встречи; анонсы выходят в Telegram." : "The club is based in Sergiev Posad. Dates and the exact venue are shared when a meetup is published, with announcements in Telegram."}</p></article>
          </div>
        </section>

        <QuestionDeck />

        <section id="meetups" className="section meetups-section">
          <div className="section-heading">
            <div><span className="eyebrow">{ru ? "Будем знакомы" : "Come say hello"}</span><h2>{ru ? <>Разговорные<br /><em>встречи.</em></> : <>English conversation<br /><em>meetups.</em></>}</h2></div>
            <p>{ru ? "Встречи клуба помогают практиковать разговорный английский в Сергиевом Посаде. Здесь публикуются только подтверждённые клубом события." : "Meetups are designed for spoken-English practice in Sergiev Posad. Only published events appear here, with the details supplied by the club."}</p>
          </div>
          {privacyProtectionEnabled && <PrivacyNotice compact />}
          {publicMeetups.length ? <div className="meetup-grid">
            {publicMeetups.slice(0, 3).map((meetup, index) => {
              const date = meetupDate(meetup, ru);
              const booking = bookingState(meetup, ru);
              return <article className={`meetup-card ${index === 0 ? "featured" : ""}`} key={meetup.id}>
                <div className="meetup-date"><b>{date.day}</b><span>{date.time}</span></div>
                <span className="status"><i />{booking.label}</span>
                <div className="meetup-icon">{index === 0 ? <MessageCircle /> : index === 1 ? <Coffee /> : <Star />}</div>
                <h3>{meetup.title}</h3><p>{meetup.description || (ru ? "Встреча разговорного клуба Galstyan’s Speaking Club." : "An English conversation meetup from Galstyan’s Speaking Club.")}</p>
                <ul><li><MapPin />{meetup.location_name}</li><li><Users />{ru ? `Свободно мест: ${Math.max(0, meetup.capacity - meetup.confirmed_booking_count)}` : `${Math.max(0, meetup.capacity - meetup.confirmed_booking_count)} places left`}</li><li><Ticket />{meetupPrice(meetup)}</li></ul>
                <Link className="button button-card" href={`/meetups/?id=${meetup.id}`}>{ru ? "Подробнее о встрече" : "See meetup details"} <ArrowRight /></Link>
              </article>;
            })}
          </div> : <div className="meetup-empty"><CalendarDays /><div><h3>{publicDataState === "loading" ? (ru ? "Загружаем ближайшие встречи…" : "Loading upcoming meetups…") : publicDataState === "error" ? (ru ? "Расписание пока недоступно." : "Meetups are taking a moment.") : (ru ? "Ближайших встреч пока нет." : "No upcoming meetup yet.")}</h3><p>{publicDataState === "error" ? (ru ? "Не удалось загрузить опубликованные встречи. Попробуйте ещё раз или откройте канал анонсов." : "Published meetup details could not be loaded. Try again, or use the announcement channel.") : (ru ? "Когда будет опубликована встреча, здесь появятся дата, место и стоимость. Онлайн-регистрация и запись сейчас приостановлены." : "When a meetup is published, its date, venue, and price will appear here. Online registration and booking are currently paused.")}</p>{publicDataState === "error" ? <button className="text-link" type="button" onClick={retryPublicData}>{ru ? "Повторить" : "Try again"} <ArrowRight /></button> : <a className="text-link" href={socialLinks[0].href} target="_blank" rel="noreferrer">{ru ? "Открыть канал анонсов" : "Join the announcement channel"} <ArrowRight /></a>}</div></div>}
          <p className="meetup-note"><CalendarDays /> {ru ? "Хотите посмотреть все опубликованные встречи?" : "Want to see every published event?"} <Link href="/meetups">{ru ? "Открыть страницу встреч." : "Open the meetups page."}</Link></p>
        </section>

        <section id="community" className="section community-section">
          <div className="community-panel">
            <div className="community-copy"><span className="eyebrow">{ru ? "Принципы GSC" : "The GSC way"}</span><h2>{ru ? <>Сообщество для практики английского в <em>Сергиевом Посаде.</em></> : <>An English-speaking community in <em>Sergiev Posad.</em></>}</h2><p>{ru ? "Мы общаемся только на английском от начала до конца встречи. Когда исчезает страх ошибиться, говорить становится легче." : "From the first minute to the last, we speak English only. You’ll discover that fluency grows when the fear of mistakes disappears."}</p><a className="button button-light" href={displayContent["settings.telegram_url"] || socialLinks[0].href} target="_blank" rel="noreferrer">{ru ? "Наш Telegram" : "Join our Telegram"} <ArrowRight /></a></div>
            <div className="principles">
              <div><span>01</span><Check /><h3>{ru ? "Только английский" : "English only"}</h3><p>{ru ? "Простое правило, которое многое меняет." : "The simplest rule—and the one that changes everything."}</p></div>
              <div><span>02</span><Check /><h3>{ru ? "Живое общение" : "Real connection"}</h3><p>{ru ? "Интересные люди и разговоры, которые хочется запомнить." : "Interesting people and conversations worth remembering."}</p></div>
              <div><span>03</span><Check /><h3>{ru ? "Без осуждения" : "No judgment"}</h3><p>{ru ? "Ваш акцент и ошибки здесь принимают." : "Your accent and mistakes are welcome here."}</p></div>
            </div>
          </div>
        </section>

        <section id="loyalty" className="section loyalty-section">
          <div className="loyalty-card">
            <div className="loyalty-copy"><span className="eyebrow">{ru ? "Приходите регулярно" : "Keep showing up"}</span><h2>{ru ? <>Шесть посещений.<br />Одна бесплатная <em>встреча.</em></> : <>Six visits.<br />One free <em>meetup.</em></>}</h2><p>{ru ? "Каждая беседа важна. Участники могут следить за зачётными посещениями и получить бесплатное посещение встречи после шести оплаченных визитов." : "Every conversation counts. Members can track qualifying attendance and unlock a free meetup after six paid visits."}</p><div className="loyalty-actions">{browserViewer.role === "loggedOut" ? <AuthAwareCta kind="profile" role={browserViewer.role} onLoggedOutAuth={() => setAuthOpen(true)} /> : <Link className="button button-primary" href="/account#rewards">{ru ? "Мой прогресс" : "View your progress"} <ArrowRight /></Link>}<Link className="button button-outline-dark" href="/membership">{ru ? "Как устроено участие" : "How membership works"} <ArrowRight /></Link></div></div>
            <div className="stamp-card"><div className="stamp-head"><div><BadgeCheck /><span><b>{ru ? "Участник GSC" : "GSC Member"}</b><small>{ru ? "Карта лояльности" : "Loyalty card"}</small></span></div><strong>{ru ? "Говорим по-английски" : "English ON."}</strong></div><div className="stamps">{[1,2,3,4,5,6].map((n) => <span key={n}>{n}</span>)}<span className="reward"><Star />{ru ? "БЕСПЛАТНО" : "FREE"}</span></div><div className="stamp-foot"><span>{ru ? "6 посещений" : "6 visits"}</span><i /><span>{ru ? "1 бесплатная встреча" : "1 free meetup"}</span></div></div>
          </div>
        </section>

        <section id="how-it-works" className="section how-section">
          <div className="section-heading"><div><span className="eyebrow">{ru ? "Всё просто" : "Simple by design"}</span><h2>{ru ? <>Как проходит встреча <em>разговорного клуба.</em></> : <>How an English speaking meetup <em>works.</em></>}</h2></div><p>{ru ? "Чтобы разговор начался, нужны сообщество, опубликованная встреча и стол, за которым говорят по-английски." : "Your next good conversation starts with the community, a published meetup, and a table ready for English."}</p></div>
          <div className="steps">
            <article><span>01</span><div><Users /></div><h3>{browserViewer.role === "loggedOut" ? (ru ? "Присоединяйтесь к сообществу" : "Join the community") : (ru ? "Откройте личный кабинет" : "Open your member space")}</h3><p>{browserViewer.role === "loggedOut" ? (ru ? "Создайте профиль участника или следите за анонсами в нашем Telegram-канале." : "Create a member profile or join our Telegram channel for announcements.") : (ru ? "Используйте кабинет для записей, прогресса, посещений и наград." : "Use your dashboard for bookings, progress, attendance, and rewards.")}</p></article>
            <article><span>02</span><div><CalendarDays /></div><h3>{ru ? "Выберите опубликованную встречу" : "Choose a published meetup"}</h3><p>{ru ? "Когда появятся дата и место, изучите детали и запишитесь, если запись открыта." : "When a date and venue are announced, check the details and reserve your place if booking is open."}</p></article>
            <article><span>03</span><div><MessageCircle /></div><h3>{ru ? "Говорите по-английски" : "Turn English on"}</h3><p>{ru ? "Приходите, знакомьтесь за столом, выбирайте карточку и начинайте разговор." : "Arrive, meet your table, draw a card, and start speaking."}</p></article>
          </div>
        </section>

        <FaqSection />

        <section id="contact" className="section contact-section">
          <div className="contact-copy"><span className="eyebrow">{ru ? "Давайте поговорим" : "Let’s talk"}</span><h2>{ru ? <>Разговорный клуб английского в <em>Сергиевом Посаде.</em></> : <>Join an English speaking club in <em>Sergiev Posad.</em></>}</h2><p>{ru ? "Спросите о ближайших встречах, уровнях английского или следующем разговорном вечере. Быстрее всего ответят в Telegram." : "Ask about upcoming dates, English levels, or the next conversation meetup. The quickest response is on Telegram."}</p><div><MapPin /><span><small>{ru ? "Город" : "Based in"}</small>Сергиев Посад, {ru ? "Московская область" : "Moscow Region"}</span></div><div><Clock3 /><span><small>{ru ? "Анонсы" : "Announcements"}</small>{ru ? "Присоединяйтесь к сообществу GSC в Telegram" : "Join the GSC Telegram community"}</span></div></div>
          <div className="contact-form contact-cta-card"><span className="eyebrow">{ru ? "Хотите прийти на следующую встречу?" : "Want to join the next meetup?"}</span><h3>{ru ? "Начните с живого разговора." : "Start with a real conversation."}</h3><p>{ru ? "Напишите в Telegram и следите за анонсами встреч. После публикации события дата и условия записи появятся на странице встреч." : "Use Telegram for live questions and meetup announcements. When a public event is published, its date and booking details will appear on the meetups page."}</p><div className="public-actions"><a className="button button-primary" href={socialLinks[0].href} target="_blank" rel="noreferrer">{ru ? "Открыть Telegram" : "Open Telegram"} <ArrowRight /></a><Link className="button button-outline-dark" href="/contact">{ru ? "Все способы связи" : "All contact channels"} <ArrowRight /></Link></div></div>
        </section>
      </main>
      <Footer />
      <AuthDialog open={authOpen && !browserViewer.authLoading && browserViewer.role === "loggedOut"} onClose={() => setAuthOpen(false)} />
    </>
  );
}
