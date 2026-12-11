"use client";

import { useFormStatus } from "react-dom";
import { saveApplication } from "@/app/actions";
import { JENIS, MODE_KERJA, PLATFORMS, PRIORITAS, STAGES } from "@/lib/constants";
import { Field, FormCard } from "./common";
import type { CustomStage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

export type FormValues = {
  id?: string;
  perusahaan?: string | null;
  posisi?: string | null;
  jenis?: string | null;
  platform?: string | null;
  url?: string | null;
  tahap?: string | null;
  tahap_label?: string | null;
  prioritas?: number | null;
  lokasi?: string | null;
  mode_kerja?: string | null;
  gaji_teks?: string | null;
  gaji_min?: number | null;
  gaji_maks?: number | null;
  syarat?: string | null;
  catatan?: string | null;
  batas_lowongan?: string | null;
  tanggal_lamar?: string | null;
  kontak_whatsapp?: string | null;
  kontak_email?: string | null;
};

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button size="lg" className="w-full" disabled={pending}>
      {pending ? "Menyimpan…" : label}
    </Button>
  );
}

export function ApplicationForm({ values, submitLabel = "Simpan", sources, customStages }: { values: FormValues; submitLabel?: string; sources?: string[]; customStages?: CustomStage[] }) {
  const v = values;
  const isNew = !v.id;
  return (
    <form action={saveApplication} className="animate-in fade-in-0 slide-in-from-bottom-2 space-y-6 duration-300">
      {v.id ? <input type="hidden" name="id" value={v.id} /> : null}

      <FormCard title="Lowongan">
        <Field label="Posisi">
          <Input name="posisi" required defaultValue={v.posisi ?? ""} placeholder="mis. Frontend Developer" />
        </Field>
        <Field label="Perusahaan atau klien">
          <Input name="perusahaan" defaultValue={v.perusahaan ?? ""} placeholder="mis. McEasy" />
        </Field>
        <Field label="Jenis">
          <NativeSelect name="jenis" defaultValue={v.jenis ?? "lamar"}>
            {JENIS.map((j) => (
              <option key={j.value} value={j.value}>
                {j.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Platform">
          <Input name="platform" list="daftar-platform" defaultValue={v.platform ?? ""} placeholder="Pilih atau ketik sendiri" autoComplete="off" />
          <datalist id="daftar-platform">
            {(sources ?? [...PLATFORMS]).map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </Field>
        <Field label="Link lowongan">
          <Input name="url" type="url" inputMode="url" defaultValue={v.url ?? ""} placeholder="https://" />
        </Field>
      </FormCard>

      <FormCard title="Status">
        <Field label="Tahap">
          <NativeSelect name="tahap" defaultValue={v.tahap_label ?? v.tahap ?? "Belum dilamar"}>
            {STAGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
            {(customStages ?? []).map((c) => (
              <option key={c.id}>{c.nama}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Prioritas">
          <NativeSelect name="prioritas" defaultValue={v.prioritas ?? ""}>
            <option value="">Tanpa prioritas</option>
            {PRIORITAS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Tutup lowongan">
          <Input name="batas_lowongan" type="date" defaultValue={v.batas_lowongan ?? ""} />
        </Field>
        <Field label="Tanggal lamar">
          <Input name="tanggal_lamar" type="date" defaultValue={v.tanggal_lamar ?? ""} />
        </Field>
      </FormCard>

      <FormCard title="Detail">
        <Field label="Lokasi">
          <Input name="lokasi" defaultValue={v.lokasi ?? ""} placeholder="mis. Surabaya, onsite" />
        </Field>
        <Field label="Mode kerja">
          <NativeSelect name="mode_kerja" defaultValue={v.mode_kerja ?? ""}>
            <option value="">Otomatis dari lokasi</option>
            {MODE_KERJA.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Gaji seperti tertulis">
          <Input name="gaji_teks" defaultValue={v.gaji_teks ?? ""} placeholder="mis. Rp 5.5 - 6.5 jt" />
        </Field>
        <Field label="Gaji min">
          <Input name="gaji_min" inputMode="numeric" defaultValue={v.gaji_min ?? ""} className="tabular" placeholder="5500000" />
        </Field>
        <Field label="Gaji maks">
          <Input name="gaji_maks" inputMode="numeric" defaultValue={v.gaji_maks ?? ""} className="tabular" placeholder="6500000" />
        </Field>
        <Field label="Syarat utama" block>
          <Textarea name="syarat" rows={3} defaultValue={v.syarat ?? ""} />
        </Field>
        <Field label="Catatan" block>
          <Textarea name="catatan" rows={3} defaultValue={v.catatan ?? ""} />
        </Field>
      </FormCard>

      {isNew ? (
        <FormCard title="Kontak HR" footer="Diambil dari teks yang kamu tempel, tidak ikut dikirim ke AI. Kosongkan kalau tidak perlu.">
          <Field label="WhatsApp">
            <Input name="kontak_whatsapp" type="tel" defaultValue={v.kontak_whatsapp ?? ""} placeholder="08…" />
          </Field>
          <Field label="Email">
            <Input name="kontak_email" type="email" defaultValue={v.kontak_email ?? ""} placeholder="hr@…" />
          </Field>
        </FormCard>
      ) : null}

      <div className="sticky bottom-0 z-20 -mx-5 bg-gradient-to-t from-background from-70% to-transparent px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6 md:-mx-6 md:px-6">
        <Submit label={submitLabel} />
      </div>
    </form>
  );
}
