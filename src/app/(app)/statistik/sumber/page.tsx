import { requireUser } from "@/lib/supabase/server";
import { listApplications } from "@/lib/data";
import { PageHeader, PlatformAvatar } from "@/components/common";
import { StatSlice } from "@/components/stat-slice";

/** Rincian satu sumber lowongan. */
export default async function SumberPage({ searchParams }: { searchParams: Promise<{ nama?: string }> }) {
  const { nama } = await searchParams;
  const { supabase } = await requireUser();
  const all = await listApplications(supabase);
  const none = !nama || nama === "-";
  const apps = all.filter((a) => (none ? !a.platform : a.platform === nama));
  return (
    <>
      <PageHeader
        title={none ? "Tanpa sumber" : (nama as string)}
        subtitle={`${apps.length} lowongan`}
        back={{ href: "/statistik", label: "Kembali ke Statistik" }}
        action={<PlatformAvatar platform={none ? null : (nama as string)} className="size-10" />}
      />
      <StatSlice apps={apps} empty="Belum ada lamaran dari sumber ini." />
    </>
  );
}
