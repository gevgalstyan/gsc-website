import { ContactText, SupportEmail } from "@/components/operator-details";
/**
 * Public meetup listing and auth-aware booking entry point.
 * Stored instants are displayed in Europe/Moscow and availability comes from shared helpers.
 */

import { Check, MapPin, MessageCircle, Users } from "lucide-react";
import { PublicPageShell } from "@/components/public-page-shell";
import { MeetupsListing } from "@/components/meetups-listing";
import { editablePageMetadata } from "@/lib/site-content";
import { LocalizedText } from "@/components/localized-text";

export const generateMetadata = () => editablePageMetadata("meetups", "English Speaking Meetups in Sergiev Posad", "Find published English conversation meetups from Galstyan’s Speaking Club in Sergiev Posad, with real times, places, capacity, price, and booking status.", "/meetups");

export default async function MeetupsPage() {
  return (
    <PublicPageShell
      eyebrow={<LocalizedText en="Meetups" ru="Встречи" />}
      title={<LocalizedText en="English conversation meetups in Sergiev Posad" ru="Встречи разговорного клуба в Сергиевом Посаде" />}
      intro={<LocalizedText en="GSC meetups are built for people who want to practice spoken English in a relaxed, social setting. Published events below use the club’s real event records." ru="Встречи GSC подходят тем, кто хочет практиковать разговорный английский в спокойной и дружелюбной обстановке. Ниже показаны опубликованные события клуба." />}
      breadcrumbLabel="Meetups"
      breadcrumbPath="/meetups"
    >
      <section className="section public-section published-meetups-section">
        <MeetupsListing />
      </section>

      <section className="section public-section public-card-section">
        <div className="section-heading"><div><span className="eyebrow"><LocalizedText en="What to expect" ru="Чего ожидать" /></span><h2><LocalizedText en="Come ready to speak." ru="Приходите общаться." /></h2></div><p><LocalizedText en="Every published meetup carries its own final details. These are the principles behind the format." ru="Подробности указаны в карточке каждой опубликованной встречи. А это — основные принципы формата." /></p></div>
        <div className="public-card-grid public-detail-grid">
          <article><Users /><h3><LocalizedText en="Small-group conversation" ru="Общение в небольшой группе" /></h3><p><LocalizedText en="Meetups are designed so that everyone has room to speak, listen, and meet someone new. The exact capacity comes from the published event." ru="Формат встречи даёт каждому возможность высказаться, послушать других и познакомиться. Вместимость указана в карточке события." /></p></article>
          <article><MessageCircle /><h3><LocalizedText en="English-first table" ru="За столом говорят по-английски" /></h3><p><LocalizedText en="The club’s stated language rule is English only: use prompts, ask follow-up questions, and keep the conversation moving." ru="Правило клуба — общаться только на английском: используйте вопросы, задавайте уточнения и поддерживайте разговор." /></p></article>
          <article><Check /><h3><LocalizedText en="Simple booking flow" ru="Понятные условия записи" /></h3><p><LocalizedText en="Check the published date, time, place, capacity, price, and booking state." ru="Проверьте дату, время, место, вместимость, стоимость и возможность записи." /> <ContactText ru="Оплата на месте. Сайт не принимает платежи или данные карт. Вопросы о записи" en="Pay at the venue. The site takes no payments or card details. Booking questions" /> · <SupportEmail /></p></article>
          <article><MapPin /><h3><LocalizedText en="Local Sergiev Posad club" ru="Местный клуб в Сергиевом Посаде" /></h3><p><LocalizedText en="The club is based in Sergiev Posad. The exact venue is only shown when it is part of a real published meetup record." ru="Клуб находится в Сергиевом Посаде. Точное место указывается в опубликованной карточке встречи." /></p></article>
        </div>
      </section>
    </PublicPageShell>
  );
}
