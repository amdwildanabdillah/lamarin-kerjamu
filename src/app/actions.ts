"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { scheduleAutoSync } from "@/lib/gcal-sync";
import { requireUser } from "@/lib/supabase/server";
import { fetchJobPage, parseJobText, platformFromUrl } from "@/lib/parse-job";
import { MILESTONES, STAGES, STAGE_MILESTONE, type MilestoneKey, type Stage } from "@/lib/constants";
import { parseGaji, modeFromLokasi } from "@/lib/format";
import { DEFAULT_TEMPLATES } from "@/lib/default-templates";
import type { ParsedJob } from "@/lib/types";

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t === "" ? null : t;
};
const num = (fd: FormData, k: string) => {
  const v = str(fd, k);
  if (!v) return null;
  const n = Number(v.replace(/[^\d]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
};

function refreshAll() {
  revalidatePath("/", "layout");
  scheduleAutoSync();
}

// ---------------------------------------------------------------------------
// Urai lowongan
// ---------------------------------------------------------------------------

export type ParseResult =
  | { ok: true; job: ParsedJob; source: "link" | "teks" }
  | { ok: false; error: string; needText?: boolean; url?: string };

export async function parseJob(input: string): Promise<ParseResult> {
  await requireUser();
  const text = input.trim();
  if (!text) return { ok: false, error: "Tempel link atau teks lowongan dulu." };

  const urlMatch = text.match(/https?:\/\/[^\s<>"')]+/);
  const onlyUrl = urlMatch && text.replace(urlMatch[0], "").trim().length < 20;
  const url = urlMatch?.[0];

  try {
    if (onlyUrl && url) {
      const page = await fetchJobPage(url);
      if (!page) {
        return {
          ok: false,
          needText: true,
          url,
          error: "Halaman lowongan tidak bisa dibaca dari server (biasanya diblokir situsnya). Tempel teks lowongannya di bawah link.",
        };
      }
      return { ok: true, job: await parseJobText(page, url), source: "link" };
    }
    return { ok: true, job: await parseJobText(text, url), source: "teks" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal mengurai lowongan." };
  }
}

// ---------------------------------------------------------------------------
// Lamaran
// ---------------------------------------------------------------------------

async function companyIdFor(
  supabase: Awaited<ReturnType<typeof requireUser>>["supabase"],
  nama: string | null,
) {
  if (!nama) return null;
  const { data: existing } = await supabase.from("companies").select("id").ilike("nama", nama).maybeSingle();
  if (existing) return existing.id as string;
  const { data, error } = await supabase.from("companies").insert({ nama }).select("id").single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

/** Nama bawaan dipakai apa adanya; nama kustom dipetakan ke tahap induknya dan namanya disimpan sebagai label. */
async function resolveStage(supabase: Db, nama: string): Promise<{ tahap: Stage; label: string | null; warna: number | null }> {
  if (STAGES.includes(nama as Stage)) return { tahap: nama as Stage, label: null, warna: null };
  const { data } = await supabase.from("custom_stages").select("basis, warna").eq("nama", nama).maybeSingle();
  if (!data) throw new Error("Tahap tidak dikenal");
  return { tahap: data.basis as Stage, label: nama, warna: data.warna as number | null };
}

export async function saveApplication(formData: FormData) {
  const { supabase } = await requireUser();
  const id = str(formData, "id");
  const { tahap, label: tahapLabel, warna: tahapWarna } = await resolveStage(supabase, str(formData, "tahap") ?? "Belum dilamar");

  const gajiTeks = str(formData, "gaji_teks");
  let gajiMin = num(formData, "gaji_min");
  let gajiMaks = num(formData, "gaji_maks");
  if (gajiTeks && !gajiMin && !gajiMaks) {
    const g = parseGaji(gajiTeks);
    gajiMin = g.min;
    gajiMaks = g.maks;
  }
  const lokasi = str(formData, "lokasi");
  const url = str(formData, "url");

  const row = {
    company_id: await companyIdFor(supabase, str(formData, "perusahaan")),
    jenis: str(formData, "jenis") ?? "lamar",
    posisi: str(formData, "posisi") ?? "Tanpa judul",
    platform: str(formData, "platform") ?? (url ? platformFromUrl(url) ?? null : null),
    url,
    tahap,
    tahap_label: tahapLabel,
    tahap_warna: tahapWarna,
    prioritas: num(formData, "prioritas"),
    lokasi,
    mode_kerja: str(formData, "mode_kerja") ?? modeFromLokasi(lokasi),
    gaji_teks: gajiTeks,
    gaji_min: gajiMin,
    gaji_maks: gajiMaks,
    syarat: str(formData, "syarat"),
    catatan: str(formData, "catatan"),
    batas_lowongan: str(formData, "batas_lowongan"),
    tanggal_lamar: str(formData, "tanggal_lamar"),
  };

  let appId = id;
  if (id) {
    const { error } = await supabase.from("applications").update(row).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase.from("applications").insert(row).select("id").single();
    if (error) throw new Error(error.message);
    appId = data.id;

    // Kontak dari teks yang ditempel (diambil lokal, tidak pernah dikirim ke AI).
    const wa = str(formData, "kontak_whatsapp");
    const email = str(formData, "kontak_email");
    if (wa || email) {
      await supabase.from("contacts").insert({
        application_id: appId,
        company_id: row.company_id,
        nama: str(formData, "kontak_nama") ?? "HR",
        peran: "HR",
        whatsapp: wa,
        email,
      });
    }
  }
  refreshAll();
  redirect(`/lamaran/${appId}`);
}

const todayWib = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

type Db = Awaited<ReturnType<typeof requireUser>>["supabase"];

/** Isi tonggak untuk tahap ini dengan tanggal hari ini, kalau masih kosong. */
async function fillMilestone(supabase: Db, id: string, tahap: Stage) {
  const key = STAGE_MILESTONE[tahap];
  if (!key) return;
  const { data } = await supabase.from("applications").select(key).eq("id", id).maybeSingle();
  if (data && !(data as unknown as Record<string, unknown>)[key]) await supabase.from("applications").update({ [key]: todayWib() }).eq("id", id);
}

export async function setStage(id: string, nama: string) {
  const { supabase } = await requireUser();
  const { tahap, label, warna } = await resolveStage(supabase, nama);
  const { error } = await supabase.from("applications").update({ tahap, tahap_label: label, tahap_warna: warna }).eq("id", id);
  if (error) throw new Error(error.message);
  await fillMilestone(supabase, id, tahap);
  refreshAll();
}

/** Atur atau hapus tanggal satu tonggak (date: "YYYY-MM-DD" atau null). */
export async function setMilestone(id: string, key: MilestoneKey, date: string | null) {
  const { supabase } = await requireUser();
  if (!MILESTONES.some((m) => m.key === key)) throw new Error("Tonggak tidak dikenal");
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Tanggal tidak valid");
  const { error } = await supabase.from("applications").update({ [key]: date }).eq("id", id);
  if (error) throw new Error(error.message);
  refreshAll();
}

export async function deleteApplication(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshAll();
  redirect("/lamaran");
}

/** Hapus tanpa pindah halaman, untuk menu cepat di kartu. */
export async function removeApplication(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshAll();
}

export async function addNote(applicationId: string, isi: string) {
  const { supabase } = await requireUser();
  const text = isi.trim();
  if (!text) return;
  const { error } = await supabase
    .from("events")
    .insert({ application_id: applicationId, jenis: "catatan", isi: text });
  if (error) throw new Error(error.message);
  refreshAll();
}

export async function deleteEvent(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("events").delete().eq("id", id).neq("jenis", "ganti_tahap");
  refreshAll();
}

/**
 * Catat pesan yang kamu kirim (setelah Salin/Buka WhatsApp), dokumen yang ikut,
 * dan kalau diminta, naikkan tahap ke "Sudah dilamar".
 */
export async function logMessage(input: {
  applicationId: string;
  text: string;
  templateJudul?: string;
  documentIds: string[];
  markApplied: boolean;
}) {
  const { supabase } = await requireUser();
  const { applicationId, text, documentIds, markApplied } = input;

  if (text.trim()) {
    await supabase.from("events").insert({
      application_id: applicationId,
      jenis: "pesan",
      isi: input.templateJudul ? `${input.templateJudul}\n\n${text.trim()}` : text.trim(),
    });
  }
  if (documentIds.length) {
    await supabase
      .from("application_documents")
      .upsert(documentIds.map((document_id) => ({ application_id: applicationId, document_id })));
    const { data: docs } = await supabase.from("documents").select("judul, versi").in("id", documentIds);
    await supabase.from("events").insert({
      application_id: applicationId,
      jenis: "dokumen",
      isi: (docs ?? []).map((d) => (d.versi ? `${d.judul} (${d.versi})` : d.judul)).join(", "),
    });
  }
  if (markApplied) {
    await supabase.from("applications").update({ tahap: "Sudah dilamar" }).eq("id", applicationId);
    await fillMilestone(supabase, applicationId, "Sudah dilamar");
  }
  refreshAll();
}

export async function detachDocument(applicationId: string, documentId: string) {
  const { supabase } = await requireUser();
  await supabase
    .from("application_documents")
    .delete()
    .eq("application_id", applicationId)
    .eq("document_id", documentId);
  refreshAll();
}

// ---------------------------------------------------------------------------
// Kontak HR
// ---------------------------------------------------------------------------

export async function saveContact(formData: FormData) {
  const { supabase } = await requireUser();
  const id = str(formData, "id");
  const row = {
    application_id: str(formData, "application_id"),
    company_id: str(formData, "company_id"),
    nama: str(formData, "nama") ?? "HR",
    peran: str(formData, "peran"),
    whatsapp: str(formData, "whatsapp"),
    email: str(formData, "email"),
  };
  const q = id
    ? supabase.from("contacts").update(row).eq("id", id)
    : supabase.from("contacts").insert(row);
  const { error } = await q;
  if (error) throw new Error(error.message);
  refreshAll();
}

export async function deleteContact(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("contacts").delete().eq("id", id);
  refreshAll();
}

// ---------------------------------------------------------------------------
// Jadwal
// ---------------------------------------------------------------------------

export async function saveSchedule(formData: FormData) {
  const { supabase } = await requireUser();
  const applicationId = str(formData, "application_id");
  const tanggal = str(formData, "tanggal");
  const jam = str(formData, "jam") ?? "09:00";
  if (!applicationId || !tanggal) throw new Error("Tanggal wajib diisi");
  const mulai = new Date(`${tanggal}T${jam}:00+07:00`).toISOString();
  const jenis = str(formData, "jenis") ?? "interview_hr";
  const tempat = str(formData, "tempat_atau_link");
  const { error } = await supabase.from("schedules").insert({
    application_id: applicationId,
    jenis,
    mulai,
    tempat_atau_link: tempat,
    catatan_persiapan: str(formData, "catatan_persiapan"),
  });
  if (error) throw new Error(error.message);
  await supabase.from("events").insert({
    application_id: applicationId,
    jenis: "jadwal",
    isi: `${jenis.replace("_", " ")} · ${tanggal} ${jam}${tempat ? ` · ${tempat}` : ""}`,
  });
  refreshAll();
}

export async function deleteSchedule(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("schedules").delete().eq("id", id);
  refreshAll();
}

// ---------------------------------------------------------------------------
// Template pesan
// ---------------------------------------------------------------------------

export async function saveTemplate(formData: FormData) {
  const { supabase } = await requireUser();
  const id = str(formData, "id");
  const row = {
    judul: str(formData, "judul") ?? "Template",
    jenis: str(formData, "jenis") ?? "perkenalan",
    saluran: str(formData, "saluran") ?? "whatsapp",
    isi: str(formData, "isi") ?? "",
    aktif: formData.get("aktif") !== "off",
  };
  const { error } = id
    ? await supabase.from("templates").update(row).eq("id", id)
    : await supabase.from("templates").insert(row);
  if (error) throw new Error(error.message);
  refreshAll();
  redirect("/template");
}

export async function deleteTemplate(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("templates").delete().eq("id", id);
  refreshAll();
  redirect("/template");
}

export async function seedTemplates() {
  const { supabase } = await requireUser();
  const { count } = await supabase.from("templates").select("id", { count: "exact", head: true });
  if (!count) await supabase.from("templates").insert(DEFAULT_TEMPLATES);
  refreshAll();
}

// ---------------------------------------------------------------------------
// Dokumen (CV & portofolio di Google Drive)
// ---------------------------------------------------------------------------

function driveFileId(url: string | null) {
  if (!url) return null;
  return url.match(/\/d\/([\w-]{20,})/)?.[1] ?? url.match(/[?&]id=([\w-]{20,})/)?.[1] ?? null;
}

export async function saveDocument(formData: FormData) {
  const { supabase } = await requireUser();
  const id = str(formData, "id");
  const driveUrl = str(formData, "drive_url");
  if (!driveUrl) throw new Error("Link Drive wajib diisi");
  const row = {
    judul: str(formData, "judul") ?? "Dokumen",
    jenis: str(formData, "jenis") ?? "cv",
    versi: str(formData, "versi"),
    drive_url: driveUrl,
    drive_file_id: driveFileId(driveUrl),
    catatan: str(formData, "catatan"),
  };
  const { error } = id
    ? await supabase.from("documents").update(row).eq("id", id)
    : await supabase.from("documents").insert(row);
  if (error) throw new Error(error.message);
  refreshAll();
  redirect("/dokumen");
}

export async function deleteDocument(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("documents").delete().eq("id", id);
  refreshAll();
  redirect("/dokumen");
}

// ---------------------------------------------------------------------------
// Akun
// ---------------------------------------------------------------------------

export async function signOut() {
  const { supabase } = await requireUser();
  await supabase.auth.signOut();
  redirect("/login");
}
