"use client";

/**
 * Member profile editor and private avatar upload UI.
 * Profile rows live in Supabase; prepared photos live in profile-avatars Storage.
 */

import { SupportEmail } from "@/components/operator-details";
import { DataNotice, PhotoConsent } from "@/components/data-notice";
import { MemberPersonalDetails } from "./member-personal-details";
import Image from "next/image";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { AvatarImageError, prepareAvatarImage, validateAvatarSource, loadAvatarImage } from "@/lib/avatar-image";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

// Enable only with the separately reviewed database extension.
const recordConsent = process.env.NEXT_PUBLIC_PHOTO_CONSENT_LEDGER === "enabled";
const consentVersion = "photo-draft-2026-12-15";
const AVATAR_BUCKET = "profile-avatars";

type Profile = {
  display_name: string | null;
  avatar_path: string | null;
  avatar_url: string | null;
  telegram_username: string | null;
  english_level: string | null;
};

type Notice = { kind: "error" | "success"; text: string } | null;
const debugProfile = process.env.NODE_ENV === "development";

// ======================================================
// MEMBER PROFILE
// ======================================================
export function ProfileForm({
  userId,
  initialProfile,
  initialAvatarUrl,
  onboarding = false,
}: {
  userId: string;
  initialProfile: Profile;
  initialAvatarUrl: string | null;
  onboarding?: boolean;
}) {
  const ru = useDashboardLanguage().language === "ru";
  const inputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const [avatarPath, setAvatarPath] = useState(initialProfile.avatar_path);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [displayName, setDisplayName] = useState(initialProfile.display_name ?? "");
  const [englishLevel, setEnglishLevel] = useState(initialProfile.english_level ?? "");
  const [notice, setNotice] = useState<Notice>(null);
  const [noticeArea,setNoticeArea] = useState<"photo"|"profile">("profile");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropUrl, setCropUrl] = useState<string | null>(null);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropZoom, setCropZoom] = useState(1);
  const [deletionRequestOpen, setDeletionRequestOpen] = useState(false);
  const [deletionConfirmed, setDeletionConfirmed] = useState(false);
  const busy = saving || uploading;
  const profileMessagesRu: Record<string, string> = {
    "We couldn’t read the photo. Try a JPEG file.": "Не удалось прочитать фотографию. Выберите файл JPEG.",
    "Your profile photo has been updated.": "Фотография профиля обновлена.",
    "Profile photos are temporarily unavailable.": "Фотографии профиля временно недоступны.",
    "We couldn’t remove your photo. Please try again.": "Не удалось удалить фотографию. Повторите попытку.",
    "The photo was removed, but your profile could not be refreshed. Please reload the page.": "Фотография удалена, но профиль не удалось обновить. Перезагрузите страницу.",
    "Photo removed. Please contact support to confirm consent withdrawal.": "Фотография удалена. Свяжитесь с поддержкой, чтобы подтвердить отзыв согласия.",
    "Your uploaded photo has been removed.": "Загруженная фотография удалена.",
    "Please add the name you’d like the community to use.": "Укажите имя, которым к вам будут обращаться участники сообщества.",
    "We couldn’t save your profile. Please check the fields and try again.": "Не удалось сохранить профиль. Проверьте поля и повторите попытку.",
    "Profile complete. Opening the club…": "Профиль заполнен. Открываем клуб…",
    "Profile saved.": "Профиль сохранён.",
    "Photo access was denied. Log in again and retry; the club may need to check private photo permissions.": "В доступе к фотографии отказано. Войдите снова и повторите попытку. Возможно, клубу нужно проверить разрешения на личные фотографии.",
    "We couldn’t finish updating your photo. Check your connection and refresh to check the saved photo before retrying.": "Не удалось обновить фотографию. Проверьте подключение и перезагрузите страницу, чтобы убедиться, сохранилась ли фотография, прежде чем повторять попытку.",
    "That photo is larger than 20 MB. Please choose a smaller image.": "Размер фотографии превышает 20 МБ. Выберите файл меньшего размера.",
    "That photo is empty. Please choose another image.": "Файл фотографии пуст. Выберите другое изображение.",
    "We couldn’t recognize this image. Choose a genuine JPEG, PNG or WebP file, not a renamed HEIC photo.": "Не удалось распознать изображение. Выберите настоящий файл JPEG, PNG или WebP, а не файл HEIC с изменённым расширением.",
    "This browser couldn’t decode that photo. For HEIC/HEIF, export as JPEG using Most Compatible, then choose the JPEG file.": "Браузер не смог открыть эту фотографию. Для HEIC/HEIF экспортируйте её в JPEG с настройкой «Наиболее совместимый», затем выберите файл JPEG.",
    "This browser couldn’t prepare the photo. Please try a JPEG or PNG.": "Браузер не смог подготовить фотографию. Попробуйте файл JPEG или PNG.",
    "That image has no usable pixels.": "В этом изображении нет доступных пикселей.",
    "This browser couldn’t prepare the photo.": "Браузер не смог подготовить фотографию.",
    "This browser could not prepare a supported photo. Try exporting it as JPEG.": "Браузер не смог подготовить фотографию поддерживаемого формата. Попробуйте экспортировать её в JPEG.",
    "The prepared photo is still larger than 5 MB. Please choose another image.": "Размер подготовленной фотографии всё ещё превышает 5 МБ. Выберите другое изображение.",
  };
  const noticeText = notice && ru ? profileMessagesRu[notice.text] ?? notice.text : notice?.text;

  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  useEffect(() => () => {
    if (cropUrl) URL.revokeObjectURL(cropUrl);
  }, [cropUrl]);

  function replacePreview(url: string | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = url?.startsWith("blob:") ? url : null;
    setAvatarUrl(url);
  }

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setNoticeArea("photo"); setNotice(null);
    try { await validateAvatarSource(file); await loadAvatarImage(file); }
    catch (error) { setNotice({ kind:"error", text:error instanceof AvatarImageError ? error.message : "We couldn’t read the photo. Try a JPEG file." }); return; }
    if (cropUrl) URL.revokeObjectURL(cropUrl);
    setPhotoConsent(false);
    setCropFile(file);
    setCropUrl(URL.createObjectURL(file));
    setCropX(0);
    setCropY(0);
    setCropZoom(1);
  }

  // ======================================================
  // AVATAR UPLOAD
  // ======================================================
  async function saveCroppedPhoto() {
    if (!cropFile || !photoConsent) return;
    setNoticeArea("photo"); setUploading(true);
    setNotice(null);
    try {
      const blob = await prepareAvatarImage(cropFile, { x: cropX, y: cropY, zoom: cropZoom });
      replacePreview(URL.createObjectURL(blob));
      const client = getSupabaseBrowserClient();
      if (!client) throw new Error("Profile photos are temporarily unavailable.");
      // Legacy object name is enforced by existing database constraints and RLS.
      // Storage serves the JPEG using its explicit MIME type, not this suffix.
      const path = `${userId}/avatar.webp`;
      if (recordConsent) {
        const { error } = await client.rpc("record_photo_consent", { p_version: consentVersion, p_granted: true });
        if (error) throw error;
      }
      const { error: uploadError } = await client.storage.from(AVATAR_BUCKET).upload(path, blob, {
        cacheControl: "0",
        contentType: blob.type,
        upsert: true,
      });
      if (uploadError) throw uploadError;

      if (avatarPath !== path) {
        const profileResult = await client.from("profiles").update({ avatar_path: path }).eq("id", userId).select("id").maybeSingle();
        const profileError = profileResult.error || (!profileResult.data ? new Error("Profile record could not be updated") : null);
        if (profileError) {
          // Never delete a stable avatar object on an ambiguous profile-write failure.
          throw profileError;
        }
      }

      const { data, error: signedError } = await client.storage.from(AVATAR_BUCKET).createSignedUrl(path, 3600);
      if (signedError) throw signedError;
      replacePreview(`${data.signedUrl}&v=${Date.now()}`);
      setAvatarPath(path);
      setNotice({ kind: "success", text: "Your profile photo has been updated." });
    } catch (error) {
      replacePreview(avatarUrl);
      setNotice({
        kind: "error",
        text: error instanceof AvatarImageError ? error.message : (error && typeof error === "object" && ("statusCode" in error) && ["401","403"].includes(String(error.statusCode)) ? "Photo access was denied. Log in again and retry; the club may need to check private photo permissions." : "We couldn’t finish updating your photo. Check your connection and refresh to check the saved photo before retrying."),
      });

    } finally {
      setUploading(false);
      if (cropUrl) URL.revokeObjectURL(cropUrl);
      setCropFile(null);
      setCropUrl(null);
    }
  }

  function cancelCrop() {
    if (cropUrl) URL.revokeObjectURL(cropUrl);
    setCropFile(null);
    setCropUrl(null);
  }

  async function removePhoto() {
    if (!avatarPath) return;
    setNoticeArea("photo"); setUploading(true);
    setNotice(null);
    const client = getSupabaseBrowserClient();
    if (!client) {
      setUploading(false);
      setNotice({ kind: "error", text: "Profile photos are temporarily unavailable." });
      return;
    }

    // A ledger outage must never prevent removal of a private photo.
    let withdrawalFailed = false;
    if (recordConsent) {
      try {
        const result = await client.rpc("record_photo_consent", { p_version: consentVersion, p_granted: false });
        withdrawalFailed = Boolean(result.error);
      } catch { withdrawalFailed = true; }
    }
    const { error: deleteError } = await client.storage.from(AVATAR_BUCKET).remove([avatarPath]);
    if (deleteError) {
      setUploading(false);
      setNotice({ kind: "error", text: "We couldn’t remove your photo. Please try again." });
      return;
    }
    const { error: profileError } = await client.from("profiles").update({ avatar_path: null }).eq("id", userId);
    setUploading(false);
    if (profileError) {
      setNotice({ kind: "error", text: "The photo was removed, but your profile could not be refreshed. Please reload the page." });
      return;
    }
    setAvatarPath(null);
    replacePreview(initialProfile.avatar_url);
    setNotice(withdrawalFailed ? { kind: "error", text: "Photo removed. Please contact support to confirm consent withdrawal." } : { kind: "success", text: "Your uploaded photo has been removed." });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNoticeArea("profile"); setSaving(true);
    setNotice(null);
    const data = new FormData(event.currentTarget);
    const clean = (key: string) => String(data.get(key) ?? "").trim() || null;
    const telegram = clean("telegram_username")?.replace(/^@/, "") ?? null;
    if (onboarding && !clean("display_name")) {
      setSaving(false);
      setNotice({ kind: "error", text: "Please add the name you’d like the community to use." });
      return;
    }
    const client = getSupabaseBrowserClient();
    const result = client
      ? await client.from("profiles").update({ display_name: clean("display_name"), telegram_username: telegram, english_level: clean("english_level"), ...(onboarding ? { onboarding_completed: true } : {}) }).eq("id", userId).select("id").maybeSingle()
      : { error: new Error("Profile updates are temporarily unavailable."), data: null };
    const error = result.error || (!result.data ? new Error("Profile record was not saved") : null);
    setSaving(false);
    if (error) { setNotice({ kind: "error", text: "We couldn’t save your profile. Please check the fields and try again." }); if (debugProfile) console.debug("[gsc:profile] save failed", { result: "request-failed" }); return; }
    if (onboarding) {
      setNotice({ kind: "success", text: "Profile complete. Opening the club…" });
      window.setTimeout(() => window.location.replace("/"), 450);
      return;
    }
    setNotice({ kind: "success", text: "Profile saved." });
  }

  const initials = displayName.trim().charAt(0).toUpperCase() || "G";

  return <>
    <MemberPersonalDetails userId={userId} />
    <div className="avatar-editor" aria-busy={uploading}>
      <button className="avatar-picker" type="button" onClick={() => inputRef.current?.click()} disabled={busy} aria-label={avatarUrl ? (ru ? "Изменить фотографию профиля" : "Change profile photo") : (ru ? "Загрузить фотографию профиля" : "Upload profile photo")}>
        {avatarUrl
          ? <Image className="profile-avatar" src={avatarUrl} alt={ru ? "Ваша фотография профиля" : "Your profile photo"} width={112} height={112} unoptimized />
          : <span className="profile-avatar profile-placeholder" aria-hidden="true">{initials}</span>}
        <span className="avatar-camera" aria-hidden="true"><Camera size={18} /></span>
      </button>
      <div className="avatar-editor-copy">
        <strong>{ru ? "Фотография профиля" : "Profile photo"}</strong>
        <span>{ru ? "JPEG, PNG, WebP или HEIC · до 20 МБ. Фотографии подготавливаются в формате JPEG; для HEIC нужна поддержка браузера." : "JPEG, PNG, WebP or HEIC · up to 20 MB. Photos are prepared as JPEG; HEIC requires browser support."}</span>
        <div className="avatar-actions">
          <button className="button button-outline-dark button-compact" type="button" onClick={() => inputRef.current?.click()} disabled={busy}>
            <Camera size={16} />{uploading ? (ru ? "Загружаем…" : "Uploading…") : avatarPath || avatarUrl ? (ru ? "Изменить фото" : "Change photo") : (ru ? "Загрузить фото" : "Upload photo")}
          </button>
          {avatarPath && <button className="avatar-remove" type="button" onClick={removePhoto} disabled={busy}><Trash2 size={16} />{ru ? "Удалить фото" : "Remove photo"}</button>}
        </div>
      </div>
      <input ref={inputRef} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif" onChange={event=>void choosePhoto(event)} disabled={busy} aria-label={ru ? "Выбрать фотографию профиля" : "Choose a profile photo"} />
    </div>
    {noticeArea==="photo" && notice && <p className={`form-status ${notice.kind}`} role="status" aria-live="polite">{noticeText}</p>}
    {uploading && <p className="form-status" role="status">{ru ? "Подготавливаем и загружаем фото… Не закрывайте страницу." : "Preparing and uploading your photo… Keep this page open."}</p>}
    {cropFile && cropUrl && <div className="modal-backdrop" role="presentation"><section className="avatar-crop-dialog" role="dialog" aria-modal="true" aria-labelledby="avatar-crop-title" lang={ru ? "ru" : "en"}><span className="eyebrow">{ru ? "Фотография профиля" : "Profile photo"}</span><h2 id="avatar-crop-title">{ru ? "Кадрирование фото" : "Frame your photo"}</h2><p>{ru ? "Переместите и увеличьте изображение, затем проверьте квадратную область перед сохранением." : "Move, zoom, and preview the square image before it is saved."}</p><div className="avatar-crop-preview"><Image src={cropUrl} alt={ru ? "Предварительный просмотр обрезки фото" : "Photo crop preview"} width={280} height={280} unoptimized style={{ transform: `translate(${cropX * 12}%, ${cropY * 12}%) scale(${cropZoom})` }} /></div><label>{ru ? "Масштаб" : "Zoom"}<input type="range" min="1" max="2.5" step="0.05" value={cropZoom} onChange={(event) => setCropZoom(Number(event.target.value))} /></label><label>{ru ? "Положение по горизонтали" : "Horizontal position"}<input type="range" min="-1" max="1" step="0.05" value={cropX} onChange={(event) => setCropX(Number(event.target.value))} /></label><label>{ru ? "Положение по вертикали" : "Vertical position"}<input type="range" min="-1" max="1" step="0.05" value={cropY} onChange={(event) => setCropY(Number(event.target.value))} /></label><PhotoConsent checked={photoConsent} onChange={setPhotoConsent} /><div className="public-actions"><button className="button button-outline-dark" type="button" onClick={cancelCrop} disabled={uploading}>{ru ? "Отмена" : "Cancel"}</button><button className="button button-primary" type="button" onClick={saveCroppedPhoto} disabled={uploading || !photoConsent}>{uploading ? (ru ? "Сохраняем…" : "Saving…") : (ru ? "Сохранить фото" : "Save photo")}</button></div></section></div>}
    <form className="account-form" onSubmit={submit} aria-busy={saving}><DataNotice kind="profile" />
      <label>{ru ? "Отображаемое имя" : "Display name"}<input name="display_name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={80} autoComplete="name" required={onboarding} disabled={busy} /></label>
      <label>{ru ? "Имя пользователя в Telegram" : "Telegram username"}<input name="telegram_username" defaultValue={initialProfile.telegram_username ?? ""} pattern="@?[A-Za-z0-9_]{5,32}" placeholder="@username" disabled={busy} /></label>
      <label>{ru ? "Уровень английского" : "English level"}<select name="english_level" value={englishLevel} onChange={(event) => setEnglishLevel(event.target.value)} disabled={busy}><option value="">{ru ? "Выберите уровень" : "Choose your level"}</option><option value="beginner">{ru ? "Начальный" : "Beginner"}</option><option value="elementary">{ru ? "Элементарный" : "Elementary"}</option><option value="pre-intermediate">{ru ? "Ниже среднего" : "Pre-intermediate"}</option><option value="intermediate">{ru ? "Средний" : "Intermediate"}</option><option value="upper-intermediate">{ru ? "Выше среднего" : "Upper-intermediate"}</option><option value="advanced">{ru ? "Продвинутый" : "Advanced"}</option></select></label>
      <button className="button button-primary" disabled={busy}>{saving ? (ru ? "Сохраняем…" : "Saving…") : onboarding ? (ru ? "Заполнить профиль" : "Complete profile") : (ru ? "Сохранить профиль" : "Save profile")}</button>
      {noticeArea==="profile" && notice && <p className={`form-status ${notice.kind}`} role="status" aria-live="polite">{noticeText}</p>}
    </form>
    {!onboarding && <section className="account-deletion-request" aria-labelledby="deletion-request-title">
      <div>
        <p className="dashboard-kicker">{ru ? "Аккаунт и данные" : "Account and data"}</p>
        <h2 id="deletion-request-title">{ru ? "Запросить удаление аккаунта" : "Request account deletion"}</h2><a href="/privacy-requests/">{ru ? "Виды запросов и безопасная подготовка" : "Prepare a privacy request"}</a>
        <p>{ru ? <>Клуб проверит запрос перед удалением аккаунта или данных участника. После удаления записи, история посещений, награды и прогресс по вопросам могут стать недоступны. Отправьте запрос на адрес <SupportEmail />.</> : <>A deletion request is reviewed by the club before any account or member data is removed. Your bookings, attendance history, rewards, and question progress may no longer be available afterwards. Send your request to <SupportEmail />.</>}</p>
      </div>
      {!deletionRequestOpen ? <button className="button button-outline-dark button-compact" type="button" onClick={() => setDeletionRequestOpen(true)}>{ru ? "Запросить удаление" : "Request deletion"}</button> : <div className="deletion-confirmation">
        <label><input type="checkbox" checked={deletionConfirmed} onChange={(event) => setDeletionConfirmed(event.target.checked)} />{ru ? "Я понимаю, что это запрос на удаление и клуб проверит его перед выполнением." : "I understand that this is a deletion request and that the club will verify it before acting."}</label>
        <div className="account-actions">
          <a className="button button-outline-dark button-compact" href="/privacy-requests/" aria-disabled={!deletionConfirmed} onClick={(event) => { if (!deletionConfirmed) event.preventDefault(); }}>{ru ? "Подготовить личный запрос" : "Prepare a private deletion request"}</a>
          <button className="button button-compact" type="button" onClick={() => { setDeletionRequestOpen(false); setDeletionConfirmed(false); }}>{ru ? "Отмена" : "Cancel"}</button>
        </div>
      </div>}
    </section>}
  </>;
}
