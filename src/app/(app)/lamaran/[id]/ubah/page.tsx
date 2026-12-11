import { notFound } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { APP_SELECT } from "@/lib/data";
import type { Application } from "@/lib/types";
import { ApplicationForm } from "@/components/application-form";
import { PageHeader } from "@/components/common";
import { getCustomStages, getSources } from "@/lib/options";
import { DeleteApplicationButton } from "./delete-button";

export default async function EditApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const { data } = await supabase.from("applications").select(APP_SELECT).eq("id", id).maybeSingle();
  if (!data) notFound();
  const app = data as Application;
  const [src, customStages] = await Promise.all([getSources(supabase), getCustomStages(supabase)]);
  return (
    <>
      <PageHeader title="Ubah lamaran" back={{ href: `/lamaran/${id}`, label: "Batal" }} />
      <div className="space-y-6 px-5 pb-10 md:px-6">
        <ApplicationForm sources={src.names} customStages={customStages} values={{ ...app, perusahaan: app.companies?.nama }} />
        <DeleteApplicationButton id={id} />
      </div>
    </>
  );
}
