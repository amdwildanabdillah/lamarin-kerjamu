/** Template awal untuk pustaka pesan. Bisa diubah atau dihapus dari halaman Template. */
export const DEFAULT_TEMPLATES = [
  {
    judul: "Surat lamaran singkat",
    jenis: "surat_lamaran",
    saluran: "email",
    isi: `Yth. Tim Rekrutmen {perusahaan},

Saya {nama_saya}, ingin melamar posisi {posisi} yang saya temukan di {platform}. Saya terbiasa membangun aplikasi web dan mobile dari desain sampai rilis, dan saya rasa pengalaman itu cocok dengan kebutuhan tim Bapak/Ibu.

CV: {link_cv}
Portofolio: {link_portofolio}

Terima kasih atas waktunya. Saya senang sekali kalau bisa berdiskusi lebih lanjut.

Salam,
{nama_saya}`,
  },
  {
    judul: "Perkenalan lewat chat",
    jenis: "perkenalan",
    saluran: "whatsapp",
    isi: `Halo {nama_hr}, saya {nama_saya}. Saya tertarik dengan posisi {posisi} di {perusahaan} yang saya lihat di {platform}.

Saya lampirkan CV dan portofolio saya:
CV: {link_cv}
Portofolio: {link_portofolio}

Kalau masih dibuka, saya siap ikut proses seleksinya. Terima kasih.`,
  },
  {
    judul: "Konfirmasi undangan",
    jenis: "balas_undangan",
    saluran: "whatsapp",
    isi: `Halo {nama_hr}, terima kasih atas undangannya untuk posisi {posisi}. Saya konfirmasi bisa hadir pada {jadwal}. Kalau ada yang perlu saya siapkan, mohon dikabari ya. Terima kasih.`,
  },
  {
    judul: "Minta jadwal ulang",
    jenis: "jadwal_ulang",
    saluran: "whatsapp",
    isi: `Halo {nama_hr}, terima kasih atas undangannya untuk posisi {posisi}. Mohon maaf, pada {jadwal} saya ada keperluan yang tidak bisa ditinggal. Apakah memungkinkan dijadwalkan ulang? Saya fleksibel di hari kerja lain minggu ini. Terima kasih atas pengertiannya.`,
  },
  {
    judul: "Follow-up lamaran",
    jenis: "follow_up",
    saluran: "whatsapp",
    isi: `Halo {nama_hr}, saya {nama_saya} yang melamar posisi {posisi} di {perusahaan} pada {tanggal_lamar}. Saya ingin menanyakan apakah lamaran saya masih dalam proses. Saya masih sangat tertarik dengan posisi ini. Terima kasih.`,
  },
  {
    judul: "Terima kasih setelah interview",
    jenis: "terima_kasih",
    saluran: "whatsapp",
    isi: `Halo {nama_hr}, terima kasih atas waktu interview hari ini untuk posisi {posisi}. Obrolannya membuat saya makin tertarik bergabung dengan {perusahaan}. Saya tunggu kabar selanjutnya.`,
  },
  {
    judul: "Tanya status setelah interview",
    jenis: "tanya_status",
    saluran: "whatsapp",
    isi: `Halo {nama_hr}, saya {nama_saya}, kandidat posisi {posisi}. Saya ingin menanyakan kabar hasil interview kemarin. Terima kasih atas waktunya.`,
  },
  {
    judul: "Penawaran jasa freelance",
    jenis: "penawaran_freelance",
    saluran: "dm",
    isi: `Halo kak, saya {nama_saya}, developer web dan mobile di Surabaya. Saya lihat kakak butuh {posisi}. Saya bisa bantu dari desain sampai online, contoh kerjanya ada di sini: {link_portofolio}

Boleh tahu kebutuhan dan tenggatnya? Nanti saya kirim estimasi waktu dan biayanya.`,
  },
  {
    judul: "Mundur dengan sopan",
    jenis: "menolak",
    saluran: "whatsapp",
    isi: `Halo {nama_hr}, terima kasih banyak atas kesempatan dan prosesnya untuk posisi {posisi}. Setelah saya pertimbangkan, saya memutuskan untuk tidak melanjutkan karena sudah menerima tawaran lain. Semoga {perusahaan} segera menemukan kandidat yang tepat. Terima kasih.`,
  },
];
