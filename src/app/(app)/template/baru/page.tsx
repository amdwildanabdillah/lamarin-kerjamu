import { PageHeader } from "@/components/common";
import { TemplateForm } from "@/components/template-form";

export default function NewTemplatePage() {
  return (
    <>
      <PageHeader title="Template baru" back={{ href: "/template", label: "Pesan" }} />
      <TemplateForm />
    </>
  );
}
