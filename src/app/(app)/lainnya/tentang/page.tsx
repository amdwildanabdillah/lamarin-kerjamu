import { PageHeader } from "@/components/common";

export default function Page() {
  return (
    <>
      <PageHeader title="Tentang Lamarin" subtitle="Versi 0.1.0" back={{ href: "/lainnya", label: "Kembali ke Lainnya" }} />
      <div className="space-y-5 px-4 pb-6 md:px-6">
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Lamarin</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Pelacak lamaran kerja pribadi: satu tempat untuk lowongan, tahap, jadwal, pesan, dan dokumen. Dibuat oleh amdwildanabdillah, dirancang agar nyaman di HP dan desktop, dan bisa dipasang seperti aplikasi tanpa memenuhi penyimpanan.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Dibangun dengan</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Next.js, React, Tailwind CSS, shadcn/ui dan Radix, Supabase, lucide-react, sonner, dan Gemini.</p>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-[15px] font-semibold">Kredit</h2>
        <div className="surface space-y-2 rounded-[20px] p-4 text-[13px] leading-relaxed text-muted-foreground">
        <p>Ikon merek dari Simple Icons (CC0). Logo adalah merek dagang masing-masing pemiliknya dan dipakai hanya untuk mengenali sumber lowongan.</p>
        </div>
      </section>
      </div>
    </>
  );
}
