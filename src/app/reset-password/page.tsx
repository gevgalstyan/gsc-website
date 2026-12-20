import Image from "next/image";
import { PasswordResetForm } from "@/components/password-reset-form";
import styles from "@/components/email-auth.module.css";
import { LocalizedText } from "@/components/localized-text";
export const metadata = { robots: { index: false, follow: false } };
export default function ResetPasswordPage() {
  return <main className={styles.page}><section className={styles.panel}><Image className={styles.logo} src="/gsc-logo.jpg" alt="Galstyan’s Speaking Club" width={62} height={62} /><span className={styles.eyebrow}><LocalizedText en="GSC member space" ru="Личный кабинет GSC" /></span><h1><LocalizedText en="Choose a new password" ru="Задайте новый пароль" /></h1><p className={styles.intro}><LocalizedText en="A fresh start for your member account." ru="Новый пароль для вашего аккаунта участника." /></p><PasswordResetForm /></section></main>;
}
