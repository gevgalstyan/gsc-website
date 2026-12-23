import { ContactPanel, ContactText } from "@/components/operator-details";
import { ArrowRight, Clock3, MapPin, MessageCircle, Send } from "lucide-react";
import { PublicPageShell } from "@/components/public-page-shell";
import { socialLinks } from "@/lib/site-data";
import { editablePageMetadata, getPublicContent } from "@/lib/site-content";
import { ContactMemberAction } from "@/components/auth-aware-content";
import { ContactSocialLinks } from "@/components/contact-social-links";

export const revalidate = 60;

export const generateMetadata = () => editablePageMetadata("contact", "Contact", "Contact Galstyan’s Speaking Club about English conversation practice, upcoming meetups, and joining the local community in Sergiev Posad.", "/contact");

export default async function ContactPage() {
  const content = await getPublicContent();
  return (
    <PublicPageShell
      eyebrow={<ContactText ru="Контакты" en="Contact" />}
      title={<ContactText ru="Связаться с клубом" en={content["contact.hero.title"] || "Contact the club"} />}
      intro={<ContactText ru="Вопросы о встречах, аккаунте и персональных данных можно отправить по электронной почте." en={content["contact.intro"] || "Email us about meetups, your account or personal data."} />}
      breadcrumbLabel={<ContactText ru="Контакты" en="Contact" />}
      breadcrumbSchemaLabel="Contact"
      breadcrumbPath="/contact"
    >
      <ContactPanel />
      <ContactSocialLinks />
      <section className="section public-section contact-page-grid">
        <div className="public-contact-copy"><h2><ContactText ru="Объявления в Telegram" en="Meetup news on Telegram" /></h2><p><ContactText ru="В сообществе публикуются даты и места встреч. Личные вопросы отправляйте на почту." en="Find dates and venues in the community. Use email for private questions." /></p><a className="button button-primary" href={content["settings.telegram_url"] || content["contact.telegram_url"] || "https://t.me/GalstyansSpeakingClub"} target="_blank" rel="noreferrer"><ContactText ru="Открыть Telegram" en="Open Telegram" /> <Send /></a></div>
        <div className="public-contact-details">
          <div><MapPin /><span><strong><ContactText ru="Город" en="Based in" /></strong><ContactText ru="Сергиев Посад, Московская область" en="Sergiev Posad, Moscow Region" /></span></div>
          <div><Clock3 /><span><strong><ContactText ru="Оплата" en="Payment" /></strong><ContactText ru="Стоимость указана в карточке встречи. Оплата на месте. Сайт не принимает онлайн-платежи и не собирает реквизиты карт." en="See the meetup listing for the price. Pay at the venue. No online payments or card details are collected." /></span></div>
          <div><ArrowRight /><ContactMemberAction /></div>
          <div className="contact-social-list"><MessageCircle /><span><strong><ContactText ru="Другие каналы" en="Other channels" /></strong><span>{socialLinks.slice(1).map((social) => <a key={social.label} href={content[`settings.${social.label.toLowerCase()}_url`] || social.href} target="_blank" rel="noreferrer">{social.label}</a>)}</span></span></div>
          {content["settings.contact_email"] && <div><MessageCircle /><span><strong><ContactText ru="Электронная почта" en="Email" /></strong><a href={`mailto:${content["settings.contact_email"]}`}>{content["settings.contact_email"]}</a></span></div>}
        </div>
      </section>
      <section className="section public-section public-note-panel"><span className="eyebrow"><ContactText ru="Местный клуб" en="A clear local answer" /></span><h2><ContactText ru="Ищете разговорный клуб английского в Сергиевом Посаде?" en={content["contact.local_heading"] || "Looking for an English club in Sergiev Posad?"} /></h2><p><ContactText ru="Galstyan’s Speaking Club — местное сообщество для практики английского языка, встреч и живого общения." en="Galstyan’s Speaking Club is a local conversation community for people who want to practice English through real communication and meetups." /></p></section>
    </PublicPageShell>
  );
}
