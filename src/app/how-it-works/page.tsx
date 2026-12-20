import Link from "next/link";
import { ArrowRight, Award, CalendarDays, Check, MessageCircle, Users } from "lucide-react";
import { FaqSection } from "@/components/faq-section";
import { PublicPageShell } from "@/components/public-page-shell";
import { editablePageMetadata, getPublicContent } from "@/lib/site-content";
import { MemberJourneyStep } from "@/components/auth-aware-content";
import { LocalizedText } from "@/components/localized-text";

export const revalidate = 60;

export const generateMetadata = () => editablePageMetadata("how-it-works", "How the English Speaking Club Works", "See how Galstyan’s Speaking Club combines English conversation practice, meetups, questions, and a local community in Sergiev Posad.", "/how-it-works");

export default async function HowItWorksPage() {
  const content = await getPublicContent();
  return (
    <PublicPageShell
      eyebrow={<LocalizedText en="How it works" ru="Как это работает" />}
      title={<LocalizedText en={content["how-it-works.hero.title"] || "A simple way to practice spoken English"} ru="Простой способ практиковать разговорный английский" />}
      intro={<LocalizedText en={content["how-it-works.intro"] || "Join the community, choose a published meetup, and turn English on at the table."} ru="Присоединяйтесь к сообществу, выбирайте опубликованную встречу и общайтесь за столом по-английски." />}
      breadcrumbLabel={<LocalizedText en="How it works" ru="Как это работает" />}
      breadcrumbPath="/how-it-works"
    >
      <section className="section public-section public-steps">
        <div className="public-step"><span>01</span><div><Users /><h2><LocalizedText en="Discover GSC" ru="Познакомьтесь с GSC" /></h2><p><LocalizedText en="Read about the club, browse the question library, and follow Telegram for real meetup announcements." ru="Узнайте о клубе, загляните в библиотеку вопросов и следите за анонсами встреч в Telegram." /></p></div></div>
        <div className="public-step"><span>02</span><div><Users /><MemberJourneyStep /></div></div>
        <div className="public-step"><span>03</span><div><CalendarDays /><h2><LocalizedText en="Choose a published meetup" ru="Выберите опубликованную встречу" /></h2><p><LocalizedText en="Check the real date, time, venue, capacity, price, and booking state. Only published events are available for online booking." ru="Проверьте дату, время, место, вместимость, стоимость и возможность записи. Онлайн-запись доступна только на опубликованные встречи." /></p></div></div>
        <div className="public-step"><span>04</span><div><MessageCircle /><h2><LocalizedText en="Book and attend" ru="Запишитесь и приходите" /></h2><p><LocalizedText en="Follow the published event’s booking instructions, then arrive ready for an English-first conversation." ru="Следуйте инструкции по записи на опубликованную встречу и приходите общаться преимущественно на английском." /></p></div></div>
        <div className="public-step"><span>05</span><div><Check /><h2><LocalizedText en="Check in" ru="Отметьте посещение" /></h2><p><LocalizedText en="The organizer records attendance so your member history reflects the meetings you joined." ru="Организатор отмечает посещение, и в истории аккаунта сохраняются встречи, в которых вы участвовали." /></p></div></div>
        <div className="public-step"><span>06</span><div><Award /><h2><LocalizedText en="Build progress" ru="Следите за прогрессом" /></h2><p><LocalizedText en="Keep exploring questions and collect six paid qualifying attended visits to earn a free-meetup reward." ru="Продолжайте изучать вопросы. После шести оплаченных посещений, подходящих под условия программы, вы получите награду — бесплатное посещение встречи." /></p></div></div>
      </section>

      <section className="section public-section question-library-panel">
        <div><span className="eyebrow"><LocalizedText en="Practice between meetups" ru="Практикуйтесь между встречами" /></span><h2><LocalizedText en="Keep the conversation going with 2,000 questions." ru="Продолжайте разговор с помощью 2 000 вопросов." /></h2><p><LocalizedText en="The GSC question library covers 20 categories and beginner, intermediate, and advanced levels. Draw a card, explore a topic, save favorites, and build confidence before the next meetup." ru="В библиотеке GSC — 20 категорий и вопросы для начального, среднего и продвинутого уровней. Выбирайте карточки, изучайте темы, сохраняйте избранное и готовьтесь к следующей встрече." /></p><Link className="button button-primary" href="/#questions"><LocalizedText en="Try the question library" ru="Открыть библиотеку вопросов" /> <ArrowRight /></Link></div>
        <div className="question-library-stats"><strong>20</strong><span><LocalizedText en="categories" ru="категорий" /></span><strong>3</strong><span><LocalizedText en="levels" ru="уровня" /></span><strong>2,000</strong><span><LocalizedText en="conversation prompts" ru="вопросов для разговора" /></span></div>
      </section>

      <FaqSection compact />
    </PublicPageShell>
  );
}
