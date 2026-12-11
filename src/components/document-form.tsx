"use client";

import { useTransition } from "react";
import { useFormStatus } from "react-dom";
import { ExternalLink } from "lucide-react";
import { deleteDocument, saveDocument } from "@/app/actions";
import { DOC_JENIS } from "@/lib/constants";
import type { Doc } from "@/lib/types";
import { Field, FormCard } from "./common";
import { Confirm } from "@/components/confirm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button size="lg" className="w-full" disabled={pending}>
      {pending ? "Menyimpan…" : "Simpan dokumen"}
    </Button>
  );
}

export function DocumentForm({ doc }: { doc?: Doc }) {
  const [pending, start] = useTransition();
  return (
    <form action={saveDocument} className="space-y-6 px-5 pb-10 md:px-6">
      {doc ? <input type="hidden" name="id" value={doc.id} /> : null}
      <FormCard footer="Pastikan izin berbagi file di Drive sudah 'Siapa saja yang memiliki link' kalau link-nya mau dikirim ke HR. Lamarin hanya menyimpan link-nya.">
        <Field label="Judul">
          <Input name="judul" required defaultValue={doc?.judul} placeholder="mis. CV ATS Frontend" />
        </Field>
        <Field label="Jenis">
          <NativeSelect name="jenis" defaultValue={doc?.jenis ?? "cv"}>
            {DOC_JENIS.map((j) => (
              <option key={j.value} value={j.value}>
                {j.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Versi">
          <Input name="versi" defaultValue={doc?.versi ?? ""} placeholder="mis. Des 2026" />
        </Field>
        <Field label="Link Google Drive">
          <Input name="drive_url" type="url" required defaultValue={doc?.drive_url} placeholder="https://drive.google.com/file/d/…" />
        </Field>
        <Field label="Catatan" block>
          <Textarea name="catatan" rows={2} defaultValue={doc?.catatan ?? ""} />
        </Field>
      </FormCard>
      <div className="sticky bottom-0 z-20 -mx-5 bg-gradient-to-t from-background from-70% to-transparent px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6 md:-mx-6 md:px-6">
        <Submit />
      </div>
      <div className="space-y-3">
        {doc ? (
          <>
            <Button asChild variant="secondary" size="lg" className="w-full">
              <a href={doc.drive_url} target="_blank" rel="noreferrer">
                <ExternalLink /> Buka di Drive
              </a>
            </Button>
            <Confirm
              title="Hapus dokumen dari daftar?"
              body="File di Drive tidak ikut terhapus."
              onConfirm={() => start(() => deleteDocument(doc.id))}
              trigger={
                <Button type="button" variant="destructive" size="lg" className="w-full" disabled={pending}>
                  Hapus dari daftar
                </Button>
              }
            />
          </>
        ) : null}
      </div>
    </form>
  );
}
