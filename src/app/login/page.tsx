import { BrandMark } from "@/components/brand";
import { GoogleButton } from "./google-button";
import { LoginForm } from "./login-form";
import { DemoButton } from "./demo-button";
import { allowedEmail } from "@/lib/allowed-email";
import { isDemoDeploy } from "@/lib/demo";

const ERRORS: Record<string, string> = {
  email: "Email atau akun Google ini tidak diizinkan masuk.",
  daftar: "Akun Google ini belum terdaftar. Pilih akun Google yang sama dengan emailmu di Lamarin.",
  kosong: "Isi email dan sandi dulu.",
  login: "Email atau sandi salah.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const message = allowedEmail() === null
    ? 'Pemasangan Lamarin belum lengkap. Isi ALLOWED_EMAIL dengan tepat satu email. Lihat bagian "Kalau macet" di README.'
    : error && (ERRORS[error] ?? "Login gagal. Coba lagi.");
  return (
    <main className="flex min-h-dvh flex-col bg-[radial-gradient(70%_40%_at_50%_0%,rgb(48_209_88/0.14),transparent)] px-5 pb-safe pt-safe">
      {/* Merek di atas, formulir di bawah dalam jangkauan ibu jari */}
      <div className="flex flex-1 flex-col items-center justify-center pt-12 text-center">
        <BrandMark className="size-20" />
        <h1 className="mt-5 text-[28px] font-bold leading-none">Lamarin</h1>
        <p className="mt-2 text-[13px] text-muted-foreground">Semua lamaran kerjamu, satu tempat.</p>
      </div>

      <div className="mx-auto w-full max-w-sm space-y-3 pb-8 pt-6">
        {message ? (
          <p role="alert" className="rounded-2xl bg-destructive/15 px-4 py-3 text-center text-[13px] text-destructive">
            {message}
          </p>
        ) : null}
        {isDemoDeploy ? (
          <>
            <DemoButton />
            <p className="text-center text-[12px] text-muted-foreground">Data contoh fiktif. Kamu bisa melihat-lihat, tapi tidak bisa mengubah apa pun.</p>
            <div className="flex items-center gap-3 pt-2 text-[12px] text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              atau masuk ke akunmu
              <span className="h-px flex-1 bg-border" />
            </div>
          </>
        ) : null}
        <GoogleButton />
        <div className="flex items-center gap-3 text-[12px] text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          atau pakai email
          <span className="h-px flex-1 bg-border" />
        </div>
        <LoginForm />
        <p className="pt-2 text-center text-[12px] text-muted-foreground">Aplikasi pribadi. Hanya akun yang diizinkan yang bisa masuk.</p>
      </div>
    </main>
  );
}
