import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/supabase/server";
import type { Doc } from "@/lib/types";
import { Group, PageHeader, Row } from "@/components/common";
import { DocumentForm } from "@/components/document-form";
import { fmtDate } from "@/lib/format";

export default async function EditDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const [{ data }, { data: used }] = await Promise.all([
    supabase.from("documents").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("application_documents")
      .select("dikirim_pada, applications(id, posisi, companies(nama))")
      .eq("document_id", id)
      .order("dikirim_pada", { ascending: false }),
  ]);
  if (!data) notFound();
  type UsedRow = { dikirim_pada: string; applications: { id: string; posisi: string; companies: { nama: string } | null } | null };
  const rows = (used ?? []) as unknown as UsedRow[];
  return (
    <>
      <PageHeader title="Dokumen" back={{ href: "/dokumen", label: "Dokumen" }} />
      <DocumentForm doc={data as Doc} />
      {rows.length ? (
        <Group header={`Dikirim ke ${rows.length} lamaran`} className="px-5 pb-10 md:px-6">
          {rows.map((r) =>
            r.applications ? (
              <Row
                key={r.applications.id}
                href={`/lamaran/${r.applications.id}`}
                label={r.applications.posisi}
                sub={r.applications.companies?.nama}
                value={fmtDate(r.dikirim_pada)}
              />
            ) : null,
          )}
        </Group>
      ) : (
        <p className="px-8 pb-10 text-center text-[12px] text-muted-foreground">
          Belum dipakai. Pilih dokumen ini saat menekan <Link href="/lamaran" className="font-medium text-primary">Lamar</Link> di kartu lamaran.
        </p>
      )}
    </>
  );
}
