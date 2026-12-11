import * as React from "react";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { fieldBase } from "./input";

/** Select bawaan browser dengan tampilan iOS (picker native di HP, nilai tetap ikut FormData). */
function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        data-slot="native-select"
        className={cn(fieldBase, "h-11 appearance-none pr-6 text-right [&>option]:bg-popover [&>option]:text-left", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronsUpDown className="pointer-events-none absolute right-0 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

export { NativeSelect };
