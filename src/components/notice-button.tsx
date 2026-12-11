"use client";

import type { ReactNode } from "react";
import { toast } from "sonner";

/** Ubin yang tidak punya tujuan: ketukannya menjelaskan kenapa, supaya tidak dikira rusak. */
export function NoticeButton({ message, className, children }: { message: string; className?: string; children: ReactNode }) {
  return (
    <button type="button" onClick={() => toast(message, { id: "ubin-info" })} className={`${className ?? ""} w-full text-left`}>
      {children}
    </button>
  );
}
