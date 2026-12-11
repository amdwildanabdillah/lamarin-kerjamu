import Link from "next/link";
import { ChevronRight, FileText, Plus } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { DOC_JENIS } from "@/lib/constants";
import type { Doc } from "@/lib/types";
import { EmptyState, Group, IconButton, PageHeader, Row, TileIcon } from "@/components/common";
import { Button } from "@/components/ui/button";
import { ViewToggle } from "@/components/view-toggle";
import { getView } from "@/lib/view";

const COLORS: Record<string, string> = {
  cv: "bg-emerald-500",
  portofolio: "bg-indigo-500",
  sertifikat: "bg-amber-500",
  lainnya: "bg-zinc-500",
};

export default async function DocumentsPage() {
  const { supabase } = await requireUser();
  const view = await getView("dokumen", "daftar");
  const [{ data }, { data: usage }] = await Promise.all([
    supabase.from("documents").select("*").order("created_at", { ascending: false }),
    supabase.from("application_documents").select("document_id"),
  ]);
  const docs = (data ?? []) as Doc[];
  const usedCount = (id: string) => (usage ?? []).filter((u) => u.document_id === id).length;

  return (
    <>
      <PageHeader
        back={{ href: "/lainnya", label: "Lainnya" }}
        title="Dokumen"
        subtitle="CV dan portofolio di Google Drive"
        action={
          <>
            <ViewToggle name="dokumen" value={view} />
            <IconButton href="/dokumen/baru" label="Dokumen baru">
              <Plus />
            </IconButton>
          </>
        }
      />
      {docs.length === 0 ? (
        <EmptyState
          icon={<FileText />}
          title="Belum ada dokumen"
          body="Tambahkan link Google Drive tiap versi CV dan portofolio. Nanti kelihatan versi mana yang dikirim ke tiap lamaran."
          action={
            <Button asChild size="lg">
              <Link href="/dokumen/baru">Tambah dokumen</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-5 px-4 md:px-6">
          {DOC_JENIS.map((j) => {
            const items = docs.filter((d) => d.jenis === j.value);
            if (!items.length) return null;
            const sub = (d: Doc) => {
              const n = usedCount(d.id);
              return [d.versi, n ? `dipakai di ${n} lamaran` : "belum dipakai"].filter(Boolean).join(" · ");
            };
            return view === "daftar" ? (
              <Group key={j.value} header={j.label}>
                {items.map((d) => (
                  <Row
                    key={d.id}
                    href={`/dokumen/${d.id}`}
                    icon={
                      <TileIcon tone={COLORS[d.jenis]}>
                        <FileText />
                      </TileIcon>
                    }
                    label={d.judul}
                    sub={sub(d)}
                  />
                ))}
              </Group>
            ) : (
              <section key={j.value}>
                <h2 className="px-4 pb-1.5 text-[12px] uppercase tracking-wider text-muted-foreground">{j.label}</h2>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {items.map((d) => (
                    <Link
                      key={d.id}
                      href={`/dokumen/${d.id}`}
                      className="group flex flex-col rounded-[20px] bg-card p-3.5 transition-all hover:bg-foreground/[0.04] active:scale-[0.97]"
                    >
                      <div className="flex items-center justify-between">
                        <TileIcon tone={COLORS[d.jenis]}>
                          <FileText />
                        </TileIcon>
                        <ChevronRight className="size-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
                      </div>
                      <p className="mt-3 line-clamp-2 text-[15px] font-medium leading-snug">{d.judul}</p>
                      <p className="mt-1 text-[12px] text-muted-foreground">{sub(d)}</p>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
