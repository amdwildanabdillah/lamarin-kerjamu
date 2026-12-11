import { requireUser } from "@/lib/supabase/server";
import { listApplications } from "@/lib/data";
import { PRIORITAS } from "@/lib/constants";
import { PageHeader, PriorityPill } from "@/components/common";
import { StatSlice } from "@/components/stat-slice";

/** Rincian satu tingkat prioritas (p=1..4, atau "-" untuk tanpa prioritas). */
export default async function PrioritasPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { p } = await searchParams;
  const { supabase } = await requireUser();
  const all = await listApplications(supabase);
  const n = Number(p);
  const none = !n;
  const apps = all.filter((a) => (none ? !a.prioritas : a.prioritas === n));
  const label = none ? "Tanpa prioritas" : (PRIORITAS.find((x) => x.value === n)?.label ?? `Prioritas ${n}`);
  return (
    <>
      <PageHeader
        title={label}
        subtitle={`${apps.length} lowongan`}
        back={{ href: "/statistik", label: "Kembali ke Statistik" }}
        action={none ? undefined : <PriorityPill prioritas={n} />}
      />
      <StatSlice apps={apps} empty="Belum ada lamaran di prioritas ini." />
    </>
  );
}
