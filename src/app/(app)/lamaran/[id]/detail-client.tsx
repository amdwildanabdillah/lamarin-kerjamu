"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Check, ChevronDown, Copy, Mail, MessageCircle, Send, Trash2 } from "lucide-react";
import {
  addNote,
  deleteContact,
  deleteSchedule,
  logMessage,
  saveContact,
  saveSchedule,
  setMilestone,
  setStage,
} from "@/app/actions";
import { Sheet } from "@/components/sheet";
import { copyText } from "@/lib/copy";
import { Field, Group, StagePill } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { DOC_JENIS, MILESTONES, SCHEDULE_JENIS, STAGES, STAGE_DOT, TEMPLATE_JENIS, type Stage } from "@/lib/constants";
import { fillTemplate, fmtDate, fmtDateTime, mailLink, waLink } from "@/lib/format";
import type { Application, Contact, Doc, Template } from "@/lib/types";

// ---------------------------------------------------------------------------
// Ganti tahap
// ---------------------------------------------------------------------------

export function StagePicker({ id, tahap, label, warna, custom = [] }: { id: string; tahap: Stage; label?: string | null; warna?: number | null; custom?: { id: string; nama: string; basis: Stage; warna: number | null }[] }) {
  const current = label ?? tahap;
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  return (
    <>
      <button onClick={() => setOpen(true)} className="transition-transform active:scale-95" aria-label="Ganti tahap">
        <StagePill tahap={tahap} label={pending ? "…" : label} warna={warna} className="h-9 pl-4 pr-3 text-[13px]">
          <ChevronDown className="size-4 opacity-70" />
        </StagePill>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Ganti tahap">
        <Group>
          {[...STAGES.map((s) => ({ nama: s as string, dot: s, warna: null as number | null })), ...custom.map((c) => ({ nama: c.nama, dot: c.basis, warna: c.warna }))].map(({ nama: s, dot, warna: w }) => (
            <button
              key={s}
              onClick={() => {
                setOpen(false);
                if (s !== current) start(async () => { await setStage(id, s); toast.success(`Tahap: ${s}`); });
              }}
              className="flex min-h-[52px] w-full items-center gap-3 px-5 text-left text-[15px] transition-colors active:bg-foreground/5"
            >
              <span className={cn("size-2.5 rounded-full", w == null && STAGE_DOT[dot])} style={w == null ? undefined : { background: `hsl(${w} 70% 55%)` }} />
              <span className="flex-1">{s}</span>
              {s === current ? <Check className="size-5 text-primary" /> : null}
            </button>
          ))}
        </Group>
      </Sheet>
    </>
  );
}

// ---------------------------------------------------------------------------
// Pesan dan surat
// ---------------------------------------------------------------------------

type ComposerProps = {
  app: {
    id: string;
    posisi: string;
    perusahaan: string | null;
    platform: string | null;
    tanggal_lamar: string | null;
    tahap: Stage;
  };
  contacts: Contact[];
  templates: Template[];
  documents: Doc[];
  attachedDocIds: string[];
  nextSchedule: string | null;
  namaSaya: string;
  children: React.ReactNode;
  className?: string;
};

export function Composer(props: ComposerProps) {
  const { app, contacts, templates, documents, attachedDocIds, nextSchedule, namaSaya } = props;
  const [open, setOpen] = useState(false);
  const [templateId, setTemplateId] = useState<string>("");
  const [docIds, setDocIds] = useState<string[]>(() => {
    if (attachedDocIds.length) return attachedDocIds;
    const latest = (jenis: string) => documents.find((d) => d.jenis === jenis)?.id;
    return [latest("cv"), latest("portofolio")].filter(Boolean) as string[];
  });
  const [contactId, setContactId] = useState<string>(contacts[0]?.id ?? "");
  const [text, setText] = useState("");
  const [markApplied, setMarkApplied] = useState(app.tahap === "Belum dilamar");
  const [done, setDone] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const contact = contacts.find((c) => c.id === contactId) ?? null;
  const template = templates.find((t) => t.id === templateId) ?? null;

  const vars = useMemo(() => {
    const doc = (jenis: string) => documents.find((d) => docIds.includes(d.id) && d.jenis === jenis)?.drive_url;
    return {
      perusahaan: app.perusahaan,
      posisi: app.posisi,
      nama_hr: contact && contact.nama !== "HR" ? contact.nama : "Bapak/Ibu",
      platform: app.platform,
      tanggal_lamar: fmtDate(app.tanggal_lamar),
      jadwal: nextSchedule ? fmtDateTime(nextSchedule) : null,
      link_cv: doc("cv"),
      link_portofolio: doc("portofolio"),
      nama_saya: namaSaya,
    };
  }, [app, contact, documents, docIds, nextSchedule, namaSaya]);

  const pickTemplate = (id: string) => {
    setTemplateId(id);
    const t = templates.find((x) => x.id === id);
    if (t) setText(fillTemplate(t.isi, vars));
  };
  const toggleDoc = (id: string) => {
    const next = docIds.includes(id) ? docIds.filter((d) => d !== id) : [...docIds, id];
    setDocIds(next);
    if (template) {
      // Isi ulang link CV/portofolio di teks dari template.
      const doc = (jenis: string) => documents.find((d) => next.includes(d.id) && d.jenis === jenis)?.drive_url;
      setText(fillTemplate(template.isi, { ...vars, link_cv: doc("cv"), link_portofolio: doc("portofolio") }));
    }
  };

  const record = (how: string) =>
    start(async () => {
      await logMessage({
        applicationId: app.id,
        text,
        templateJudul: template ? `${template.judul} · ${how}` : how,
        documentIds: docIds,
        markApplied,
      });
      setDone(how);
    });

  const leftover = text.match(/\{[a-z_]+\}/g);

  return (
    <>
      <button
        type="button"
        className={props.className}
        onClick={() => {
          setDone(null);
          setOpen(true);
        }}
      >
        {props.children}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Kirim pesan">
        {done ? (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <div className="grid size-20 animate-in zoom-in-50 place-items-center rounded-full bg-primary text-primary-foreground duration-300">
              <Check className="size-10" strokeWidth={3} />
            </div>
            <p className="mt-5 text-[17px] font-bold">Tercatat di timeline</p>
            <p className="mt-1.5 text-[13px] text-muted-foreground">
              {markApplied ? "Tahap jadi Sudah dilamar. " : ""}Kirim pesannya di {done} kalau belum.
            </p>
            <Button size="lg" className="mt-8 w-full" onClick={() => setOpen(false)}>
              Selesai
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <Group header="Template" flush={false}>
              {templates.length === 0 ? (
                <p className="text-[13px] text-muted-foreground">Belum ada template. Tambah di Lainnya › Template pesan.</p>
              ) : (
                <div className="no-scrollbar -m-1 flex gap-2 overflow-x-auto p-1">
                  {templates.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => pickTemplate(t.id)}
                      className={cn(
                        "shrink-0 rounded-2xl px-4 py-2.5 text-left transition-all active:scale-95",
                        t.id === templateId ? "bg-primary text-primary-foreground" : "bg-accent",
                      )}
                    >
                      <span className="block text-[13px] font-semibold">{t.judul}</span>
                      <span className={cn("block text-xs", t.id === templateId ? "text-primary-foreground/70" : "text-muted-foreground")}>
                        {TEMPLATE_JENIS.find((j) => j.value === t.jenis)?.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </Group>

            {documents.length ? (
              <Group header="CV dan portofolio yang dikirim">
                {documents.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => toggleDoc(d.id)}
                    className="flex min-h-[52px] w-full items-center gap-3 px-5 py-2.5 text-left transition-colors active:bg-foreground/5"
                  >
                    <span
                      className={cn(
                        "grid size-6 place-items-center rounded-full border-2 transition-colors",
                        docIds.includes(d.id) ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40",
                      )}
                    >
                      {docIds.includes(d.id) ? <Check className="size-3.5" strokeWidth={3.5} /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px]">{d.judul}</span>
                      <span className="block text-[12px] text-muted-foreground">
                        {DOC_JENIS.find((j) => j.value === d.jenis)?.label}
                        {d.versi ? ` · ${d.versi}` : ""}
                      </span>
                    </span>
                  </button>
                ))}
              </Group>
            ) : null}

            {contacts.length > 1 ? (
              <Group>
                <Field label="Kirim ke">
                  <NativeSelect value={contactId} onChange={(e) => setContactId(e.target.value)}>
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nama}
                        {c.peran ? ` (${c.peran})` : ""}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </Group>
            ) : null}

            <Group
              header="Pesan"
              flush={false}
              footer={
                leftover
                  ? `Masih ada variabel kosong: ${Array.from(new Set(leftover)).join(", ")}. Isi manual atau lengkapi datanya.`
                  : "Kamu yang menekan kirim di WhatsApp atau email. Lamarin tidak pernah mengirim sendiri."
              }
            >
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={9}
                placeholder="Pilih template atau tulis pesan"
              />
            </Group>

            <div className="flex min-h-[52px] items-center justify-between rounded-[20px] bg-card px-5">
              <span className="text-[15px]">Tandai sudah dilamar</span>
              <Switch checked={markApplied} onCheckedChange={setMarkApplied} aria-label="Tandai sudah dilamar" />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <ActionTile
                icon={<Copy />}
                label="Salin"
                disabled={!text || pending}
                onClick={async () => {
                  if (!(await copyText(text))) return toast.error("Tidak bisa menyalin");
                  toast.success("Pesan disalin");
                  record("Salin");
                }}
              />
              <ActionTile
                icon={<MessageCircle />}
                label="WhatsApp"
                disabled={!text || pending}
                onClick={() => {
                  window.open(waLink(contact?.whatsapp, text), "_blank", "noopener");
                  record("WhatsApp");
                }}
              />
              <ActionTile
                icon={<Mail />}
                label="Email"
                disabled={!text || pending}
                onClick={() => {
                  window.location.href = mailLink(contact?.email, `${app.posisi} - ${namaSaya}`, text);
                  record("Email");
                }}
              />
            </div>
          </div>
        )}
      </Sheet>
    </>
  );
}

function ActionTile({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl bg-primary text-[12px] font-semibold text-primary-foreground transition-all active:scale-95 disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-60 [&>svg]:size-5"
    >
      {icon}
      {label}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Kontak HR
// ---------------------------------------------------------------------------

export function ContactSheet({
  applicationId,
  companyId,
  contact,
  children,
  className,
}: {
  applicationId: string;
  companyId: string | null;
  contact?: Contact;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={contact ? "Ubah kontak" : "Kontak baru"}>
        <form
          action={(fd) =>
            start(async () => {
              await saveContact(fd);
              setOpen(false);
              toast.success("Kontak disimpan");
            })
          }
          className="space-y-4"
        >
          {contact ? <input type="hidden" name="id" value={contact.id} /> : null}
          <input type="hidden" name="application_id" value={applicationId} />
          {companyId ? <input type="hidden" name="company_id" value={companyId} /> : null}
          <Group>
          <Field label="Nama">
            <Input name="nama" required defaultValue={contact?.nama ?? ""} placeholder="Nama HR" />
          </Field>
          <Field label="Peran">
            <Input name="peran" defaultValue={contact?.peran ?? "HR"} />
          </Field>
          <Field label="WhatsApp">
            <Input name="whatsapp" type="tel" defaultValue={contact?.whatsapp ?? ""} placeholder="08…" />
          </Field>
          <Field label="Email">
            <Input name="email" type="email" defaultValue={contact?.email ?? ""} />
          </Field>
          </Group>
          <div className="space-y-3 pt-2">
            <Button size="lg" className="w-full" disabled={pending}>
              {pending ? "Menyimpan…" : "Simpan kontak"}
            </Button>
            {contact ? (
              <Button
                type="button"
                variant="destructive"
                size="lg"
                className="w-full"
                onClick={() =>
                  start(async () => {
                    await deleteContact(contact.id);
                    setOpen(false);
                  })
                }
              >
                Hapus kontak
              </Button>
            ) : null}
          </div>
        </form>
      </Sheet>
    </>
  );
}

// ---------------------------------------------------------------------------
// Jadwal
// ---------------------------------------------------------------------------

export function ScheduleSheet({
  applicationId,
  children,
  className,
}: {
  applicationId: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Jadwal baru">
        <form
          action={(fd) =>
            start(async () => {
              await saveSchedule(fd);
              setOpen(false);
              toast.success("Jadwal disimpan");
            })
          }
          className="space-y-4"
        >
          <input type="hidden" name="application_id" value={applicationId} />
          <Group>
            <Field label="Jenis">
              <NativeSelect name="jenis" defaultValue="interview_hr">
                {SCHEDULE_JENIS.map((j) => (
                  <option key={j.value} value={j.value}>
                    {j.label}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Tanggal">
              <Input name="tanggal" type="date" required />
            </Field>
            <Field label="Jam">
              <Input name="jam" type="time" defaultValue="09:00" />
            </Field>
            <Field label="Tempat / link">
              <Input name="tempat_atau_link" placeholder="Opsional" />
            </Field>
            <Field label="Catatan persiapan" block>
              <Textarea name="catatan_persiapan" rows={3} />
            </Field>
          </Group>
          <Button size="lg" className="mt-2 w-full" disabled={pending}>
            {pending ? "Menyimpan…" : "Simpan jadwal"}
          </Button>
        </form>
      </Sheet>
    </>
  );
}

export function DeleteScheduleButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Hapus jadwal"
      disabled={pending}
      onClick={() => start(() => deleteSchedule(id))}
      className="text-muted-foreground hover:text-destructive"
    >
      <Trash2 />
    </Button>
  );
}

// ---------------------------------------------------------------------------
// Catatan cepat di timeline
// ---------------------------------------------------------------------------

export function NoteInput({ applicationId }: { applicationId: string }) {
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const t = text;
        start(async () => {
          await addNote(applicationId, t);
          setText("");
          toast.success("Catatan ditambahkan");
        });
      }}
      className="flex items-center gap-2 rounded-full bg-card py-1.5 pl-5 pr-1.5"
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Tambah catatan…"
        className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/50"
      />
      <Button size="icon" disabled={!text.trim() || pending} aria-label="Simpan catatan">
        <Send />
      </Button>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Perjalanan: tonggak bertanggal, ketuk untuk mengisi atau mengubah
// ---------------------------------------------------------------------------

export function Perjalanan({ app }: { app: Application }) {
  const [editing, setEditing] = useState<(typeof MILESTONES)[number] | null>(null);
  const [pending, start] = useTransition();
  const val = (k: string) => (app as unknown as Record<string, string | null | undefined>)[k] ?? null;
  const dayMs = 86400000;
  // Tanggal tonggak terakhir yang terisi sebelum indeks i, untuk menghitung jeda antar tonggak.
  const prevDate = (i: number) => {
    for (let j = i - 1; j >= 0; j--) {
      const v = val(MILESTONES[j].key);
      if (v) return v;
    }
    return null;
  };

  const save = (date: string | null) => {
    if (!editing) return;
    start(async () => {
      await setMilestone(app.id, editing.key, date);
      setEditing(null);
      toast.success(date ? `${editing.label} dicatat` : "Tanggal dikosongkan");
    });
  };

  return (
    <>
      <ol className="surface rounded-[20px] p-4">
        {MILESTONES.map((m, i) => {
          const d = val(m.key);
          const before = prevDate(i);
          const gap = d && before ? Math.round((new Date(d).getTime() - new Date(before).getTime()) / dayMs) : null;
          const last = i === MILESTONES.length - 1;
          return (
            <li key={m.key} className="relative">
              {!last ? <span className={cn("absolute left-[11px] top-7 h-[calc(100%-1.5rem)] w-0.5 rounded-full", d ? "bg-primary/50" : "bg-border")} /> : null}
              <button
                type="button"
                onClick={() => setEditing(m)}
                className="group flex w-full items-center gap-3 rounded-xl py-2 text-left transition-colors active:bg-foreground/[0.06]"
              >
                <span
                  className={cn(
                    "relative z-10 grid size-6 shrink-0 place-items-center rounded-full transition-transform group-active:scale-90",
                    d ? "bg-primary text-primary-foreground" : "bg-secondary text-transparent ring-1 ring-inset ring-border",
                  )}
                >
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-[14px]", d ? "font-semibold" : "text-muted-foreground")}>{m.label}</span>
                  <span className="block text-[12px] text-muted-foreground">{d ? fmtDate(d) : "Ketuk untuk isi tanggal"}</span>
                </span>
                {gap !== null && gap > 0 ? <span className="tabular rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">+{gap} hari</span> : null}
              </button>
            </li>
          );
        })}
      </ol>

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing?.label ?? ""}>
        {editing ? (
          <form
            key={editing.key}
            action={(fd) => save(String(fd.get("tanggal") || "") || null)}
            className="space-y-4"
          >
            <p className="px-1 text-[13px] text-muted-foreground">{editing.hint}</p>
            <Group>
              <Field label="Tanggal">
                <Input name="tanggal" type="date" defaultValue={val(editing.key) ?? ""} required />
              </Field>
            </Group>
            <Button size="lg" className="w-full" disabled={pending}>
              {pending ? "Menyimpan…" : "Simpan"}
            </Button>
            {val(editing.key) ? (
              <Button type="button" variant="ghost" className="w-full text-destructive" disabled={pending} onClick={() => save(null)}>
                Kosongkan tanggal
              </Button>
            ) : null}
          </form>
        ) : null}
      </Sheet>
    </>
  );
}
