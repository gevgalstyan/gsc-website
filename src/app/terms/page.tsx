import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata("Terms of Service", "Club participation, account and booking terms, payments and cancellations.", "/terms");
export default function Page() { return <LegalPage kind="terms" />; }
