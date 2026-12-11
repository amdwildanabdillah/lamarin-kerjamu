import { requireUser } from "@/lib/supabase/server";
import { PLATFORMS } from "@/lib/constants";
import { getSources } from "@/lib/options";
import { PageHeader } from "@/components/common";
import { OptionManager } from "@/components/option-manager";
import { addSource, deleteSource, renameSource } from "../kustom-actions";

export default async function SumberPage() {
  const { supabase } = await requireUser();
  const { list, isDefault } = await getSources(supabase);
  return (
    <>
      <PageHeader title="Sumber lowongan" back={{ href: "/lainnya", label: "Lainnya" }} />
      <div className="px-4 pb-6 md:px-6">
        <OptionManager
          noun="sumber"
          items={list}
          recommend={[...PLATFORMS]}
          header="Daftar sumbermu"
          footer={isDefault ? "Belum ada daftar sendiri, jadi form memakai saran umum. Tambah satu untuk mulai menyusun daftarmu." : "Muncul sebagai pilihan di form lamaran dan di statistik. Mengubah nama ikut memperbarui lamaran lama."}
          logos
          onAdd={addSource}
          onUpdate={renameSource}
          onDelete={deleteSource}
        />
      </div>
    </>
  );
}
