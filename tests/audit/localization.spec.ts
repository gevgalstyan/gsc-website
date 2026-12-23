import { expect, test } from "@playwright/test";

const pages = [
  ["/", "A friendly English conversation club", "Дружелюбный разговорный клуб английского языка"],
  ["/about/", "A local English-speaking community", "Местное сообщество для практики английского"],
  ["/community/", "A reason to keep English in your life", "Повод не терять английский"],
  ["/contact/", "Contact the club", "Связаться с клубом"],
  ["/membership/", "A member space that keeps your progress close", "Личный кабинет, где собран ваш прогресс"],
  ["/meetups/", "English conversation meetups in Sergiev Posad", "Встречи разговорного клуба в Сергиевом Посаде"],
  ["/questions/", "Find a question. Start a conversation.", "Выберите вопрос и начните разговор."],
  ["/faq/", "Good questions deserve clear answers", "Хорошие вопросы заслуживают понятных ответов"],
  ["/privacy/", "Privacy Policy", "Политика конфиденциальности"],
  ["/terms/", "Terms of Service", "Условия использования"],
  ["/cookies/", "Cookies", "Файлы cookie"],
  ["/privacy-requests/", "Your data request", "Запрос о ваших данных"],
  ["/login/", "Welcome back", "С возвращением"],
  ["/signup/", "Registration paused", "Регистрация приостановлена"],
  ["/forgot-password/", "Forgot your password?", "Забыли пароль?"],
  ["/verify-email/", "Resend verification email", "Отправить письмо подтверждения"],
  ["/reset-password/", "Choose a new password", "Задайте новый пароль"],
  ["/auth/callback/", "Secure member access", "Защищённый вход участника"],
  ["/auth/confirm/", "Verification link incomplete", "Ссылка подтверждения неполная"],
  ["/auth/verified/", "Verification needed", "Требуется подтверждение"],
  ["/admin/", "Club administration", "Управление клубом"],
] as const;

for (const [path, english, russian] of pages) {
  test(`${path} switches complete page copy in both languages and keeps it after reload`, async ({ page }) => {
    await page.goto(path);
    const en = page.getByRole("button", { name: "English", exact: true });
    const ru = page.getByRole("button", { name: "Русский", exact: true });
    await ru.click();
    await ru.click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(ru).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("body")).toContainText(russian);
    const pauseNotice = page.locator(".privacy-protection-notice").first();
    if (await pauseNotice.count()) {
      await expect(pauseNotice).toHaveAttribute("aria-label", "Статус регистрации и записи");
      await expect(pauseNotice).toContainText("Регистрация и новая запись на встречи временно приостановлены.");
      await expect(pauseNotice).not.toContainText("Registration and new meetup bookings are temporarily paused.");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.locator("body")).toContainText(russian);
    await en.click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(en).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("body")).toContainText(english);
  });
}

test("how-it-works content and shared language controls switch, persist, and follow navigation", async ({ page }) => {
  await page.goto("/how-it-works/");
  await expect(page.getByRole("button", { name: "English", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Русский", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(page.getByRole("button", { name: "Русский", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Простой способ практиковать разговорный английский");
  await expect(page.getByText("Практикуйтесь между встречами")).toBeVisible();
  await expect(page.getByText("категорий", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Частые вопросы." })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(page.getByText("Практикуйтесь между встречами")).toBeVisible();
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText("Practice between meetups")).toBeVisible();
  await page.getByRole("button", { name: "Русский", exact: true }).click();
  if (await page.locator("nav.desktop-nav").getByRole("link", { name: "О клубе", exact: true }).isVisible().catch(() => false)) {
    await page.locator("nav.desktop-nav").getByRole("link", { name: "О клубе", exact: true }).click();
  } else {
    await page.getByRole("button", { name: "Открыть меню" }).click();
    await page.locator("#mobile-navigation").getByRole("link", { name: /О клубе/ }).click();
  }
  await expect(page).toHaveURL(/\/about\/?$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(page.getByRole("heading", { name: "Местное сообщество для практики английского в Сергиевом Посаде" })).toBeVisible();
});

test("protected account routes redirect anonymous visitors without changing saved language", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Русский", exact: true }).click();
  for (const route of ["/account/", "/onboarding/"]) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect.poll(() => new URL(page.url()).pathname).toBe("/");
    await expect(page.locator("body")).toContainText("Главная");
  }
});

test("the exported not-found document has bilingual controls and localized copy", async ({ page }) => {
  await page.goto("/404.html");
  await page.getByRole("button", { name: "Русский", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Разговор не найден.");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Conversation not found.");
});
