"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";

type View = "daftar" | "grid";

function saveView(name: string, v: View) {
  document.cookie = `tampil-${name}=${v}; path=/; max-age=31536000; samesite=lax`;
}

/** Pilihan tampilan daftar atau grid. Disimpan di cookie, jadi server langsung merender tampilan yang benar. */
export function ViewToggle({ name, value }: { name: string; value: View }) {
  const router = useRouter();
  const [, start] = useTransition();
  const [view, setView] = useOptimistic(value);

  const choose = (v: View) => {
    if (v === view) return;
    saveView(name, v);
    start(() => {
      setView(v);
      router.refresh();
    });
  };

  return (
    <div role="radiogroup" aria-label="Tampilan" className="glass flex rounded-full p-0.5">
      {(
        [
          ["daftar", List, "Tampilan daftar"],
          ["grid", LayoutGrid, "Tampilan grid"],
        ] as const
      ).map(([v, Icon, label]) => (
        <button
          key={v}
          role="radio"
          aria-checked={view === v}
          aria-label={label}
          onClick={() => choose(v)}
          className={cn(
            "grid size-9 place-items-center rounded-full transition-all duration-200 active:scale-90",
            view === v ? "bg-foreground/15 text-foreground" : "text-muted-foreground",
          )}
        >
          <Icon className="size-[18px]" />
        </button>
      ))}
    </div>
  );
}
