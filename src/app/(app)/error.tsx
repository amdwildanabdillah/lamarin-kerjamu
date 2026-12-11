"use client";

import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  const demo = process.env.NEXT_PUBLIC_DEMO === "1";
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-[20px] font-bold">{demo ? "Ini mode demo" : "Ada yang tidak beres"}</h1>
      <p className="max-w-sm text-[14px] text-muted-foreground">
        {demo ? "Data demo hanya bisa dilihat, perubahan tidak disimpan. Pasang Lamarin sendiri untuk mencatat lamaranmu." : error.message || "Coba lagi sebentar."}
      </p>
      <Button onClick={reset}>Kembali</Button>
    </div>
  );
}
