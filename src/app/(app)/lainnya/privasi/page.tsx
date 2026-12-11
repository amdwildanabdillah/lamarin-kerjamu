import { PageHeader } from "@/components/common";

export default function Page() {
  return (
    <>
      <PageHeader title="Kebijakan privasi" subtitle="Terakhir diperbarui 12 Desember 2026" back={{ href: "/lainnya", label: "Kembali ke Lainnya" }} />
      <div className="space-y-5 px-4 pb-6 md:px-6">
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Data apa yang disimpan</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Lamarin menyimpan data lamaranmu sendiri: posisi, perusahaan, tahap, tanggal, catatan, kontak HR, template, dan tautan dokumen. Semuanya tersimpan di proyek Supabase milikmu, dilindungi aturan akses per pengguna (RLS) sehingga hanya akun yang sah yang bisa membacanya.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Login</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Login Google hanya dipakai untuk mengetahui siapa kamu: nama, email, dan foto profil. Lamarin tidak membaca Gmail, Drive, atau data Google lain. Hanya email yang terdaftar yang boleh masuk.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Fitur AI</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Saat kamu menempel lowongan, teksnya dikirim ke Gemini (Google AI Studio) untuk diurai. Email dan nomor telepon dibuang dari teks itu sebelum dikirim. Kunci AI hanya ada di server.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Di perangkatmu</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Agar bisa dibuka offline, halaman yang pernah kamu buka disalin ke penyimpanan browser di perangkat ini. Salinan itu dihapus saat kamu keluar. Jika notifikasi diaktifkan, alamat langganan push perangkat disimpan agar pengingat bisa dikirim.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Yang tidak dilakukan</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Tidak ada iklan, pelacak, atau analitik pihak ketiga. Data tidak dijual atau dibagikan.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Menghapus data</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Kamu bisa mengekspor semua lamaran lewat Ekspor CSV di halaman Lainnya, dan menghapus lamaran, dokumen, atau template kapan saja. Untuk menghapus akun seluruhnya, hapus pengguna dari dashboard Supabase-mu.</p>
        </div>
      </section>
      </div>
    </>
  );
}
