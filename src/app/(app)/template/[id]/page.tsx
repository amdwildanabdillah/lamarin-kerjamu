import { notFound } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import type { Template } from "@/lib/types";
import { PageHeader } from "@/components/common";
import { TemplateForm } from "@/components/template-form";

export default async function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const { data } = await supabase.from("templates").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <>
      <PageHeader title="Ubah template" back={{ href: "/template", label: "Pesan" }} />
      <TemplateForm template={data as Template} />
    </>
  );
}
