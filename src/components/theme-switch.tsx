"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

type Tema = "sistem" | "gelap" | "terang";
const OPTIONS: { value: Tema; label: string; icon: typeof Sun }[] = [
  { value: "sistem", label: "Sistem", icon: Monitor },
  { value: "gelap", label: "Gelap", icon: Moon },
  { value: "terang", label: "Terang", icon: Sun },
];

function apply(t: Tema) {
  const dark = t === "gelap" || (t === "sistem" && matchMedia("(prefers-color-scheme: dark)").matches);
  const c = document.documentElement.classList;
  c.remove("dark", "light");
  c.add(dark ? "dark" : "light");
}

function subscribe(cb: () => void) {
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if ((localStorage.getItem("tema") ?? "sistem") === "sistem") apply("sistem");
    cb();
  };
  window.addEventListener("tema-change", cb);
  mq.addEventListener("change", onSystem);
  return () => {
    window.removeEventListener("tema-change", cb);
    mq.removeEventListener("change", onSystem);
  };
}

const read = (): Tema => (localStorage.getItem("tema") as Tema | null) ?? "sistem";

/** Pilihan tema: ikut sistem, selalu gelap, atau selalu terang. Disimpan di perangkat ini. */
export function ThemeSwitch() {
  const tema = useSyncExternalStore(subscribe, read, () => "sistem" as Tema);
  return (
    <div role="radiogroup" aria-label="Tema" className="grid grid-cols-3 gap-1 rounded-full bg-secondary p-1">
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          role="radio"
          aria-checked={tema === value}
          onClick={() => {
            localStorage.setItem("tema", value);
            apply(value);
            window.dispatchEvent(new Event("tema-change"));
          }}
          className={cn(
            "flex h-10 items-center justify-center gap-1.5 rounded-full text-[13px] font-medium transition-colors",
            tema === value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
          )}
        >
          <Icon className="size-4" />
          {label}
        </button>
      ))}
    </div>
  );
}
