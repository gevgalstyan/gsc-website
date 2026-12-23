"use client";
import { SupportEmail, operatorName } from "@/components/operator-details";
import Link from "next/link";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

const notices = {
  auth: ["Данные для входа обрабатывает Татнет. Для продолжения загрузите проверку Cloudflare Turnstile. При нажатии Cloudflare получит IP-адрес и сведения о браузере. Для восстановления используется электронная почта.", "Tatnet handles sign-in data. To continue, load the Cloudflare Turnstile check. Clicking sends your IP and browser signals to Cloudflare. Recovery uses email."],
  profile: ["Изменения сохраняются в профиле на Татнет. Не указывайте этническое происхождение.", "Changes are stored in your Tatnet profile. Do not enter ethnicity."],
  booking: ["Цена указана в карточке, оплата на месте. Сайт не принимает платежи или данные карт. Запись и отмена связывают аккаунт со встречей и её статусом.", "See the listing for the price and pay at the venue. No online payment or card details are taken. Booking and cancellation link your account to the meetup and booking status."],
  password: ["Новый пароль передаётся службе входа Татнет.", "Your new password goes to Tatnet authentication."],
  admin: ["Действия администратора могут фиксироваться в журнале. Вносите только необходимые сведения.", "Administrative actions may be logged. Enter only necessary information."],
};

export function DataNotice({ kind }: { kind: keyof typeof notices }) {
  const { language } = useDashboardLanguage();
  const ru = language === "ru";
  return <small lang={language} className="data-notice">
    {notices[kind][ru ? 0 : 1]}{" "}
    <Link href="/privacy/" target="_blank" rel="noreferrer">{ru ? "Обработка данных" : "Privacy"}</Link>
    {kind === "auth" && <> · <Link href="/cookies/" target="_blank" rel="noreferrer">{ru ? "Хранилище браузера" : "Browser storage"}</Link></>}
    {kind === "booking" && <> · <Link href="/terms/#booking" target="_blank" rel="noreferrer">{ru ? "Правила записи" : "Booking rules"}</Link></>}
   · <SupportEmail />
  </small>;
}

export function PhotoConsent({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  const { language } = useDashboardLanguage();
  const ru = language === "ru";
  return <fieldset className="photo-consent" lang={language}>
    <legend>{ru ? "Согласие на обработку фото" : "Photo consent"}</legend>
    <p>{operatorName} · <SupportEmail /></p>
    <p>{ru ? "Разрешаю оператору клуба получить, сохранить на Татнет и показывать фото мне и администраторам для оформления профиля до замены, удаления или отзыва. Фото необязательно. Удалите его в профиле или отзовите согласие через обращение." : "I allow the club operator to collect and store my photo on Tatnet and show it to me and administrators for my profile until replacement, deletion or withdrawal. The photo is optional. Remove it in your profile or withdraw by request."}</p>
    <Link href="/privacy-requests/" target="_blank" rel="noreferrer">{ru ? "Подготовить обращение" : "Prepare a request"}</Link>
    <label><input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} /> {ru ? "Согласен на обработку этого фото" : "I consent to processing this photo"}</label>
  </fieldset>;
}
