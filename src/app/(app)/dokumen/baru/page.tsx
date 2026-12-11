import { PageHeader } from "@/components/common";
import { DocumentForm } from "@/components/document-form";

export default function NewDocumentPage() {
  return (
    <>
      <PageHeader title="Dokumen baru" back={{ href: "/dokumen", label: "Dokumen" }} />
      <DocumentForm />
    </>
  );
}
