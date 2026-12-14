export type LegalKind = "privacy" | "terms" | "cookies";
export type LegalSection = { id: string; title: string; titleRu: string; paragraphs: string[]; paragraphsRu: string[] };
export type LegalDocumentData = { title: string; titleRu: string; previousDate: string; previousDateRu: string; sections: LegalSection[]; };
export const legalDocuments: Record<LegalKind, LegalDocumentData> = {
  "privacy": {
    "title": "Privacy Policy",
    "titleRu": "Политика конфиденциальности",
    "previousDate": "October 29, 2026",
    "previousDateRu": "29 октября 2026 года",
    "sections": [
      {
        "id": "operator",
        "titleRu": "Кто отвечает за данные",
        "title": "Who handles your data",
        "paragraphsRu": [
          "За обработку данных клуба отвечает Gevorg Galstyan Araikovich, самозанятый. Адрес для писем и электронная почта указаны в разделе контактов ниже. По вопросам аккаунта и персональных данных пишите напрямую. Не размещайте их в сообществе Telegram.",
          "Чтобы ответить на обращение или рассмотреть претензию, оператор обрабатывает имя, адрес отправителя, дату, текст и вложения. Для переписки используется почта Beget. Срок хранения зависит от времени рассмотрения обращения, разрешения связанных споров и обязательных требований закона."
        ],
        "paragraphs": [
          "Gevorg Galstyan Araikovich, self-employed, is the club’s data controller. The contact section below lists the postal and email addresses. Send account and privacy questions directly. Keep personal details out of the Telegram community.",
          "To respond to requests and complaints, the controller processes your name, sender address, date, message and attachments. Beget provides the support mailbox. Retention depends on the time needed to handle the request, resolve related disputes and meet statutory requirements."
        ]
      },
      {
        "id": "visits",
        "titleRu": "Посещение и защита сайта",
        "title": "Visits and site security",
        "paragraphsRu": [
          "Открывая страницу, вы передаёте серверу IP-адрес, время, путь запроса и сведения о браузере. Они нужны для доставки страниц, поиска ошибок и защиты от злоупотреблений. Настройки и часть прогресса хранятся в браузере. Просматривать материалы можно без аккаунта.",
          "Браузер обращается к Cloudflare Turnstile после нажатия кнопки загрузки проверки. Проверка нужна до отправки формы. Cloudflare получает IP-адрес и технические сигналы браузера для проверки на автоматические запросы. Результат проверки передаётся службе входа."
        ],
        "paragraphs": [
          "When you open a page, the server receives your IP address, request time, path and browser information to deliver pages, diagnose errors and prevent abuse. Your browser stores preferences and some practice progress. You can browse without an account.",
          "Choosing to load the security check contacts Cloudflare Turnstile. The check is required before submission. Cloudflare receives your IP address and browser signals to detect automated requests. The sign-in service receives the verification result."
        ]
      },
      {
        "id": "account",
        "titleRu": "Аккаунт и письма",
        "title": "Account and email",
        "paragraphsRu": [
          "Регистрация приостановлена. Для входа и восстановления доступа служба авторизации обрабатывает email, пароль при входе, идентификатор аккаунта, данные сеанса и проверки. Для подтверждения адреса и сброса пароля почтовый сервис получает адрес, служебное письмо и ссылку. Не пересылайте такие ссылки.",
          "Профиль может содержать имя, фамилию, отображаемое имя, уровень английского, имя пользователя в Telegram, отметку о знакомстве с сайтом, дату и версию принятых условий. В ранее созданных записях могут также храниться возраст на дату заполнения, выбранная страна и ответ на вопрос о поле. Текущая форма редактирования профиля эти три поля не запрашивает.",
          "Фото необязательно. Браузер готовит обрезанный JPEG. Файл хранится отдельно от профиля, в котором записан путь к нему. Доступ предусмотрен для владельца и уполномоченных администраторов. Публичные изображения сайта хранятся отдельно."
        ],
        "paragraphs": [
          "Registration is paused. Authentication uses your email, password when signing in, account ID, session and verification data to provide or restore access. Email verification and password recovery involve a mail service receiving your address, the service message and a link. Keep these links private.",
          "Profiles may include first, last and display names, English level, Telegram username, onboarding status and the date and version of accepted terms. Older records may also contain age when recorded, country selection and a gender response. The current profile editor does not request these three fields.",
          "A photo is optional. Your browser prepares a cropped JPEG. The file is stored separately with a reference in the profile. Access is designed for the member and authorised administrators. Public site images use separate storage."
        ]
      },
      {
        "id": "club",
        "titleRu": "Встречи, практика и управление",
        "title": "Meetups, practice and administration",
        "paragraphsRu": [
          "Для организации встреч и учёта поощрений клуб связывает аккаунт со встречей, статусом записи или отмены, посещением, отметкой об оплате, служебными заметками, начислением, сроком и использованием наград. Новые записи приостановлены. Для оповещений сохраняются сообщения и отметки о прочтении.",
          "В режиме паузы история вопросов и избранное остаются в браузере даже после входа. Когда синхронизация доступна, для продолжения практики на разных устройствах могут синхронизироваться идентификаторы и даты просмотренных вопросов, избранное и положение в колоде. Для переноса гостевого прогресса в аккаунт нужно отдельно подтвердить импорт.",
          "У администраторов учитываются также роли, действия, время изменений, связанные записи, версии материалов и загрузки. Это позволяет разграничивать доступ, проверять изменения и разбирать обращения.",
          "Сайт показывает цену участия. Оплата проходит на месте встречи. Сайт не принимает онлайн-платежи и не собирает реквизиты банковских карт."
        ],
        "paragraphs": [
          "To manage places and rewards, the club links your account to a meetup, booking or cancellation, attendance, payment status, staff notes and reward issue, expiry and redemption. New bookings are paused. Notifications include messages and read status.",
          "During the pause, question history and favourites stay in the browser even after sign-in. When sync is available, the site can sync question IDs and viewing dates, favourites and deck position. Importing guest progress into your account requires a separate action.",
          "Administrator records also include roles, actions, timestamps, affected records, content revisions and uploads to control access, review changes and investigate requests.",
          "The site displays the attendance price. Payment takes place at the venue. The site takes no online payments and collects no card details."
        ]
      },
      {
        "id": "grounds",
        "titleRu": "На каком основании и как",
        "title": "Legal grounds and operations",
        "paragraphsRu": [
          "Основание по статье 6 закона № 152-ФЗ зависит от цели. Для запрошенных услуг, записи на встречи и синхронизации обрабатываются данные, необходимые для заключения договора по вашей инициативе или его исполнения. Для выполнения обязанностей по учёту и ответов на предусмотренные законом запросы основанием служит закон. Для защиты аккаунтов и проверки действий администраторов учитываются законные интересы оператора при соблюдении ваших прав.",
          "Для необязательного фото предусмотрено отдельное согласие. Ознакомление с политикой и принятие условий его не заменяют. Данные собираются от вас, из браузера и от организатора, записываются, систематизируются, накапливаются, хранятся, уточняются, извлекаются, используются, передаются по назначению, блокируются и удаляются или уничтожаются автоматически и вручную."
        ],
        "paragraphs": [
          "The basis under Article 6 of Federal Law 152-FZ depends on the purpose. Requested services, bookings and sync involve data necessary to enter a contract at your request or perform it. Statutory records and responses to legally required requests rely on legal duties. Account protection and administrative audits serve the controller’s legitimate interests subject to your rights.",
          "Optional photos have a separate consent step. Reading the policy or accepting terms does not provide that consent. Data from you, your browser and the organiser is collected, recorded, organised, accumulated, stored, updated, retrieved, used, shared for its stated purpose, restricted and erased or destroyed by automated and manual means."
        ]
      },
      {
        "id": "providers",
        "titleRu": "Доступ и место обработки",
        "title": "Access and processing locations",
        "paragraphsRu": [
          "Для входа и работы с аккаунтами эта версия сайта использует программное обеспечение Supabase на платформе «Татнет». В описании стандартной конфигурации «Татнет» указывает Россию для базы PostgreSQL и службы авторизации, Казань для файлов проекта. Эти сведения не определяют место хранения всех копий, журналов и почты.",
          "В пределах своих задач доступ к данным могут получать уполномоченные представители клуба и поставщики хостинга, почты и защиты форм. Компетентным органам сведения предоставляются по законному требованию. Beget обслуживает почту поддержки. Адрес и содержание писем для входа и восстановления доступа обрабатывают службы доставки электронной почты.",
          "При загрузке проверки Cloudflare и доставке писем возможна обработка данных за пределами России. Вы можете запросить у оператора сведения о получателях и трансграничной передаче. При переходе по внешним ссылкам, например в Telegram, действуют правила соответствующего сервиса."
        ],
        "paragraphs": [
          "This version uses Supabase software hosted by Tatnet for authentication and accounts. Tatnet describes its standard PostgreSQL and authentication hosting as in Russia and project file storage in Kazan. This does not establish where every backup, log or email is stored.",
          "Authorised club representatives, hosting, email and form security providers may receive data for their specific tasks. Authorities may receive information on lawful request. Beget hosts support correspondence. Email delivery services process the address and contents of sign-in and recovery messages.",
          "Loading Cloudflare verification and delivering email may involve processing outside Russia. You can ask the controller for details of recipients and cross-border transfers. When you follow external links, including Telegram, the destination service’s policies apply."
        ]
      },
      {
        "id": "retention",
        "titleRu": "Сроки и защита",
        "title": "Retention and safeguards",
        "paragraphsRu": [
          "Срок хранения зависит от цели. Для профиля и прогресса это время использования аккаунта, для фото — до замены, удаления или отзыва согласия. Данные встреч и наград нужны до завершения расчётов, обязательств и связанных споров. Срок хранения записей о безопасности зависит от расследования инцидентов, а обязательных документов — от требований закона. Для уточнения сроков хранения переписки, технических журналов и резервных копий обратитесь к оператору.",
          "Применяются HTTPS, разграничение доступа по ролям и правила доступа к строкам базы. Для фото предусмотрены временные ссылки. Эти меры снижают риск, но не исключают его. На общем устройстве выйдите из аккаунта."
        ],
        "paragraphs": [
          "Retention depends on purpose. Profiles and progress support the account while in use. Photos are kept until replacement, removal or withdrawal of consent. Meetup and reward records support settlement of obligations and related disputes. Security records depend on incident investigations and statutory documents follow legal retention periods. Contact the controller about retention of correspondence, technical logs and backups.",
          "Safeguards include HTTPS, role restrictions, database row access policies and temporary photo links. These reduce risk but cannot eliminate it. Sign out on shared devices."
        ]
      },
      {
        "id": "rights",
        "titleRu": "Запросы и удаление аккаунта",
        "title": "Requests and account deletion",
        "paragraphsRu": [
          "Можно запросить сведения об обработке и получателях, исправление, блокирование, прекращение обработки, отзыв согласия или удаление данных и аккаунта. Подготовьте текст по ссылке ниже и передайте его оператору лично по согласованному защищённому каналу. Для формального запроса укажите сведения по ст. 14 закона № 152-ФЗ, в том числе данные документа, подтверждение отношений с оператором и подпись. Не размещайте их в открытом доступе. Копирование текста не отправляет запрос.",
          "По ст. 14 ответ о доступе предоставляется в течение 10 рабочих дней, с мотивированным продлением до 5 рабочих дней. Подтверждённые неточности исправляются в течение 7 рабочих дней. После достижения цели или отзыва согласия при отсутствии другого основания данные подлежат уничтожению, как правило, в течение 30 дней по ст. 21.",
          "Выход и деактивация не удаляют аккаунт. Запрос об удалении требует проверки данных входа, профиля, файлов и связанных записей. Данные, необходимые по закону, могут сохраняться в обязательном объёме. Удаление из рабочей базы не означает одновременного удаления из резервных копий. Вы вправе обратиться в Роскомнадзор или в суд."
        ],
        "paragraphs": [
          "You can request details of processing and recipients, correction, restriction, cessation, withdrawal of consent or deletion of data and your account. Use the template below and deliver it privately to the controller via an agreed secure channel. For a formal request include the details required by Article 14 of 152-FZ, including identity document details, evidence of your relationship with the controller and a signature. Keep these private. Copying a template does not send it.",
          "Under Article 14, access information is due within 10 working days, with a reasoned extension of up to 5 working days. Confirmed inaccuracies must be corrected within 7 working days. Once the purpose is met or consent withdrawn, where no other basis remains, destruction is generally due within 30 days under Article 21.",
          "Signing out or deactivating an account does not erase it. A deletion request requires review of authentication records, profile, files and linked data. Records required by law may be retained to the necessary extent. Removing a record from active storage does not necessarily remove backup copies at the same time. You may complain to Roskomnadzor or go to court."
        ]
      }
    ]
  },
  "terms": {
    "title": "Terms of Service",
    "titleRu": "Условия использования",
    "previousDate": "September 2026",
    "previousDateRu": "Сентябрь 2026 года",
    "sections": [
      {
        "id": "service",
        "titleRu": "Возможности сайта",
        "title": "What the site offers",
        "paragraphsRu": [
          "Galstyan’s Speaking Club — разговорный клуб английского языка в Сергиевом Посаде. Ведущий — Геворг Галстян. На сайте можно изучать расписание и практиковаться с вопросами. Для участников предусмотрены личный кабинет, история практики, избранное, встречи и награды. Регистрация и новая запись временно приостановлены.",
          "Встречи проводит самозанятый Gevorg Galstyan Araikovich. Письменные претензии можно направить по почтовому или электронному адресу в конце документа."
        ],
        "paragraphs": [
          "Galstyan’s Speaking Club is an English conversation club in Sergiev Posad hosted by Gevorg Galstyan. You can browse the schedule and practise with questions. Member features include a dashboard, practice history, favourites, meetups and rewards. Registration and new bookings are temporarily paused.",
          "Gevorg Galstyan Araikovich, self-employed, runs the meetups. You can send complaints by post or email using the contact details below."
        ]
      },
      {
        "id": "access",
        "titleRu": "Аккаунт и общение",
        "title": "Accounts and conduct",
        "paragraphsRu": [
          "Используйте свой адрес и достоверные данные, храните пароль и ссылки входа в тайне. Сообщите организатору о чужом доступе. Не пытайтесь получить чужие данные или обойти ограничения. Администраторы используют доступ только для задач клуба.",
          "На встречах уважайте собеседников, давайте другим высказаться. Недопустимы травля, угрозы, дискриминация и спам. Не публикуйте чужие сообщения, фото или записи встречи без необходимых разрешений."
        ],
        "paragraphs": [
          "Use your own email and accurate information. Keep passwords and login links private and report unauthorised access. Do not access other people’s data or bypass restrictions. Administrators may use their access only for club duties.",
          "Respect other speakers and give everyone a turn. Harassment, threats, discrimination and spam are unacceptable. Do not publish others’ messages, photos or recordings of a meetup without the necessary permissions."
        ]
      },
      {
        "id": "booking",
        "titleRu": "Запись и отмена",
        "title": "Booking and cancellation",
        "paragraphsRu": [
          "Когда запись открыта, войдите, проверьте дату, место и наличие мест в карточке встречи. Дождитесь подтверждения в аккаунте. Если запись закрыта или мест нет, кнопка недоступна. При изменении планов выберите отмену у подтверждённой записи и проверьте результат. Если кнопки нет или возникла ошибка, свяжитесь с организатором.",
          "Организатор отмечает посещения и статус оплаты. Условия и срок доступной награды смотрите в кабинете. Если обнаружите ошибку в истории, сообщите дату встречи организатору."
        ],
        "paragraphs": [
          "When bookings are open, sign in and check the date, venue and availability on the meetup page. Wait for account confirmation. Booking is unavailable when closed or full. If plans change, cancel the confirmed booking and check the result. Contact the organiser if the control is missing or fails.",
          "The organiser records attendance and payment status. Check your dashboard for available reward conditions and expiry. To report a history error, tell the organiser the meetup date."
        ]
      },
      {
        "id": "cost",
        "titleRu": "Цена и оплата",
        "title": "Price and payment",
        "paragraphsRu": [
          "Стоимость участия указана в карточке встречи. Оплата производится на месте проведения встречи. Сайт не принимает онлайн-платежи и не собирает реквизиты банковских карт. В личном кабинете может отображаться отметка об оплате. Отмена записи сама по себе не оформляет возврат.",
          "Если применяется законодательство о защите прав потребителей, вы вправе отказаться от услуги в любое время с оплатой фактически понесённых исполнителем расходов, связанных с исполнением этого договора (ст. 32 закона РФ № 2300-1). Для расчёта возврата направьте исполнителю требование. Иные законные права сохраняются."
        ],
        "paragraphs": [
          "The meetup listing shows the attendance price. Pay at the meeting venue. The website takes no online payments and collects no card details. Your account may show payment status. Cancelling a booking does not itself issue a refund.",
          "Where Russian consumer law applies, you may cancel a service at any time subject to paying expenses actually incurred by the provider in performing that contract (Article 32 of Law 2300-1). Request a refund calculation from the provider. Other statutory rights remain intact."
        ]
      },
      {
        "id": "materials",
        "titleRu": "Права на материалы",
        "title": "Content rights",
        "paragraphsRu": [
          "Используйте вопросы для личной практики. Права на тексты, изображения и оформление принадлежат соответствующим правообладателям. Для перепубликации или продажи материалов требуется разрешение, кроме случаев, предусмотренных законом. Загружайте только изображения, которыми вправе пользоваться."
        ],
        "paragraphs": [
          "Use questions for personal practice. Text, images and design belong to their respective rights holders. Unless the law allows otherwise, obtain permission to republish or sell materials. Upload only images you have the right to use."
        ]
      },
      {
        "id": "disputes",
        "titleRu": "Ограничения, ответственность и претензии",
        "title": "Restrictions, responsibility and complaints",
        "paragraphsRu": [
          "При угрозе безопасности или нарушении правил организатор может соразмерно ограничить доступ на время проверки. Попросить пересмотр или сообщить о проблеме можно через контакты клуба. Укажите дату, описание и желаемое решение без паролей и кодов.",
          "Возможны перерывы в работе сайта. Результат практики зависит в том числе от участия. Ответственность сторон определяется правом РФ. Эти условия не исключают предусмотренную законом ответственность, право на возмещение вреда, обращение в Роспотребнадзор или выбор суда в случаях, установленных законом."
        ],
        "paragraphs": [
          "For security threats or rule violations, the organiser may proportionately restrict access during review. Use club contacts to request reconsideration or report a problem. Include the date, what happened and the outcome you seek, without passwords or codes.",
          "Service interruptions are possible. Practice outcomes depend in part on participation. Russian law governs responsibility. These terms preserve statutory liability, the right to compensation, complaints to Rospotrebnadzor and any statutory choice of court."
        ]
      }
    ]
  },
  "cookies": {
    "title": "Cookies and Browser Storage",
    "titleRu": "Cookie и хранилище браузера",
    "previousDate": "July 2026",
    "previousDateRu": "Июль 2026 года",
    "sections": [
      {
        "id": "basics",
        "titleRu": "Что остаётся в браузере",
        "title": "What stays in your browser",
        "paragraphsRu": [
          "Cookie — небольшая запись, которую браузер может отправлять с запросами. Данные localStorage и sessionStorage читает код страницы. При проверке гостевых страниц и входа до отправки формы собственных cookie сайта не обнаружено. Для входа используется localStorage."
        ],
        "paragraphs": [
          "A cookie is a small record the browser can send with requests. Page scripts read localStorage and sessionStorage. We observed no first-party cookies when browsing as a guest or opening login before submission. Sign-in uses localStorage."
        ]
      },
      {
        "id": "session",
        "titleRu": "Вход и безопасность",
        "title": "Sign-in and security",
        "paragraphsRu": [
          "В localStorage служба входа хранит сеанс, в том числе токены доступа и обновления. Он может обновляться и сохраняться после закрытия браузера. Выход удаляет локальный сеанс. При обмене кода входа может временно сохраняться проверочная строка PKCE до обмена или очистки данных.",
          "В sessionStorage метка gsc:email-resend-after ограничивает повторную отправку письма на 60 секунд. После этого она не препятствует отправке, но сама запись может оставаться до закрытия вкладки или очистки, а при восстановлении вкладки — дольше."
        ],
        "paragraphs": [
          "The authentication service stores the session, including access and refresh tokens, in localStorage. It can refresh and persist across browser restarts. Signing out clears the local session. A temporary PKCE verifier may remain until code exchange or storage removal.",
          "The sessionStorage timestamp gsc:email-resend-after limits email resends for 60 seconds. It stops blocking after that but can remain until you close the tab or clear storage, possibly longer if you restore the tab."
        ]
      },
      {
        "id": "preferences",
        "titleRu": "Язык, тема и подсказки",
        "title": "Language, theme and tips",
        "paragraphsRu": [
          "В localStorage ключи gsc-language и gsc-theme запоминают выбранный язык и оформление. Отметка о просмотре подсказок связана с участником. У этих записей нет заданного срока: они остаются до изменения, очистки или удаления браузером."
        ],
        "paragraphs": [
          "The localStorage keys gsc-language and gsc-theme remember your language and appearance choices. A member-specific flag remembers onboarding. These records have no fixed expiry and remain until changed, cleared or evicted by the browser."
        ]
      },
      {
        "id": "practice",
        "titleRu": "Вопросы и синхронизация",
        "title": "Questions and sync",
        "paragraphsRu": [
          "Просмотренные вопросы, избранное и состояние колоды гостя остаются в localStorage без таймера. Сейчас синхронизация приостановлена, поэтому этот режим действует и после входа. После успешного переноса в аккаунт гостевые записи очищаются. Несохранённые изменения могут ожидать синхронизации под идентификатором пользователя. После успешной отправки очередь очищается."
        ],
        "paragraphs": [
          "Guest history, favourites and deck state stay in localStorage without a timer. Sync is currently paused, so local practice storage also applies after sign-in. Successful account import clears guest records. Unsynced changes may be queued under your user ID until successfully sent."
        ]
      },
      {
        "id": "third-party",
        "titleRu": "Проверка Cloudflare",
        "title": "Cloudflare checks",
        "paragraphsRu": [
          "После нажатия кнопки загрузки проверки Cloudflare Turnstile получает технические данные браузера. В зависимости от настроек сервис может использовать стороннее хранилище и cookie, например cf_clearance при предварительной проверке. Наличие и срок действия cookie можно проверить в браузере. Блокировка проверки может помешать входу."
        ],
        "paragraphs": [
          "When you choose to load the check, Cloudflare Turnstile receives browser signals. Depending on configuration it may use third-party storage and cookies such as cf_clearance with pre-clearance. Check your browser for any cookies and their expiry. Blocking the check can prevent sign-in."
        ]
      },
      {
        "id": "controls",
        "titleRu": "Как удалить данные",
        "title": "How to clear data",
        "paragraphsRu": [
          "Если синхронизация включена, дождитесь её завершения. Выйдите из аккаунта. В настройках конфиденциальности браузера откройте данные сайтов, найдите адрес клуба и удалите cookie и хранилище сайта. При необходимости отдельно очистите данные стороннего сервиса. Только очистка кеша может оставить записи на месте.",
          "Вы можете потерять настройки, гостевую историю и неотправленные изменения. Уже сохранённые на сервере данные останутся в аккаунте и могут снова загрузиться при входе. Для их удаления нужен отдельный запрос."
        ],
        "paragraphs": [
          "If sync is enabled, let it finish. Sign out. In your browser’s privacy settings open site data, find the club address and clear cookies and site storage. Clear the third-party service’s data separately if needed. Clearing only the cache may leave records intact.",
          "You may lose preferences, guest history and unsent changes. Account data already saved on the server remains and may return when you sign in. Erasure requires a separate request."
        ]
      }
    ]
  }
};
