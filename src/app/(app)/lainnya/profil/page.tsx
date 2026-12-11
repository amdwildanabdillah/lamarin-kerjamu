import { requireUser } from "@/lib/supabase/server";
import { profileOf } from "@/lib/profile";
import { Avatar, Group, PageHeader, Row } from "@/components/common";
import { NamaForm, SandiForm } from "@/components/profile-forms";

export default async function ProfilPage() {
  const { user } = await requireUser();
  const p = profileOf(user);
  return (
    <>
      <PageHeader title="Profil" back={{ href: "/lainnya", label: "Kembali ke Lainnya" }} />
      <div className="space-y-5 px-4 pb-6 md:px-6">
        <div className="flex flex-col items-center gap-2 py-2 text-center">
          <Avatar nama={p.nama} email={p.email} src={p.avatar} className="size-24 text-3xl" />
          <div>
            <p className="text-[17px] font-semibold">{p.nama ?? "Tanpa nama"}</p>
            <p className="text-[13px] text-muted-foreground">{p.email}</p>
          </div>
        </div>
        <Group header="Akun">
          <Row label="Email" value={p.email} />
          <Row label="Masuk dengan" value={p.metode} />
        </Group>
        {p.metode === "Google" ? <p className="-mt-3 px-1 text-[12px] text-muted-foreground">Foto diambil dari akun Google-mu dan hanya ditampilkan di app ini.</p> : null}
        <NamaForm nama={p.nama ?? ""} panggilan={p.panggilan ?? ""} />
        <SandiForm />
      </div>
    </>
  );
}
