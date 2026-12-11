"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { copyText } from "@/lib/copy";
import { cn } from "@/lib/utils";

/** Salin teks ke clipboard. Aman dipakai di dalam baris yang berupa tautan. */
export function CopyButton({ text, label = "Salin", className }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (await copyText(text)) {
          setDone(true);
          toast.success("Tersalin");
          setTimeout(() => setDone(false), 1500);
        } else {
          toast.error("Tidak bisa menyalin");
        }
      }}
      className={cn("grid size-9 place-items-center rounded-full text-muted-foreground transition-all active:scale-90 active:bg-foreground/10 [&>svg]:size-4", className)}
    >
      {done ? <Check className="text-primary" /> : <Copy />}
    </button>
  );
}
