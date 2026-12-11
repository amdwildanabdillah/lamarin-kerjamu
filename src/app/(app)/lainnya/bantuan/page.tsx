import { PageHeader } from "@/components/common";

export default function Page() {
  return (
    <>
      <PageHeader title="Bantuan" subtitle="Cara cepat memakai Lamarin" back={{ href: "/lainnya", label: "Kembali ke Lainnya" }} />
      <div className="space-y-5 px-4 pb-6 md:px-6">
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Menambah lamaran</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Tekan tombol + hijau, tempel link atau teks lowongan, lalu periksa kolom yang terisi otomatis. Link dari JobStreet, Glints, dan Threads diurai sendiri.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Memantau perjalanan</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Buka satu lamaran, lalu lihat bagian Perjalanan. Ketuk tonggak (Dapat info, Melamar, Dihubungi, Interview, Penawaran, Mulai kerja) untuk mengisi tanggalnya. Mengganti tahap akan mengisi tonggak yang sesuai secara otomatis.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Mengirim lamaran dan pesan</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Di halaman lamaran, tekan Lamar atau Kontak. Pilih template dan dokumen, lalu salin atau buka WhatsApp dan email. Lamaran otomatis dicatat.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Memasang seperti aplikasi</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Di Chrome Android: menu ⋮ lalu Tambahkan ke layar utama. Di iPhone (Safari): Bagikan lalu Tambah ke Layar Utama. Setelah terpasang, app terbuka layar penuh dan halaman yang pernah dibuka bisa dibaca saat offline.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Notifikasi</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Nyalakan di Lainnya, bagian Notifikasi, lalu pilih pengingat yang kamu mau. Di iPhone, notifikasi hanya bekerja setelah app dipasang ke Layar Utama.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Tips gestur</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Tahan lalu geser di bilah bawah untuk pindah tab. Seret sheet ke bawah untuk menutupnya.</p>
        </div>
      </section>
      </div>
    </>
  );
}
