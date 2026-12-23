import { isSiteMedia } from "@/lib/site-media";
import Link from "next/link";
import { ArrowRight, Check, MapPin, MessageCircle, Users } from "lucide-react";
import { AuthAwareCta } from "@/components/auth-aware-cta";
import { PublicPageShell } from "@/components/public-page-shell";
import { StructuredData } from "@/components/structured-data";
import { absoluteUrl, SITE_URL } from "@/lib/seo";
import { editablePageMetadata, getPublicContent } from "@/lib/site-content";
import { getViewer } from "@/lib/viewer";
import { LocalizedText } from "@/components/localized-text";
import { LocalizedHostPhoto } from "@/components/localized-host-photo";

export const revalidate = 60;

export const generateMetadata = () => editablePageMetadata("about", "About Gevorg Galstyan", "Meet Gevorg Galstyan, founder and host of Galstyan’s Speaking Club — an English conversation community in Sergiev Posad.", "/about");

export default async function AboutPage() {
  const [content, viewer] = await Promise.all([getPublicContent(), getViewer()]);
  const hostName = content["about.host.name"] || "Gevorg Galstyan";
  const hostLocation = content["about.host.location"] || "I’m from Yerevan, Armenia 🇦🇲 and currently live in Sergiev Posad.";
  const defaultBio = [
    "My name is Gevorg Galstyan, and I’m the host of Galstyan’s Speaking Club.",
    "I’ve been studying English for years, and I genuinely love the people, conversations, confidence, and atmosphere that come with using a language together.",
    "That’s why I created Galstyan’s Speaking Club: a welcoming place in Sergiev Posad to practise spoken English and build community through real conversation.",
    "Come join us, practise English with real people, meet new friends, and don’t worry about your level.",
    "You don’t need perfect English to start.",
    "Even my English is not native-level, and I still make mistakes. But I understand native speakers well and can express myself confidently.",
    "Practice makes perfect.",
  ];
  const defaultBioRu = [
    "Меня зовут Геворг Галстян, я веду Galstyan’s Speaking Club.",
    "Я изучаю английский уже много лет и люблю людей, беседы, уверенность и атмосферу, которые появляются, когда люди вместе практикуют язык.",
    "Поэтому я создал Galstyan’s Speaking Club — дружелюбное место в Сергиевом Посаде, где можно практиковать разговорный английский и знакомиться в живом общении.",
    "Приходите общаться по-английски, знакомиться и практиковаться на своём уровне.",
    "Чтобы начать, не нужно знать английский в совершенстве.",
    "Я сам говорю по-английски не как носитель и тоже ошибаюсь. Но я хорошо понимаю носителей языка и могу уверенно выражать свои мысли.",
    "Практика ведёт к совершенству.",
  ];
  const customBio = content["about.host.bio"];
  const hostBio = (customBio || defaultBio.join("\n\n")).split(/\n\n+/);
  const translatedBio = content["about.host.bio.ru"]?.split(/\n\n+/) ?? (customBio ? null : defaultBioRu);
  const missingBioTranslation = "Перевод биографии ведущего ещё не добавлен.";
  const defaultLocationRu = "Я родом из Еревана, Армения 🇦🇲, сейчас живу в Сергиевом Посаде.";
  const requestedPhoto = content["about.host.photo"] || "/gevorg-galstyan-host.jpg";
  const hostPhoto = isSiteMedia(requestedPhoto) ? requestedPhoto : "/gevorg-galstyan-host.jpg";
  return (
    <>
    <PublicPageShell
      eyebrow={<LocalizedText en="About the club" ru="О клубе" />}
      title={<LocalizedText en={content["about.hero.title"] || "A local English-speaking community in Sergiev Posad"} ru="Местное сообщество для практики английского в Сергиевом Посаде" />}
      intro={<LocalizedText en={content["about.intro"] || "Galstyan’s Speaking Club is a welcoming place to practice spoken English, meet people, and build confidence through real conversation."} ru="Galstyan’s Speaking Club — дружелюбное место, где можно практиковать разговорный английский, знакомиться и увереннее общаться." />}
      breadcrumbLabel="About"
      breadcrumbPath="/about"
    >
      <section className="section public-section public-story">
        <div>
          <span className="eyebrow"><LocalizedText en="Why GSC exists" ru="Зачем создан GSC" /></span>
          <h2><LocalizedText en="English gets easier when you use it." ru="Английский становится проще, когда вы им пользуетесь." /></h2>
        </div>
        <div className="public-copy">
          <p><LocalizedText en="GSC is for people in Sergiev Posad who want more than a textbook exercise. The club creates a reason to speak: interesting questions, a small group, and a friendly atmosphere where mistakes are part of learning." ru="GSC создан для жителей Сергиева Посада, которым мало упражнений из учебника. Интересные вопросы, небольшая группа и дружелюбная атмосфера помогают начать говорить, а ошибки становятся частью обучения." /></p>
          <p><LocalizedText en="The club is English-first and community-minded. You can come to practice, meet new people, or simply give your English a place in everyday life." ru="В клубе говорят преимущественно по-английски и ценят общение. Приходите практиковаться, знакомиться или просто добавить английский в повседневную жизнь." /></p>
          <Link className="text-link public-inline-link" href="/meetups"><LocalizedText en="See how meetups work" ru="Узнать о встречах" /> <ArrowRight /></Link>
        </div>
      </section>

      <section className="section host-profile-section" aria-labelledby="host-profile-heading">
        <div className="host-profile">
          <figure className="host-photo-frame">
            <LocalizedHostPhoto
              src={hostPhoto}
              fill
              sizes="(max-width: 900px) calc(100vw - 44px), (max-width: 1440px) 42vw, 560px"
            />
            <div className="host-photo-caption" aria-hidden="true"><strong>{hostName}</strong><span><LocalizedText en="Club host" ru="Ведущий клуба" /></span></div>
          </figure>

          <div className="host-profile-copy">
            <span className="eyebrow"><LocalizedText en="Meet the host" ru="Знакомьтесь: ведущий клуба" /></span>
            <h2 id="host-profile-heading"><LocalizedText en="Meet Gevorg Galstyan." ru="Геворг Галстян." /></h2>
            <div className="host-profile-text">
              {hostBio[0] && <p><LocalizedText en={hostBio[0]} ru={translatedBio?.[0] ?? missingBioTranslation} /></p>}
              {hostLocation && <p><LocalizedText en={hostLocation} ru={content["about.host.location.ru"] ?? (content["about.host.location"] ? missingBioTranslation : defaultLocationRu)} /></p>}
              {hostBio.slice(1).map((paragraph, index) => <p className={index === hostBio.length - 2 ? "host-profile-closing" : undefined} key={`${index}:${paragraph}`}><LocalizedText en={paragraph} ru={translatedBio?.[index + 1] ?? missingBioTranslation} /></p>)}
            </div>
            <div className="public-actions">
              <AuthAwareCta kind="join" role={viewer.role} loggedOutLabel={content["about.host.cta"] || "Join the club"} loggedOutHref={content["about.host.cta_url"] || "/?auth=register"} />
              <Link className="button button-outline-dark" href="/meetups"><LocalizedText en="Explore meetups" ru="Посмотреть встречи" /> <ArrowRight /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section public-section public-card-section">
        <div className="section-heading"><div><span className="eyebrow"><LocalizedText en="The GSC way" ru="Принципы GSC" /></span><h2><LocalizedText en="What you can expect." ru="Чего ждать от клуба." /></h2></div><p><LocalizedText en="Simple principles keep the conversation open, useful, and human." ru="Простые принципы помогают сделать разговор открытым, полезным и живым." /></p></div>
        <div className="public-card-grid">
          <article><Users /><h3><LocalizedText en="Small-group connection" ru="Общение в небольшой группе" /></h3><p><LocalizedText en="The public meetup concept is intentionally small so there is room for everyone to speak and listen." ru="Встречи проходят в небольших группах, чтобы каждый мог говорить и слушать." /></p></article>
          <article><MessageCircle /><h3><LocalizedText en="Real spoken English" ru="Живой разговор на английском" /></h3><p><LocalizedText en="Conversation prompts help people move from overthinking to participating in a natural English conversation." ru="Вопросы помогают меньше задумываться над каждой фразой и естественно включаться в разговор." /></p></article>
          <article><Check /><h3><LocalizedText en="No judgment" ru="Без осуждения" /></h3><p><LocalizedText en="Accents, pauses, and mistakes are welcome. Progress matters more than sounding perfect." ru="Акцент, паузы и ошибки — это нормально. Важнее практика, а не идеальное звучание." /></p></article>
        </div>
      </section>

      <section className="section public-section location-panel">
        <div><MapPin /><div><span className="eyebrow"><LocalizedText en="Local by design" ru="Клуб рядом" /></span><h2><LocalizedText en="Based in Sergiev Posad." ru="Мы находимся в Сергиевом Посаде." /></h2><p><LocalizedText en="Galstyan’s Speaking Club is based in Sergiev Posad, Moscow Region. The exact meetup venue is shared when a session is published." ru="Galstyan’s Speaking Club находится в Сергиевом Посаде Московской области. Точное место встречи указывается при её публикации." /></p></div></div>
      </section>
    </PublicPageShell>
    <StructuredData data={{
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": `${SITE_URL}/about/#gevorg-galstyan`,
      name: "Gevorg Galstyan",
      url: absoluteUrl("/about/"),
      image: absoluteUrl(hostPhoto),
      jobTitle: "Host of Galstyan’s Speaking Club",
      worksFor: { "@id": `${SITE_URL}/#organization` },
      homeLocation: { "@type": "City", name: "Sergiev Posad" },
    }} />
    </>
  );
}
