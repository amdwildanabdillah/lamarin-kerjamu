import { TabBar } from "@/components/tab-bar";
import { RealtimeRefresh } from "@/components/realtime-refresh";
import { requireUser } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <>
      <TabBar />
      <RealtimeRefresh />
      <main className="pb-28 md:pb-10 md:pl-64">
        <div className="mx-auto max-w-[1100px]">{children}</div>
      </main>
    </>
  );
}
