import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { SwRegister } from "@/components/sw-register";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lamarin",
  description: "Tracker lamaran kerja pribadi",
  applicationName: "Lamarin",
  appleWebApp: { capable: true, title: "Lamarin", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  colorScheme: "dark light",
};

/** Jalan sebelum render pertama supaya tidak berkedip: pakai pilihan tema tersimpan, atau ikut sistem. */
const THEME_SCRIPT = `(function(){var c=document.documentElement.classList;try{var t=localStorage.getItem("tema")||"sistem";var d=t==="gelap"||(t==="sistem"&&matchMedia("(prefers-color-scheme: dark)").matches);c.add(d?"dark":"light")}catch(e){c.add("dark")}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh antialiased">
        {/* Penutup area status bar/notch: konten yang di-scroll tidak tembus ke bawahnya */}
        <div aria-hidden suppressHydrationWarning className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[env(safe-area-inset-top)] bg-background/75 backdrop-blur-xl" />
        {children}
        <Toaster position="top-center" offset={{ top: "calc(env(safe-area-inset-top) + 8px)" }} toastOptions={{ classNames: { toast: "!glass !rounded-full !border-0 !text-[13px] !text-foreground !bg-[var(--sheet)]" } }} />
        <SwRegister />
      </body>
    </html>
  );
}
