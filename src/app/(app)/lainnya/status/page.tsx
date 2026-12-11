import { requireUser } from "@/lib/supabase/server";
import { STAGES, STAGE_DOT } from "@/lib/constants";
import { getCustomStages } from "@/lib/options";
import { Group, PageHeader, StagePill } from "@/components/common";
import { OptionManager } from "@/components/option-manager";
import { addCustomStage, deleteCustomStage, updateCustomStage } from "../kustom-actions";

export default async function StatusPage() {
  const { supabase } = await requireUser();
  const custom = await getCustomStages(supabase);
  return (
    <>
      <PageHeader title="Status lamaran" back={{ href: "/lainnya", label: "Lainnya" }} />
      <div className="space-y-5 px-4 pb-6 md:px-6">
        <Group header="Bawaan" footer="Status bawaan tetap ada supaya statistik dan pengingat tetap benar.">
          <div className="flex flex-wrap gap-2 p-4">
            {STAGES.map((s) => (
              <StagePill key={s} tahap={s} />
            ))}
          </div>
        </Group>
        <OptionManager
          noun="status"
          items={custom.map((c) => ({ id: c.id, nama: c.nama, basis: c.basis, dot: STAGE_DOT[c.basis], warna: c.warna }))}
          colors
          bases={STAGES.map((s) => ({ value: s, label: s }))}
          header="Statusmu sendiri"
          footer="Contoh: “Tes teknis” dihitung sebagai Tes / Psikotes. Status baru muncul di pilihan tahap setiap lamaran."
          onAdd={addCustomStage}
          onUpdate={updateCustomStage}
          onDelete={deleteCustomStage}
        />
      </div>
    </>
  );
}
