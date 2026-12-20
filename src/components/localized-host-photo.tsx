"use client";
import Image from "next/image";
import { useDashboardLanguage } from "@/hooks/use-dashboard-language";

export function LocalizedHostPhoto({ src, width, height, fill = false, sizes, priority = false }: { src: string; width?: number; height?: number; fill?: boolean; sizes: string; priority?: boolean }) {
  const ru = useDashboardLanguage().language === "ru";
  return <Image src={src} alt={ru ? "Геворг Галстян, ведущий разговорного клуба" : "Gevorg Galstyan, host of the speaking club"} width={fill ? undefined : width} height={fill ? undefined : height} fill={fill} sizes={sizes} priority={priority} />;
}
