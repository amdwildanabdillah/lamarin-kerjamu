import * as React from "react";
import { cn } from "@/lib/utils";

/** Dasar field: polos, tanpa kotak. Pembungkusnya (Field/baris form) yang memberi bentuk. */
const fieldBase =
  "w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground/50 disabled:opacity-50";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn(fieldBase, "h-11", className)} {...props} />;
}

export { Input, fieldBase };
