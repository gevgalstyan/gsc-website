/** Root document shell, global fonts, viewport settings, and default site metadata. */

import type { Metadata, Viewport } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import { BrowserViewerProvider } from "@/hooks/use-browser-viewer";
import { PrivacyNotice } from "@/components/privacy-notice";
import { RoutePreferences } from "@/components/route-preferences";
import "./globals.css";
import "./business-flow.css";
import "./design-system.css";
import "./dashboard-experience.css";

const themeScript = `(()=>{let saved,language;try{saved=localStorage.getItem('gsc-theme');language=localStorage.getItem('gsc-language')}catch(e){}const theme=saved==='dark'||saved==='light'?saved:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;document.documentElement.lang=language==='ru'?'ru':'en'})()`;
const canonicalOriginScript = `(()=>{if(location.hostname==='www.galstyansspeakingclub.ru'){location.replace('https://galstyansspeakingclub.ru'+location.pathname+location.search+location.hash)}})()`;


// ======================================================
// SEO / METADATA — SITE DEFAULTS
// ======================================================
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "English Speaking Club in Sergiev Posad | Galstyan’s Speaking Club",
    template: `%s | ${SITE_NAME}`,
  },
  applicationName: SITE_NAME,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  icons: { icon: "/gsc-logo.jpg", apple: "/gsc-logo.jpg" },
  openGraph: {
    title: "English Speaking Club in Sergiev Posad | Galstyan’s Speaking Club",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "https://galstyansspeakingclub.ru/social-preview.jpg",
        width: 1200,
        height: 630,
        alt: "Galstyan’s Speaking Club — English speaking meetups in Sergiev Posad",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "English Speaking Club in Sergiev Posad | Galstyan’s Speaking Club",
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "https://galstyansspeakingclub.ru/social-preview.jpg",
        alt: "Galstyan’s Speaking Club — English speaking meetups in Sergiev Posad",
      },
    ],
  },
};

export const viewport: Viewport = { themeColor: "#07101c", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth"><head><script dangerouslySetInnerHTML={{ __html: canonicalOriginScript }} /><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head><body><BrowserViewerProvider><RoutePreferences /><PrivacyNotice compact />{children}</BrowserViewerProvider></body></html>;
}
