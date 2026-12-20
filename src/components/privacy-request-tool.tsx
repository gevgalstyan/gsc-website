"use client";
import { useState } from "react";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";
const requests = {
  access: { ru: "Прошу предоставить сведения об обработке моих персональных данных и порядке исправления неточностей.", en: "Please provide information about the processing of my personal data and how inaccuracies can be corrected." },
  deactivate: { ru: "Прошу приостановить использование моего аккаунта. Это запрос на деактивацию, а не автоматическое удаление записей.", en: "Please deactivate my account. This is a request to stop account use, not an instruction to erase all records automatically." },
  withdraw: { ru: "Отзываю ранее предоставленное согласие на обработку персональных данных в той части, где обработка основана на согласии. Прошу сообщить, какие данные продолжают обрабатываться на другом законном основании.", en: "I withdraw any consent previously given for processing my personal data where consent is the legal basis. Please tell me which data continue to be processed on another lawful basis." },
  erase: { ru: "Прошу рассмотреть прекращение обработки и удаление моих персональных данных, для которых отсутствует иное законное основание хранения. Прошу сообщить о результате и об основаниях сохранения остальных данных.", en: "Please consider stopping processing and erasing my personal data where no other lawful basis for retention applies. Please tell me the outcome and the grounds for retaining any remaining data." }
};
export function PrivacyRequestTool() {
  const ru = useDashboardLanguage().language === "ru";
  const [kind,setKind] = useState<keyof typeof requests>("access");
  const [copied,setCopied] = useState(false);
  const text = requests[kind][ru ? "ru" : "en"];
  return <section className="privacy-request-tool" lang={ru ? "ru" : "en"}><label htmlFor="privacy-kind">{ru ? "Тип запроса" : "Request type"}</label><select id="privacy-kind" value={kind} onChange={e=>{setKind(e.target.value as keyof typeof requests);setCopied(false);}}><option value="access">{ru ? "Доступ к данным и исправление" : "Access and correction"}</option><option value="deactivate">{ru ? "Деактивация аккаунта" : "Account deactivation"}</option><option value="withdraw">{ru ? "Отзыв согласия" : "Withdraw consent"}</option><option value="erase">{ru ? "Удаление данных" : "Data erasure"}</option></select><p lang={ru ? "ru" : "en"}>{text}</p><button type="button" onClick={async()=>{try {await navigator.clipboard.writeText(text);setCopied(true);}catch{setCopied(false);}}}>{ru ? "Копировать" : "Copy"}</button><p role="status">{copied ? (ru ? "Текст скопирован. Запрос ещё не отправлен." : "Copied. Your request has not been sent.") : (ru ? "Текст создаётся на устройстве. Эта страница ничего не отправляет." : "Generated locally. This page sends nothing.")}</p></section>;
}
