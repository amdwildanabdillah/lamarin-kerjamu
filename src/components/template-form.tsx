"use client";

import { useRef, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { deleteTemplate, saveTemplate } from "@/app/actions";
import { SALURAN, TEMPLATE_JENIS, TEMPLATE_VARIABLES } from "@/lib/constants";
import type { Template } from "@/lib/types";
import { Field, FormCard, Group } from "./common";
import { Confirm } from "@/components/confirm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button size="lg" className="w-full" disabled={pending}>
      {pending ? "Menyimpan…" : "Simpan template"}
    </Button>
  );
}

export function TemplateForm({ template }: { template?: Template }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [aktif, setAktif] = useState(template?.aktif ?? true);
  const [pending, start] = useTransition();

  const insert = (v: string) => {
    const el = ref.current;
    if (!el) return;
    const token = `{${v}}`;
    const { selectionStart: a, selectionEnd: b, value } = el;
    el.value = value.slice(0, a) + token + value.slice(b);
    el.focus();
    el.setSelectionRange(a + token.length, a + token.length);
  };

  return (
    <form action={saveTemplate} className="space-y-6 px-5 pb-10 md:px-6">
      {template ? <input type="hidden" name="id" value={template.id} /> : null}
      <input type="hidden" name="aktif" value={aktif ? "on" : "off"} />
      <FormCard>
        <Field label="Judul">
          <Input name="judul" required defaultValue={template?.judul} placeholder="mis. Follow-up sopan" />
        </Field>
        <Field label="Jenis">
          <NativeSelect name="jenis" defaultValue={template?.jenis ?? "perkenalan"}>
            {TEMPLATE_JENIS.map((j) => (
              <option key={j.value} value={j.value}>
                {j.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Saluran">
          <NativeSelect name="saluran" defaultValue={template?.saluran ?? "whatsapp"}>
            {SALURAN.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <div className="full flex items-center justify-between rounded-2xl bg-secondary/60 px-4 py-3">
          <span className="text-base font-medium">Aktif</span>
          <Switch checked={aktif} onCheckedChange={setAktif} aria-label="Aktif" />
        </div>
      </FormCard>

      <Group header="Isi" footer="Ketuk variabel untuk menyisipkannya di posisi kursor." flush={false}>
        <Textarea ref={ref} name="isi" required rows={12} defaultValue={template?.isi} />
        <div className="mt-4 flex flex-wrap gap-2">
          {TEMPLATE_VARIABLES.map((v) => (
            <button
              type="button"
              key={v}
              onClick={() => insert(v)}
              className="rounded-full bg-secondary px-3.5 py-1.5 font-mono text-[12px] text-primary transition-transform active:scale-95"
            >
              {`{${v}}`}
            </button>
          ))}
        </div>
      </Group>

      <div className="sticky bottom-0 z-20 -mx-5 bg-gradient-to-t from-background from-70% to-transparent px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6 md:-mx-6 md:px-6">
        <Submit />
      </div>
      <div className="space-y-3">
        {template ? (
          <Confirm
            title="Hapus template ini?"
            body="Template yang dihapus tidak bisa dikembalikan."
            onConfirm={() => start(() => deleteTemplate(template.id))}
            trigger={
              <Button type="button" variant="destructive" size="lg" className="w-full" disabled={pending}>
                Hapus template
              </Button>
            }
          />
        ) : null}
      </div>
    </form>
  );
}
