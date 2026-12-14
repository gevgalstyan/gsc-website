/** Proposed revisions remain explicitly unapproved. Never infer an effective date from a code edit. */
export type LegalKind = "privacy" | "terms" | "cookies";
export type LegalSection = { id: string; title: string; titleRu: string; paragraphs: string[]; paragraphsRu: string[] };
export type LegalDocumentData = { title: string; titleRu: string; previousDate: string; previousDateRu: string; status: "review-draft"; effectiveDate: null; sections: LegalSection[]; reviewIssues: string[] };
export const legalDocuments: Record<LegalKind, LegalDocumentData> = {
  "privacy": {
    "title": "Privacy Policy",
    "titleRu": "Политика конфиденциальности",
    "previousDate": "October 29, 2026",
    "previousDateRu": "29 октября 2026 года",
    "status": "review-draft",
    "effectiveDate": null,
    "sections": [
      {
        "id": "operator",
        "titleRu": "Кто отвечает за данные",
        "title": "Who handles your data",
        "paragraphsRu": [
          "За обработку данных клуба отвечает Gevorg Galstyan Araikovich, самозанятый. Адрес для писем и электронная почта указаны в разделе контактов ниже. По вопросам аккаунта и персональных данных пишите напрямую. Не размещайте их в сообществе Telegram.",
          "Для ответа на обращение и рассмотрения претензий оператор обрабатывает адрес отправителя, имя, дату, текст письма и приложенные вами файлы. Почтовый сервис Beget принимает, хранит и отправляет эту переписку. Предлагаемый срок хранения — до решения вопроса и завершения связанных споров, если закон не требует более длительного срока."
        ],
        "paragraphs": [
          "Gevorg Galstyan Araikovich, self-employed, is the club’s data controller. The contact section below lists the postal and email addresses. Send account and privacy questions directly. Keep personal details out of the Telegram community.",
          "To answer requests and handle complaints, the controller processes the sender’s email, name, date, message and any attachments you provide. Beget receives, stores and sends this correspondence. Proposed retention runs through resolution of the request and related disputes unless a longer statutory period applies."
        ]
      },
      {
        "id": "visits",
        "titleRu": "Посещение и защита сайта",
        "title": "Visits and site security",
        "paragraphsRu": [
          "Открывая страницу, вы передаёте серверу IP-адрес, время, путь запроса и сведения о браузере. Они нужны для доставки страниц, поиска ошибок и защиты от злоупотреблений. Настройки и часть прогресса хранятся в браузере. Просматривать материалы можно без аккаунта.",
          "При открытии формы входа браузер обращается к Cloudflare Turnstile ещё до отправки формы. Cloudflare получает IP-адрес и технические сигналы браузера для проверки на автоматические запросы. Результат проверки передаётся службе входа."
        ],
        "paragraphs": [
          "When you open a page, the server receives your IP address, request time, path and browser information to deliver pages, diagnose errors and prevent abuse. Your browser stores preferences and some practice progress. You can browse without an account.",
          "Opening the login form contacts Cloudflare Turnstile before you submit anything. Cloudflare receives your IP address and browser signals to detect automated requests. The sign-in service receives the verification result."
        ]
      },
      {
        "id": "account",
        "titleRu": "Аккаунт и письма",
        "title": "Account and email",
        "paragraphsRu": [
          "Регистрация приостановлена. Для входа и восстановления доступа служба авторизации обрабатывает email, пароль при входе, идентификатор аккаунта, данные сеанса и проверки. Для подтверждения адреса и сброса пароля почтовый сервис получает адрес, служебное письмо и ссылку. Не пересылайте такие ссылки.",
          "В профиле могут быть имя, фамилия, отображаемое имя, уровень английского, имя в Telegram, отметка о знакомстве с сайтом, дата и версия принятых условий. Форма также предусматривает возраст на дату заполнения, страну в поле Nationality и выбор пола, включая отказ от ответа. Цель и необходимость этих трёх полей требуют проверки до возобновления сбора. Не указывайте этническое происхождение.",
          "Фото необязательно. Браузер готовит обрезанный JPEG. Файл хранится отдельно от профиля, в котором записан путь к нему. Доступ предусмотрен для владельца и уполномоченных администраторов. Публичные изображения сайта хранятся отдельно."
        ],
        "paragraphs": [
          "Registration is paused. Authentication uses your email, password when signing in, account ID, session and verification data to provide or restore access. Email verification and password recovery involve a mail service receiving your address, the service message and a link. Keep these links private.",
          "Profiles can include first, last and display names, English level, Telegram username, onboarding status and the date and version of accepted terms. The form also includes age when recorded, a country selection labelled Nationality and a gender choice including prefer not to say. The purpose and necessity of these three fields need review before collection resumes. Do not provide ethnicity.",
          "A photo is optional. Your browser prepares a cropped JPEG. The file is stored separately with a reference in the profile. Access is designed for the member and authorised administrators. Public site images use separate storage."
        ]
      },
      {
        "id": "club",
        "titleRu": "Встречи, практика и управление",
        "title": "Meetups, practice and administration",
        "paragraphsRu": [
          "Для организации встреч и учёта поощрений клуб связывает аккаунт со встречей, статусом записи или отмены, посещением, отметкой об оплате, служебными заметками, начислением, сроком и использованием наград. Новые записи приостановлены. Для оповещений сохраняются сообщения и отметки о прочтении.",
          "В режиме паузы история вопросов и избранное остаются в браузере даже после входа. Когда синхронизация доступна, для продолжения практики на разных устройствах могут синхронизироваться идентификаторы и даты просмотренных вопросов, избранное и положение в колоде. При входе гостевой прогресс может добавиться к аккаунту.",
          "У администраторов учитываются также роли, действия, время изменений, связанные записи, версии материалов и загрузки. Это позволяет разграничивать доступ, проверять изменения и разбирать обращения.",
          "Сайт показывает цену участия. Оплата проходит на месте встречи. Сайт не принимает онлайн-платежи и не собирает реквизиты банковских карт."
        ],
        "paragraphs": [
          "To manage places and rewards, the club links your account to a meetup, booking or cancellation, attendance, payment status, staff notes and reward issue, expiry and redemption. New bookings are paused. Notifications include messages and read status.",
          "During the pause, question history and favourites stay in the browser even after sign-in. When sync is available, the site can sync question IDs and viewing dates, favourites and deck position. Signing in may merge guest progress into your account.",
          "Administrator records also include roles, actions, timestamps, affected records, content revisions and uploads to control access, review changes and investigate requests.",
          "The site displays the attendance price. Payment takes place at the venue. The site takes no online payments and collects no card details."
        ]
      },
      {
        "id": "grounds",
        "titleRu": "На каком основании и как",
        "title": "Legal grounds and operations",
        "paragraphsRu": [
          "Проект оснований по ст. 6 закона № 152-ФЗ: для запрошенного обслуживания, записи и синхронизации — заключение по вашей инициативе или исполнение договора в необходимом объёме. Для ответов на законные требования и обязательного учёта — исполнение закона. Для безопасности и аудита — законные интересы при соблюдении ваших прав. Применимость оснований ещё проверяется.",
          "Для необязательного фото предусмотрено отдельное согласие. Ознакомление с политикой и принятие условий его не заменяют. Данные собираются от вас, из браузера и от организатора, записываются, систематизируются, накапливаются, хранятся, уточняются, извлекаются, используются, передаются по назначению, блокируются и удаляются или уничтожаются автоматически и вручную."
        ],
        "paragraphs": [
          "Proposed grounds under Article 6 of Federal Law 152-FZ are steps you request to enter a contract or performance as necessary for service, bookings and sync, legal duties for statutory requests and records, and legitimate interests for security and audits subject to your rights. Applicability remains under review.",
          "Optional photos have a separate consent step. Reading the policy or accepting terms does not provide that consent. Data from you, your browser and the organiser is collected, recorded, organised, accumulated, stored, updated, retrieved, used, shared for its stated purpose, restricted and erased or destroyed by automated and manual means."
        ]
      },
      {
        "id": "providers",
        "titleRu": "Доступ и место обработки",
        "title": "Access and processing locations",
        "paragraphsRu": [
          "В этой версии база аккаунтов и вход используют программное обеспечение Supabase на платформе «Татнет». Это отдельная инфраструктура от Supabase Cloud. В типовой конфигурации «Татнет» указывает Россию для PostgreSQL и авторизации, Казань для файлов проекта. Конфигурацию и договор именно этого проекта ещё нужно подтвердить.",
          "Доступ в пределах задач могут получать уполномоченные представители клуба, поставщики инфраструктуры, доставки почты и защиты форм, а по законному требованию — компетентные органы. Для этой редакции ещё не установлены поставщики публичного хостинга и писем авторизации, страны обработки журналов и копий, доступ поддержки и маршруты передачи данных. При проверке браузера и доставке писем возможна обработка за рубежом.",
          "До запуска необходимо проверить локализацию при сборе данных граждан РФ по ч. 5 ст. 18 закона № 152-ФЗ, а для трансграничных передач — основания, получателей и отдельное предварительное уведомление Роскомнадзора по ст. 12, когда оно требуется."
        ],
        "paragraphs": [
          "This version uses Supabase software on Tatnet for accounts and authentication. This infrastructure is separate from Supabase Cloud. Tatnet describes its standard PostgreSQL and authentication hosting as in Russia and project file storage in Kazan. The specific configuration and contract still need confirmation.",
          "Authorised club representatives, infrastructure, mail and form security providers may receive data for their tasks, as may authorities on lawful request. Public hosting and authentication email providers, log and backup locations, support access and data routes remain unconfirmed for this version. Browser checks and email delivery may involve processing abroad.",
          "Before launch, collection of Russian citizens’ data needs a localisation review under Article 18(5) of 152-FZ. Cross-border transfers require review of grounds, recipients and any separate prior notice to Roskomnadzor under Article 12."
        ]
      },
      {
        "id": "retention",
        "titleRu": "Сроки и защита",
        "title": "Retention and safeguards",
        "paragraphsRu": [
          "Предлагаемые сроки: профиль и прогресс — пока нужен аккаунт, фото — до замены, удаления или отзыва, записи о встречах и наградах — до расчётов, исполнения обязательств и разрешения споров. Записи о проверке безопасности — до завершения разбора инцидента, обязательные документы — на срок по закону. Периоды хранения почты, журналов и смены резервных копий ещё не подтверждены.",
          "Применяются HTTPS, разграничение доступа по ролям и правила доступа к строкам базы. Для фото предусмотрены временные ссылки. Эти меры снижают риск, но не исключают его. На общем устройстве выйдите из аккаунта."
        ],
        "paragraphs": [
          "Proposed limits are the account’s useful life for profile and progress, replacement, removal or withdrawal for photos, and settlement of obligations and disputes for meetup and reward records. Incident records are needed through investigation and statutory records for the legally required period. Mail and log retention and backup rotation remain unconfirmed.",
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
          "Выход и деактивация не удаляют аккаунт. Запрос требует проверки записей входа, профиля, файлов и связанных данных. Обязательные записи сохраняются отдельно в необходимом объёме. Порядок блокировки копий и повторного удаления после восстановления нужно подтвердить. Обжаловать действия можно в Роскомнадзоре или суде."
        ],
        "paragraphs": [
          "You can request details of processing and recipients, correction, restriction, cessation, withdrawal of consent or deletion of data and your account. Use the template below and deliver it privately to the controller via an agreed secure channel. For a formal request include the details required by Article 14 of 152-FZ, including identity document details, evidence of your relationship with the controller and a signature. Keep these private. Copying a template does not send it.",
          "Under Article 14, access information is due within 10 working days, with a reasoned extension of up to 5 working days. Confirmed inaccuracies must be corrected within 7 working days. Once the purpose is met or consent withdrawn, where no other basis remains, destruction is generally due within 30 days under Article 21.",
          "Signing out or deactivating does not erase an account. Deletion requires reviewing authentication records, profile, files and linked data. Legally required records must be limited to what is necessary. Backup restrictions and reapplying erasures after restoration need confirmation. You can complain to Roskomnadzor or go to court."
        ]
      }
    ],
    "reviewIssues": [
      "Retention and provider routes",
      "RKN notification outstanding",
      "Owner approval and effective date"
    ]
  },
  "terms": {
    "title": "Terms of Service",
    "titleRu": "Условия использования",
    "previousDate": "September 2026",
    "previousDateRu": "Сентябрь 2026 года",
    "status": "review-draft",
    "effectiveDate": null,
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
    ],
    "reviewIssues": [
      "Retention and provider routes",
      "RKN notification outstanding",
      "Owner approval and effective date"
    ]
  },
  "cookies": {
    "title": "Cookies and Browser Storage",
    "titleRu": "Cookie и хранилище браузера",
    "previousDate": "July 2026",
    "previousDateRu": "Июль 2026 года",
    "status": "review-draft",
    "effectiveDate": null,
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
          "Просмотренные вопросы, избранное и состояние колоды гостя остаются в localStorage без таймера. Сейчас синхронизация приостановлена, поэтому этот режим действует и после входа. После успешного переноса в аккаунт гостевые записи очищаются, а отметка о переносе остаётся. Несохранённые изменения могут ожидать синхронизации под идентификатором пользователя. После успешной отправки очередь очищается."
        ],
        "paragraphs": [
          "Guest history, favourites and deck state stay in localStorage without a timer. Sync is currently paused, so local practice storage also applies after sign-in. Successful account import clears guest records and leaves a merge flag. Unsynced changes may be queued under your user ID until successfully sent."
        ]
      },
      {
        "id": "third-party",
        "titleRu": "Проверка Cloudflare",
        "title": "Cloudflare checks",
        "paragraphsRu": [
          "При загрузке формы защиты Cloudflare Turnstile получает технические данные браузера. В зависимости от настроек возможны стороннее хранилище и cookie проверки, например cf_clearance при предварительной проверке. Для этого сайта выдача такой cookie и срок её действия не подтверждены. Блокировка может помешать входу."
        ],
        "paragraphs": [
          "Loading Cloudflare Turnstile sends browser signals to Cloudflare. Depending on configuration it may use third-party storage and a verification cookie such as cf_clearance with pre-clearance. Issuance and lifetime of that cookie are unconfirmed for this site. Blocking it may interfere with sign-in."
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
    ],
    "reviewIssues": [
      "Retention and provider routes",
      "RKN notification outstanding",
      "Owner approval and effective date"
    ]
  }
};
