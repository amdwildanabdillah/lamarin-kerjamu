"use client";

import { useState, useTransition } from "react";
import { ClipboardPaste, PencilLine, Sparkles, TriangleAlert } from "lucide-react";
import { parseJob } from "@/app/actions";
import { ApplicationForm, type FormValues } from "@/components/application-form";
import { Group } from "@/components/common";
import type { CustomStage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function AddFlow({ sources, customStages }: { sources?: string[]; customStages?: CustomStage[] }) {
  const [input, setInput] = useState("");
  const [values, setValues] = useState<FormValues | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [formKey, setFormKey] = useState(0);

  const run = () =>
    start(async () => {
      setError(null);
      const res = await parseJob(input);
      if (!res.ok) {
        setError(res.error);
        if (res.needText && res.url) setInput(`${res.url}\n\n`);
        return;
      }
      const j = res.job;
      setValues({
        posisi: j.posisi,
        perusahaan: j.perusahaan,
        jenis: j.jenis ?? "lamar",
        platform: j.platform,
        url: j.url,
        lokasi: j.lokasi,
        mode_kerja: j.mode_kerja,
        gaji_teks: j.gaji_teks,
        gaji_min: j.gaji_min,
        gaji_maks: j.gaji_maks,
        syarat: j.syarat,
        batas_lowongan: j.batas_lowongan,
        kontak_whatsapp: j.kontak_whatsapp,
        kontak_email: j.kontak_email,
        tahap: "Belum dilamar",
      });
      setFormKey((k) => k + 1);
    });

  const paste = async () => {
    try {
      const t = await navigator.clipboard.readText();
      if (t) setInput(t);
    } catch {
      /* izin clipboard ditolak: tempel manual */
    }
  };

  return (
    <div className="space-y-5 px-5 pb-10 md:px-6">
      <Group
        flush={false}
        footer="Link JobStreet atau Glints kadang diblokir dari server. Kalau begitu, salin teks lowongannya lalu tempel di sini. Nomor HP dan email dibuang sebelum teks dikirim ke Gemini."
      >
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={values ? 3 : 8}
          placeholder="Tempel link lowongan, teks lowongan, atau posting Threads di sini"
          className="px-0"
        />
      </Group>

      {error ? (
        <div className="flex gap-3 rounded-[20px] bg-warning/12 p-4 text-[13px] leading-relaxed">
          <TriangleAlert className="size-5 shrink-0 text-warning" />
          <p>{error}</p>
        </div>
      ) : null}

      <div className="grid grid-cols-[auto_1fr] gap-3">
        <Button type="button" variant="secondary" size="lg" onClick={paste} aria-label="Tempel dari clipboard">
          <ClipboardPaste />
        </Button>
        <Button type="button" size="lg" onClick={run} disabled={pending || !input.trim()}>
          <Sparkles />
          {pending ? "Mengurai…" : values ? "Urai ulang" : "Isi otomatis"}
        </Button>
      </div>

      {!values ? (
        <Button
          type="button"
          variant="ghost"
          className="mx-auto flex"
          onClick={() => setValues({ tahap: "Belum dilamar", jenis: "lamar" })}
        >
          <PencilLine /> Isi manual saja
        </Button>
      ) : (
        <>
          <p className="text-center text-[12px] text-muted-foreground">Cek hasilnya, ubah kalau perlu, lalu simpan.</p>
          <ApplicationForm key={formKey} sources={sources} customStages={customStages} values={values} submitLabel="Simpan lamaran" />
        </>
      )}
    </div>
  );
}
