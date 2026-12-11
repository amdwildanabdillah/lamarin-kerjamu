import { TabBar } from "@/components/tab-bar";
import { RealtimeRefresh } from "@/components/realtime-refresh";
import { requireUser } from "@/lib/supabase/server";
import { isDemoUser } from "@/lib/demo";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser();
  const demo = isDemoUser(user);
  return (
    <>
      {demo ? (
        <div className="bg-primary/15 px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] text-center text-[12px] text-foreground md:pl-64">
          Mode demo: data contoh, perubahan tidak disimpan.{" "}
          <a href="https://github.com/amdwildanabdillah/lamarin-kerjamu" className="font-semibold underline underline-offset-2">Pasang punyamu sendiri</a>
        </div>
      ) : null}
      <TabBar />
      <RealtimeRefresh />
      <main className="pb-28 md:pb-10 md:pl-64">
        <div className="mx-auto max-w-[1100px]">{children}</div>
      </main>
    </>
  );
}
