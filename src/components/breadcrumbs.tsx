import type { ReactNode } from "react";
import { StructuredData } from "@/components/structured-data";
import { absoluteUrl } from "@/lib/seo";
import { BreadcrumbNavigation } from "@/components/breadcrumb-navigation";

export function Breadcrumbs({ label, path, schemaLabel }: { label: ReactNode; path: string; schemaLabel?: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: schemaLabel ?? (typeof label === "string" ? label : path), item: absoluteUrl(path) },
    ],
  };

  return (
    <>
      <BreadcrumbNavigation label={label} path={path} />
      <StructuredData data={data} />
    </>
  );
}
