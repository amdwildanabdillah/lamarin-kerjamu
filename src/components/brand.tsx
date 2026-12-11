import { cn } from "@/lib/utils";

/** Logo Lamarin: huruf L dengan centang, sama dengan ikon aplikasi. Ukuran lewat className (mis. "size-20"). */
export function BrandMark({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/icons/icon.svg" alt="" draggable={false} className={cn("shrink-0 select-none shadow-lg shadow-[#30d158]/20 rounded-[22.6%]", className)} />
  );
}
