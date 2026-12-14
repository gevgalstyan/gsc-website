import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata("Privacy Policy", "Privacy information for accounts, meetups and practice records at Galstyan’s Speaking Club.", "/privacy");
export default function Page() { return <LegalPage kind="privacy" />; }
