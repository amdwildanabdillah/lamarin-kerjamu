"use client";

import { useActionState } from "react";
import { Field, Group } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { gantiSandi, simpanNama, type FormState } from "@/app/(app)/lainnya/actions";

function Note({ s }: { s: FormState }) {
  if (!s) return null;
  return <p role="status" className={s.ok ? "px-1 text-[13px] text-primary" : "px-1 text-[13px] text-destructive"}>{s.pesan}</p>;
}

export function NamaForm({ nama, panggilan }: { nama: string; panggilan: string }) {
  const [s, act, pending] = useActionState(simpanNama, null);
  return (
    <form action={act} className="space-y-3">
      <Group header="Nama" footer="Panggilan dipakai di sapaan Beranda dan di template pesan.">
        <Field label="Nama lengkap">
          <Input name="nama" defaultValue={nama} maxLength={80} placeholder="Namamu" autoComplete="name" />
        </Field>
        <Field label="Panggilan">
          <Input name="panggilan" defaultValue={panggilan} maxLength={40} placeholder="Mis. Budi" />
        </Field>
      </Group>
      <Note s={s} />
      <Button className="w-full" disabled={pending}>{pending ? "Menyimpan…" : "Simpan"}</Button>
    </form>
  );
}

export function SandiForm() {
  const [s, act, pending] = useActionState(gantiSandi, null);
  return (
    <form action={act} className="space-y-3">
      <Group header="Ganti sandi" footer="Dipakai untuk masuk dengan email. Login Google tetap bisa dipakai.">
        <Field label="Sandi baru">
          <Input name="sandi" type="password" autoComplete="new-password" minLength={8} placeholder="Min. 8 karakter" />
        </Field>
        <Field label="Ulangi">
          <Input name="ulang" type="password" autoComplete="new-password" minLength={8} />
        </Field>
      </Group>
      <Note s={s} />
      <Button variant="secondary" className="w-full" disabled={pending}>{pending ? "Menyimpan…" : "Ganti sandi"}</Button>
    </form>
  );
}
