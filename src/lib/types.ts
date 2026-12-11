import type { Stage, Jenis } from "./constants";

export type Company = {
  id: string;
  nama: string;
  domain_email: string | null;
  kota: string | null;
  catatan: string | null;
};

export type Application = {
  id: string;
  company_id: string | null;
  jenis: Jenis;
  posisi: string;
  platform: string | null;
  url: string | null;
  tahap: Stage;
  tahap_label?: string | null;
  tahap_warna?: number | null;
  prioritas: number | null;
  lokasi: string | null;
  mode_kerja: "onsite" | "remote" | "hybrid" | null;
  gaji_teks: string | null;
  gaji_min: number | null;
  gaji_maks: number | null;
  syarat: string | null;
  catatan: string | null;
  batas_lowongan: string | null;
  tanggal_lamar: string | null;
  tgl_info?: string | null;
  tgl_dihubungi?: string | null;
  tgl_interview?: string | null;
  tgl_penawaran?: string | null;
  tgl_mulai_kerja?: string | null;
  update_terakhir: string;
  created_at: string;
  companies?: { nama: string } | null;
};

export type Contact = {
  id: string;
  company_id: string | null;
  application_id: string | null;
  nama: string;
  peran: string | null;
  whatsapp: string | null;
  email: string | null;
};

export type EventRow = {
  id: string;
  application_id: string;
  jenis: "dibuat" | "ganti_tahap" | "pesan" | "dokumen" | "jadwal" | "catatan";
  tahap_lama: string | null;
  tahap_baru: string | null;
  isi: string | null;
  waktu: string;
  sumber: string;
};

export type Schedule = {
  id: string;
  application_id: string;
  jenis: "tes" | "interview_hr" | "interview_user" | "lainnya";
  mulai: string;
  tempat_atau_link: string | null;
  catatan_persiapan: string | null;
};

export type Template = {
  id: string;
  judul: string;
  jenis: string;
  saluran: "whatsapp" | "email" | "dm";
  isi: string;
  aktif: boolean;
};

export type Doc = {
  id: string;
  judul: string;
  jenis: "cv" | "portofolio" | "sertifikat" | "lainnya";
  versi: string | null;
  drive_url: string;
  drive_file_id: string | null;
  catatan: string | null;
};

/** Hasil urai lowongan (dari Gemini + ekstraksi lokal). */
export type ParsedJob = {
  posisi?: string;
  perusahaan?: string;
  platform?: string;
  jenis?: Jenis;
  lokasi?: string;
  mode_kerja?: "onsite" | "remote" | "hybrid";
  gaji_teks?: string;
  gaji_min?: number;
  gaji_maks?: number;
  syarat?: string;
  batas_lowongan?: string;
  url?: string;
  kontak_whatsapp?: string;
  kontak_email?: string;
};

export type Source = { id: string; nama: string };
export type CustomStage = { id: string; nama: string; basis: Stage; warna: number | null };
