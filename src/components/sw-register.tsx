"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { RefreshCw, WifiOff } from "lucide-react";

const WARM = ["/", "/lamaran", "/statistik", "/lainnya", "/template", "/dokumen"];

/** Mendaftarkan service worker, menghangatkan cache halaman utama, membersihkannya saat keluar, dan memberi tahu saat offline. */
export function SwRegister() {
  const path = usePathname();
  const [offline, setOffline] = useState(false);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  // Pembaruan: versi baru terpasang diam-diam, lalu pengguna memutuskan kapan memuat ulang.
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    let reloading = false;
    const onChange = () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onChange);
    let reg: ServiceWorkerRegistration | undefined;
    const watch = (r: ServiceWorkerRegistration) => {
      if (r.waiting && navigator.serviceWorker.controller) setWaiting(r.waiting);
      r.addEventListener("updatefound", () => {
        const w = r.installing;
        w?.addEventListener("statechange", () => {
          if (w.state === "installed" && navigator.serviceWorker.controller) setWaiting(w);
        });
      });
    };
    navigator.serviceWorker.register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD}`, { scope: "/" }).then((r) => {
      reg = r;
      watch(r);
    }).catch(() => {});
    const check = () => { if (navigator.onLine) reg?.update().catch(() => {}); };
    const onVisible = () => { if (document.visibilityState === "visible") check(); };
    document.addEventListener("visibilitychange", onVisible);
    const timer = setInterval(check, 30 * 60 * 1000);
    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onChange);
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    navigator.serviceWorker.ready
      .then((reg) => {
        if (path === "/login") {
          // Sudah keluar: hapus salinan halaman di perangkat ini.
          reg.active?.postMessage("clear-pages");
          sessionStorage.removeItem("warm");
        } else if (navigator.onLine && !sessionStorage.getItem("warm")) {
          sessionStorage.setItem("warm", "1");
          reg.active?.postMessage({ type: "warm", urls: WARM });
        }
      })
      .catch(() => {});
  }, [path]);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (waiting)
    return (
      <div
        role="status"
        className="glass fixed left-1/2 top-[calc(env(safe-area-inset-top)+8px)] z-[70] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-full py-1.5 pl-4 pr-1.5 text-[13px] animate-in fade-in-0 slide-in-from-top-2"
      >
        <span className="flex-1 font-medium">Versi baru Lamarin tersedia</span>
        <button
          type="button"
          onClick={() => waiting.postMessage("skip-waiting")}
          className="flex h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground transition-transform active:scale-95"
        >
          <RefreshCw className="size-3.5" /> Perbarui
        </button>
      </div>
    );
  if (!offline) return null;
  return (
    <div
      role="status"
      className="glass pointer-events-none fixed left-1/2 top-[calc(env(safe-area-inset-top)+8px)] z-[70] flex -translate-x-1/2 items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-medium animate-in fade-in-0 slide-in-from-top-2"
    >
      <WifiOff className="size-3.5 text-warning" /> Offline: data tersimpan bisa dibaca, perubahan belum bisa disimpan
    </div>
  );
}
