import { PageHeader } from "@/components/common";

export default function Page() {
  return (
    <>
      <PageHeader title="Syarat penggunaan" subtitle="Terakhir diperbarui 12 Desember 2026" back={{ href: "/lainnya", label: "Kembali ke Lainnya" }} />
      <div className="space-y-5 px-4 pb-6 md:px-6">
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Tentang layanan</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Lamarin adalah aplikasi pribadi untuk mencatat dan memantau lamaran kerja. Aplikasi ini disediakan apa adanya, tanpa jaminan bahwa selalu tersedia atau bebas galat.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Tanggung jawabmu</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Kamu bertanggung jawab atas isi yang kamu simpan dan atas keamanan akunmu, termasuk sandi. Pesan yang dikirim ke HR melalui WhatsApp atau email dikirim oleh kamu sendiri, bukan oleh Lamarin.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Hasil AI</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Hasil penguraian lowongan oleh AI bisa keliru. Periksa kembali gaji, lokasi, dan syarat sebelum melamar.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Pengingat</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Pengingat dan notifikasi bersifat membantu dan bisa terlambat atau tidak terkirim. Jangan jadikan satu-satunya pengingat untuk jadwal penting seperti interview.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Perubahan</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Syarat ini dapat diperbarui seiring berkembangnya aplikasi. Tanggal pembaruan tertera di bagian atas halaman.</p>
        </div>
      </section>
      </div>
    </>
  );
}
