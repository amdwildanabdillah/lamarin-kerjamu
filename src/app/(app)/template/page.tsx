import { MessageSquareText, Plus } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { SALURAN, TEMPLATE_JENIS, TEMPLATE_VARIABLES } from "@/lib/constants";
import type { Template } from "@/lib/types";
import { EmptyState, Group, IconButton, PageHeader, Row } from "@/components/common";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { seedTemplates } from "@/app/actions";

const SALURAN_STYLE: Record<string, string> = {
  whatsapp: "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300",
  email: "bg-sky-500/20 text-sky-700 dark:text-sky-300",
  dm: "bg-fuchsia-500/20 text-fuchsia-700 dark:text-fuchsia-300",
};

export default async function TemplatesPage() {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("templates").select("*").order("jenis").order("judul");
  const templates = (data ?? []) as Template[];

  const groups = TEMPLATE_JENIS.map((j) => ({ ...j, items: templates.filter((t) => t.jenis === j.value) })).filter(
    (g) => g.items.length,
  );

  return (
    <>
      <PageHeader
        back={{ href: "/lainnya", label: "Lainnya" }}
        title="Template pesan"
        subtitle="Template surat dan pesan dengan variabel"
        action={
          <IconButton href="/template/baru" label="Template baru">
            <Plus />
          </IconButton>
        }
      />
      {templates.length === 0 ? (
        <EmptyState
          icon={<MessageSquareText />}
          title="Belum ada template"
          body="Mulai dari 9 template contoh (surat lamaran, perkenalan, follow-up, dan lainnya), lalu sesuaikan dengan gayamu."
          action={
            <form action={seedTemplates}>
              <Button size="lg">Pakai template contoh</Button>
            </form>
          }
        />
      ) : (
        <div className="space-y-6 px-4 md:px-6">
          {groups.map((g) => (
            <Group key={g.value} header={g.label}>
              {g.items.map((t) => {
                const saluran = SALURAN.find((s) => s.value === t.saluran);
                return (
                  <Row
                    key={t.id}
                    href={`/template/${t.id}`}
                    label={<span className={t.aktif ? "" : "text-muted-foreground/60"}>{t.judul}</span>}
                    sub={t.isi.replace(/\s+/g, " ").slice(0, 80)}
                    trailing={<CopyButton text={t.isi} label="Salin isi template" />}
                    value={saluran ? <Badge className={SALURAN_STYLE[t.saluran] ?? ""}>{saluran.label}</Badge> : null}
                  />
                );
              })}
            </Group>
          ))}
          <p className="px-4 text-center text-[12px] leading-relaxed text-muted-foreground">
            Variabel: {TEMPLATE_VARIABLES.map((v) => `{${v}}`).join(" ")}
          </p>
        </div>
      )}
    </>
  );
}
