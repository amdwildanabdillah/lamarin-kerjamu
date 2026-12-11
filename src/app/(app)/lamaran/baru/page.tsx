import { PageHeader } from "@/components/common";
import { requireUser } from "@/lib/supabase/server";
import { getCustomStages, getSources } from "@/lib/options";
import { AddFlow } from "./add-flow";

export default async function NewApplicationPage() {
  const { supabase } = await requireUser();
  const [src, customStages] = await Promise.all([getSources(supabase), getCustomStages(supabase)]);
  return (
    <>
      <PageHeader title="Tambah lamaran" back={{ href: "/lamaran", label: "Lamaran" }} />
      <AddFlow sources={src.names} customStages={customStages} />
    </>
  );
}
