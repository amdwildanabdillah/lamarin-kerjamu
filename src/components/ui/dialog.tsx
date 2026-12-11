"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

/** Sheet iOS: dari bawah di HP dengan grabber, modal di tengah di layar lebar. Grup di dalamnya memakai warna kartu yang lebih terang. */
function DialogContent({
  className,
  children,
  title,
  action,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { title: string; action?: React.ReactNode }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ y: number; t: number } | null>(null);

  // Tahan lalu seret grabber atau judul ke bawah untuk menutup (hanya di HP, di mana sheet menempel ke bawah).
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!matchMedia("(max-width: 767px)").matches || (e.target as HTMLElement).closest("button")) return;
    drag.current = { y: e.clientY, t: performance.now() };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (sheetRef.current) sheetRef.current.style.transition = "none";
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !sheetRef.current) return;
    sheetRef.current.style.transform = `translateY(${Math.max(0, e.clientY - drag.current.y)}px)`;
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = sheetRef.current;
    drag.current = null;
    if (!d || !el) return;
    const dy = Math.max(0, e.clientY - d.y);
    const speed = dy / Math.max(1, performance.now() - d.t);
    el.style.transition = "transform 0.24s cubic-bezier(0.32, 0.72, 0, 1)";
    if (dy > 110 || (speed > 0.6 && dy > 30)) {
      el.dataset.dragged = "true"; // lewati animasi keluar bawaan supaya tidak melompat
      el.style.transform = "translateY(100%)";
      setTimeout(() => closeRef.current?.click(), 200);
    } else {
      el.style.transform = "";
    }
  };

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <DialogPrimitive.Content
        ref={sheetRef}
        aria-describedby={undefined}
        className={cn(
          "data-[dragged=true]:animate-none",
          "fixed inset-x-0 bottom-0 z-50 flex max-h-[94dvh] flex-col rounded-t-[28px] bg-[var(--sheet)] pb-safe shadow-2xl outline-none [--card:var(--sheet-card)] [--secondary:var(--sheet-secondary)]",
          "data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-full data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom-full",
          "md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:w-full md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[28px] md:data-[state=open]:slide-in-from-bottom-0 md:data-[state=open]:zoom-in-95 md:data-[state=open]:fade-in-0 md:data-[state=closed]:slide-out-to-bottom-0 md:data-[state=closed]:zoom-out-95 md:data-[state=closed]:fade-out-0",
          className,
        )}
        {...props}
      >
        <div
          className="touch-none md:touch-auto"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
        <div className="mx-auto mt-2 h-[5px] w-9 rounded-full bg-foreground/25 md:hidden" />
        <div className="grid min-h-[52px] grid-cols-[2.75rem_1fr_auto] items-center gap-2 px-4 pt-1">
          <DialogPrimitive.Close
            ref={closeRef}
            aria-label="Tutup"
            className="glass grid size-11 place-items-center rounded-full text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-5" />
          </DialogPrimitive.Close>
          <DialogPrimitive.Title className="truncate text-center text-[15px] font-semibold">{title}</DialogPrimitive.Title>
          <div className="flex min-w-11 justify-end">{action}</div>
        </div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-6 pt-2">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export { Dialog, DialogTrigger, DialogClose, DialogContent };
