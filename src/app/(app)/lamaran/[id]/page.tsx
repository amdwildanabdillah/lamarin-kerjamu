import Link from "next/link";
import { CopyButton } from "@/components/copy-button";
import { getCustomStages } from "@/lib/options";
import { notFound } from "next/navigation";
import {
  ArrowRightLeft,
  CalendarClock,
  CalendarPlus,
  ChevronLeft,
  ExternalLink,
  FileText,
  Mail,
  MessageCircle,
  MessageSquareText,
  NotebookPen,
  Paperclip,
  Send,
  UserPlus,
  UserRound,
} from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { APP_SELECT } from "@/lib/data";
import type { Application, Contact, Doc, EventRow, Schedule, Template } from "@/lib/types";
import { DOC_JENIS, SCHEDULE_JENIS } from "@/lib/constants";
import { deadlineLabel, fmtDate, fmtDateTime, gajiLabel, hoursAgoIso, relativeDay, waLink } from "@/lib/format";
import { Group, PlatformPill, PriorityPill } from "@/components/common";
import { Button } from "@/components/ui/button";
import { DetailMenu } from "@/components/detail-menu";
import { cn } from "@/lib/utils";
import { Composer, ContactSheet, DeleteScheduleButton, NoteInput, Perjalanan, ScheduleSheet, StagePicker } from "./detail-client";

export default async function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const customStages = await getCustomStages(supabase);

  const [{ data: appRow }, { data: events }, { data: contacts }, { data: schedules }, { data: templates }, { data: documents }, { data: links }] =
    await Promise.all([
      supabase.from("applications").select(APP_SELECT).eq("id", id).maybeSingle(),
      supabase.from("events").select("*").eq("application_id", id).order("waktu", { ascending: false }),
      supabase.from("contacts").select("*").eq("application_id", id).order("created_at"),
      supabase.from("schedules").select("*").eq("application_id", id).order("mulai"),
      supabase.from("templates").select("*").eq("aktif", true).order("jenis"),
      supabase.from("documents").select("*").order("created_at", { ascending: false }),
      supabase.from("application_documents").select("document_id, dikirim_pada").eq("application_id", id),
    ]);
  if (!appRow) notFound();
  const app = appRow as Application;

  // Kontak lain di perusahaan yang sama ikut ditampilkan.
  let companyContacts: Contact[] = [];
  if (app.company_id) {
    const { data } = await supabase
      .from("contacts")
      .select("*")
      .eq("company_id", app.company_id)
      .or(`application_id.is.null,application_id.neq.${id}`);
    companyContacts = (data ?? []) as Contact[];
  }
  const allContacts = [...((contacts ?? []) as Contact[]), ...companyContacts];
  const attached = (links ?? []).map((l) => l.document_id as string);
  const attachedDocs = ((documents ?? []) as Doc[]).filter((d) => attached.includes(d.id));
  const cutoff = hoursAgoIso(3);
  const upcoming = ((schedules ?? []) as Schedule[]).filter((s) => s.mulai >= cutoff);
  const nextSchedule = upcoming[0]?.mulai ?? null;
  const gaji = gajiLabel(app);
  const deadline = deadlineLabel(app.batas_lowongan);
  const primaryContact = allContacts.find((c) => c.whatsapp) ?? null;
  const namaSaya = (user.user_metadata?.full_name as string | undefined) ?? "";
  const perusahaan = app.companies?.nama ?? null;

  const composerProps = {
    app: {
      id: app.id,
      posisi: app.posisi,
      perusahaan,
      platform: app.platform,
      tanggal_lamar: app.tanggal_lamar,
      tahap: app.tahap,
    },
    contacts: allContacts,
    templates: (templates ?? []) as Template[],
    documents: (documents ?? []) as Doc[],
    attachedDocIds: attached,
    nextSchedule,
    namaSaya,
  };

  return (
    <>
      {/* Bilah navigasi */}
      <header className="sticky top-0 z-30 bg-background/70 pt-safe backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between px-4 md:px-6">
          <Button asChild variant="secondary" size="icon" aria-label="Kembali ke daftar lamaran">
            <Link href="/lamaran" aria-label="Kembali ke daftar lamaran">
              <ChevronLeft className="size-6" />
            </Link>
          </Button>
          <DetailMenu id={id} url={app.url} />
        </div>
      </header>

      <div className="space-y-6 px-5 pb-10 md:px-6">
        {/* Ringkasan */}
        <section className="pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <PlatformPill platform={app.platform} />
            <PriorityPill prioritas={app.prioritas} />
          </div>
          <p className="mt-4 text-[15px] text-muted-foreground">{perusahaan ?? "Tanpa perusahaan"}</p>
          <h1 className="text-[22px] font-bold leading-tight md:text-[28px]">{app.posisi}</h1>
          {gaji ? (
            <p className="tabular mt-2 text-[28px] font-bold leading-none tracking-tight md:text-[32px]">{gaji}</p>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-muted-foreground">
            <StagePicker id={app.id} tahap={app.tahap} label={app.tahap_label} warna={app.tahap_warna} custom={customStages} />
            {app.lokasi ? <span>{app.lokasi}</span> : null}
            {deadline && app.tahap === "Belum dilamar" ? (
              <span className={cn(deadline.urgent && "font-semibold text-destructive")}>{deadline.text}</span>
            ) : null}
            {app.tanggal_lamar ? <span>Dilamar {fmtDate(app.tanggal_lamar)}</span> : null}
          </div>
        </section>

        {/* Tombol aksi */}
        <section className="grid grid-cols-4 gap-3">
          <Composer {...composerProps} className={cn(tileClass, "bg-primary text-primary-foreground [&>svg]:text-primary-foreground")}>
            <Send />
            {app.tahap === "Belum dilamar" ? "Lamar" : "Pesan"}
          </Composer>
          {primaryContact ? (
            <a href={waLink(primaryContact.whatsapp)} target="_blank" rel="noreferrer" className={tileClass}>
              <MessageCircle />
              WhatsApp
            </a>
          ) : (
            <ContactSheet applicationId={app.id} companyId={app.company_id} className={tileClass}>
              <UserPlus />
              Kontak
            </ContactSheet>
          )}
          <ScheduleSheet applicationId={app.id} className={tileClass}>
            <CalendarPlus />
            Jadwal
          </ScheduleSheet>
          {app.url ? (
            <a href={app.url} target="_blank" rel="noreferrer" className={tileClass}>
              <ExternalLink />
              Lowongan
            </a>
          ) : (
            <Link href={`/lamaran/${id}/ubah`} className={tileClass}>
              <ExternalLink />
              Link
            </Link>
          )}
        </section>

        {/* Perjalanan: tonggak bertanggal */}
        <section>
          <h2 className="px-1 pb-2 text-[15px] font-semibold">Perjalanan</h2>
          <Perjalanan app={app} />
        </section>

        {upcoming.length ? (
          <Group header="Jadwal">
            {upcoming.map((s) => (
              <div key={s.id} className="flex items-center gap-4 py-2 pl-5 pr-2">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                  <CalendarClock className="size-5" />
                </span>
                <div className="min-w-0 flex-1 py-1">
                  <p className="text-[15px] font-semibold">{fmtDateTime(s.mulai)}</p>
                  <p className="truncate text-[13px] text-muted-foreground">
                    {SCHEDULE_JENIS.find((j) => j.value === s.jenis)?.label}
                    {s.tempat_atau_link ? ` · ${s.tempat_atau_link}` : ""}
                  </p>
                  {s.catatan_persiapan ? <p className="mt-1 whitespace-pre-line text-[12px]">{s.catatan_persiapan}</p> : null}
                </div>
                <DeleteScheduleButton id={s.id} />
              </div>
            ))}
          </Group>
        ) : null}

        <Group header="Kontak HR">
          {allContacts.map((c) => (
            <div key={c.id} className="flex items-center gap-3 py-2 pl-5 pr-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-muted-foreground">
                <UserRound className="size-5" />
              </span>
              <ContactSheet
                applicationId={app.id}
                companyId={app.company_id}
                contact={c}
                className="min-w-0 flex-1 py-1 text-left"
              >
                <span className="block truncate text-[15px]">{c.nama}</span>
                <span className="block truncate text-[12px] text-muted-foreground">
                  {[c.peran, c.whatsapp, c.email].filter(Boolean).join(" · ")}
                </span>
              </ContactSheet>
              {c.whatsapp ? (
                <a href={waLink(c.whatsapp)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${c.nama}`} className={roundClass}>
                  <MessageCircle className="size-5" />
                </a>
              ) : null}
              {c.email ? (
                <a href={`mailto:${c.email}`} aria-label={`Email ${c.nama}`} className={roundClass}>
                  <Mail className="size-5" />
                </a>
              ) : null}
            </div>
          ))}
          <ContactSheet
            applicationId={app.id}
            companyId={app.company_id}
            className="flex min-h-[52px] w-full items-center gap-3 px-5 text-[15px] text-primary transition-colors active:bg-foreground/5"
          >
            <UserPlus className="size-5" /> Tambah kontak
          </ContactSheet>
        </Group>

        {attachedDocs.length ? (
          <Group header="Dokumen yang dikirim">
            {attachedDocs.map((d) => (
              <a
                key={d.id}
                href={d.drive_url}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[52px] items-center gap-3 px-5 py-2.5 transition-colors active:bg-foreground/5"
              >
                <Paperclip className="size-5 text-muted-foreground" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px]">{d.judul}</span>
                  <span className="block text-[12px] text-muted-foreground">
                    {DOC_JENIS.find((j) => j.value === d.jenis)?.label}
                    {d.versi ? ` · ${d.versi}` : ""}
                  </span>
                </span>
                <ExternalLink className="size-4 text-muted-foreground" />
              </a>
            ))}
          </Group>
        ) : null}

        {app.syarat || app.catatan ? (
          <Group header="Syarat dan catatan">
            {app.syarat ? <p className="whitespace-pre-line px-5 py-4 text-[13px] leading-relaxed">{app.syarat}</p> : null}
            {app.catatan ? <p className="whitespace-pre-line px-5 py-4 text-[13px] leading-relaxed text-muted-foreground">{app.catatan}</p> : null}
          </Group>
        ) : null}

        {/* Riwayat aktivitas */}
        <section>
          <h2 className="px-1 pb-3 text-[15px] font-semibold">Riwayat</h2>
          <NoteInput applicationId={app.id} />
          <ol className="mt-5 space-y-0">
            {((events ?? []) as EventRow[]).map((e, i, arr) => (
              <li key={e.id} className="relative flex gap-3.5 pb-6">
                {i < arr.length - 1 ? <span className="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-px bg-border" /> : null}
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-full [&>svg]:size-[18px]", EVENT_STYLE[e.jenis].color)}>
                  {EVENT_STYLE[e.jenis].icon}
                </span>
                <div className="min-w-0 flex-1 pt-1.5">
                  <p className="text-[15px] font-semibold">
                    {e.jenis === "ganti_tahap"
                      ? `${e.tahap_lama} → ${e.tahap_baru}`
                      : e.jenis === "dibuat"
                        ? `Ditambahkan sebagai ${e.tahap_baru}`
                        : EVENT_STYLE[e.jenis].label}
                  </p>
                  {e.isi && e.jenis === "pesan" ? (
                    <CopyButton text={e.isi} label="Salin pesan" className="float-right -mt-1 -mr-2" />
                  ) : null}
                  {e.isi ? (
                    <p className="mt-1 line-clamp-6 whitespace-pre-line text-[13px] leading-relaxed text-muted-foreground">{e.isi}</p>
                  ) : null}
                  <p className="mt-1 text-xs text-muted-foreground/70">
                    {relativeDay(e.waktu)}
                    {e.sumber !== "manual" ? ` · ${e.sumber === "impor" ? "dari sheet" : e.sumber}` : ""}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}

const tileClass =
  "flex min-h-[64px] w-full flex-col items-center justify-center gap-1 rounded-2xl bg-card text-[12px] font-medium text-foreground transition-all active:scale-[0.95] active:opacity-80 [&>svg]:size-5 [&>svg]:text-primary";
const roundClass =
  "grid size-10 place-items-center rounded-full bg-secondary text-primary transition-colors active:bg-accent";

const EVENT_STYLE: Record<EventRow["jenis"], { icon: React.ReactNode; color: string; label: string }> = {
  dibuat: { icon: <FileText />, color: "bg-zinc-500/20 text-zinc-700 dark:text-zinc-300", label: "Ditambahkan" },
  ganti_tahap: { icon: <ArrowRightLeft />, color: "bg-primary/20 text-primary", label: "Ganti tahap" },
  pesan: { icon: <MessageSquareText />, color: "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300", label: "Pesan" },
  dokumen: { icon: <Paperclip />, color: "bg-indigo-500/25 text-indigo-700 dark:text-indigo-300", label: "Dokumen dikirim" },
  jadwal: { icon: <CalendarClock />, color: "bg-amber-500/20 text-amber-700 dark:text-amber-300", label: "Jadwal" },
  catatan: { icon: <NotebookPen />, color: "bg-zinc-500/20 text-zinc-700 dark:text-zinc-300", label: "Catatan" },
};
