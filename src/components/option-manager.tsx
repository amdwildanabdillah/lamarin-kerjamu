"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Confirm } from "@/components/confirm";
import { Sheet } from "@/components/sheet";
import { Field, Group, PlatformAvatar } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import type { Res } from "@/app/(app)/lainnya/kustom-actions";

export type Item = { id: string; nama: string; basis?: string; /** kelas warna titik, untuk status */ dot?: string; /** hue 0-360, kosong = ikut warna awal */ warna?: number | null };

type Props = {
  /** Teks untuk satu item: "sumber" atau "status". */
  noun: string;
  items: Item[];
  /** Pilihan jenis (induk) untuk status kustom. Kosong berarti tidak dipakai. */
  /** Tampilkan pilihan warna (awal atau kustom). */
  colors?: boolean;
  bases?: { value: string; label: string }[];
  recommend?: string[];
  onAdd: (nama: string, basis: string, warna: number | null) => Promise<Res>;
  onUpdate: (id: string, nama: string, basis: string, warna: number | null) => Promise<Res>;
  onDelete: (id: string) => Promise<Res>;
  header?: string;
  footer?: string;
  /** Tampilkan logo sumber di tiap baris. */
  logos?: boolean;
};

/** Daftar yang bisa ditambah, diubah, dan dihapus: ketuk baris untuk mengubah, tombol + untuk menambah. */
export function OptionManager({ noun, items, bases, recommend, onAdd, onUpdate, onDelete, header, footer, logos, colors }: Props) {
  const [sheet, setSheet] = useState<null | { id?: string; nama: string; basis: string; warna: number | null }>(null);
  const [askDelete, setAskDelete] = useState(false);
  const [pending, start] = useTransition();
  const firstBasis = bases?.[0]?.value ?? "";

  const run = (fn: () => Promise<Res>, close = true) =>
    start(async () => {
      const r = await fn();
      (r.ok ? toast.success : toast.error)(r.pesan);
      if (r.ok && close) setSheet(null);
    });

  const addable = (recommend ?? []).filter((r) => !items.some((i) => i.nama.toLowerCase() === r.toLowerCase()));

  return (
    <div className="space-y-5">
      <Group header={header} footer={footer}>
        {items.length ? (
          items.map((i) => (
            <button
              key={i.id}
              type="button"
              onClick={() => setSheet({ id: i.id, nama: i.nama, basis: i.basis ?? firstBasis, warna: i.warna ?? null })}
              className="flex min-h-[56px] w-full items-center gap-3 px-4 py-2 text-left transition-colors active:bg-foreground/[0.07]"
            >
              {logos ? <PlatformAvatar platform={i.nama} className="size-9" /> : i.dot ? <span className={`size-2.5 shrink-0 rounded-full ${i.warna == null ? i.dot : ""}`} style={i.warna == null ? undefined : { background: `hsl(${i.warna} 70% 55%)` }} /> : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px]">{i.nama}</span>
                {i.basis ? <span className="block text-[12px] text-muted-foreground">Dihitung sebagai: {bases?.find((b) => b.value === i.basis)?.label ?? i.basis}</span> : null}
              </span>
              <span className="text-[13px] text-primary">Ubah</span>
            </button>
          ))
        ) : (
          <p className="px-4 py-4 text-[13px] text-muted-foreground">Belum ada {noun} buatanmu.</p>
        )}
        <button
          type="button"
          onClick={() => setSheet({ nama: "", basis: firstBasis, warna: null })}
          className="flex min-h-[52px] w-full items-center gap-3 px-4 text-left text-[15px] font-medium text-primary transition-colors active:bg-foreground/[0.07]"
        >
          <Plus className="size-5" /> Tambah {noun}
        </button>
      </Group>

      {addable.length ? (
        <section>
          <h2 className="px-4 pb-1.5 text-[12px] uppercase tracking-wider text-muted-foreground">Rekomendasi</h2>
          <div className="flex flex-wrap gap-2">
            {addable.map((r) => (
              <button
                key={r}
                type="button"
                disabled={pending}
                onClick={() => run(() => onAdd(r, firstBasis, null), false)}
                className="flex h-9 items-center gap-1.5 rounded-full bg-card px-3.5 text-[13px] font-medium transition-all active:scale-95 [&>svg]:size-3.5"
              >
                <Plus /> {r}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <Sheet open={!!sheet} onClose={() => setSheet(null)} title={sheet?.id ? `Ubah ${noun}` : `Tambah ${noun}`}>
        {sheet ? (
          <form
            key={sheet.id ?? "baru"}
            action={(fd) => {
              const nama = String(fd.get("nama") ?? "");
              const basis = String(fd.get("basis") ?? firstBasis);
              run(() => (sheet.id ? onUpdate(sheet.id, nama, basis, sheet.warna) : onAdd(nama, basis, sheet.warna)));
            }}
            className="space-y-4"
          >
            <Group>
              <Field label="Nama">
                <Input name="nama" defaultValue={sheet.nama} maxLength={40} placeholder={`Nama ${noun}`} autoFocus />
              </Field>
              {bases ? (
                <Field label="Dihitung sebagai">
                  <NativeSelect name="basis" defaultValue={sheet.basis}>
                    {bases.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              ) : null}
            </Group>
            {colors ? (
              <Group header="Warna">
                <div className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSheet({ ...sheet, warna: null })}
                      className={`h-8 rounded-full px-3.5 text-[12px] font-medium transition-all active:scale-95 ${sheet.warna == null ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
                    >
                      Awal
                    </button>
                    {[0, 25, 45, 150, 190, 215, 265, 320].map((h) => (
                      <button
                        key={h}
                        type="button"
                        aria-label={`Warna ${h}`}
                        onClick={() => setSheet({ ...sheet, warna: h })}
                        className={`size-8 rounded-full transition-all active:scale-90 ${sheet.warna === h ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : ""}`}
                        style={{ background: `hsl(${h} 70% 55%)` }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] text-muted-foreground">Kustom</span>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={sheet.warna ?? 0}
                      onChange={(e) => setSheet({ ...sheet, warna: Number(e.target.value) })}
                      className="h-2 flex-1 appearance-none rounded-full"
                      style={{ background: "linear-gradient(to right,hsl(0 70% 55%),hsl(60 70% 55%),hsl(120 70% 55%),hsl(180 70% 55%),hsl(240 70% 55%),hsl(300 70% 55%),hsl(360 70% 55%))" }}
                    />
                    <span className="plat inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-medium" style={{ "--h": sheet.warna ?? 0 } as React.CSSProperties}>
                      {sheet.warna == null ? "Awal" : "Contoh"}
                    </span>
                  </div>
                </div>
              </Group>
            ) : null}
            {bases ? <p className="px-1 text-[12px] text-muted-foreground">Menentukan bagaimana status ini ikut dihitung di statistik, pengingat follow-up, dan kalender.</p> : null}
            <Button size="lg" className="w-full" disabled={pending}>
              {pending ? "Menyimpan…" : "Simpan"}
            </Button>
            {sheet.id ? (
              <Button type="button" variant="ghost" className="w-full text-destructive" onClick={() => setAskDelete(true)}>
                <Trash2 /> Hapus {noun}
              </Button>
            ) : null}
          </form>
        ) : null}
      </Sheet>

      <Confirm
        open={askDelete}
        onOpenChange={setAskDelete}
        title={`Hapus ${noun} ini?`}
        body={noun === "sumber" ? "Lamaran yang sudah memakainya tidak berubah." : "Lamaran yang memakainya kembali memakai tahap induknya."}
        onConfirm={() => sheet?.id && run(() => onDelete(sheet.id!))}
      />
    </div>
  );
}
