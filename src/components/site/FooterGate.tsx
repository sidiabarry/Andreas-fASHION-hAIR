"use client";

import type { ReactNode } from "react";

import { usePathname } from "@/i18n/navigation";

/** Auf der Kasse die schlanke Fußzeile (nur Rechtslinks), überall sonst die volle. Es wird immer nur eine gerendert. */
export function FooterGate({ full, lean }: { full: ReactNode; lean: ReactNode }) {
  return usePathname() === "/kasse" ? lean : full;
}
