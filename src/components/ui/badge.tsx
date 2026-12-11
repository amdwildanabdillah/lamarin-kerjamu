import * as React from "react";
import { cn } from "@/lib/utils";

/** Pill kecil: latar warna tipis, teks warna sama (gaya chip status iOS). */
function Badge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex h-[26px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 text-[12px] font-medium [&>svg]:size-3",
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
