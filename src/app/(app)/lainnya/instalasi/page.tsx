import { notFound } from "next/navigation";
import { Group, PageHeader, Row } from "@/components/common";
import { isDemoUser } from "@/lib/demo";
import { gcalConfigured } from "@/lib/gcal";
import { pushReady } from "@/lib/push";
import { requireUser } from "@/lib/supabase/server";

const tabel = [
  "companies", "applications", "contacts", "events", "schedules", "templates", "documents",
  "application_documents", "push_subscriptions", "user_settings", "google_calendar", "sources", "custom_stages",
];

export default async function InstalasiPage() {
  const { supabase, user } = await requireUser();
  if (isDemoUser(user)) notFound();

  const masalah = (await Promise.all(tabel.map(async (nama) => {
    const { error } = await supabase.from(nama).select("user_id", { head: true }).limit(1);
    return error ? nama : null;
  }))).filter(Boolean);

  const fitur: [string, boolean, string][] = [
    ["Isi otomatis Gemini", !!process.env.GEMINI_API_KEY, "ai"],
    ["Google Calendar", gcalConfigured(), "kalender"],
    ["Notifikasi perangkat", pushReady(), "notifikasi"],
    ["Pengingat harian", pushReady() && !!process.env.CRON_SECRET && !!process.env.SUPABASE_SERVICE_ROLE_KEY, "notifikasi"],
  ];
  return (
    <>
      <PageHeader title="Cek pemasangan" back={{ href: "/lainnya", label: "Kembali ke Lainnya" }} />
      <div className="space-y-5 px-4 pb-6 md:px-6">
        <Group header="Akses aplikasi" footer="Pemeriksaan ini hanya membaca akses tabel. Untuk menguji penyimpanan, tambah satu lamaran lalu muat ulang.">
          <Row label="Email yang diizinkan" value="Sesuai" />
          <Row label="Tabel dapat diakses" value={`${tabel.length - masalah.length} dari ${tabel.length}`} />
          {masalah.length > 0 && (
            <div className="space-y-2 p-4 text-sm">
              <p>Belum bisa diperiksa: {masalah.join(", ")}. Periksa koneksi, migrasi, dan izin tabel.</p>
              <a className="underline" href="https://lamarin.vixelcreative.codes/panduan/#izin" rel="noreferrer">Lihat panduan izin tabel</a>
            </div>
          )}
        </Group>
        <Group header="Pengaturan opsional" footer="Status hanya menunjukkan kelengkapan isian di server. Ketuk fitur untuk panduan dan cara mengujinya.">
          {fitur.map(([label, siap, bagian]) => (
            <Row key={label} label={label} external href={`https://lamarin.vixelcreative.codes/panduan/#${bagian}`} value={siap ? "Terisi" : "Belum lengkap"} />
          ))}
        </Group>
        <form className="text-center"><button className="text-sm font-semibold text-primary underline">Periksa ulang</button></form>
      </div>
    </>
  );
}
