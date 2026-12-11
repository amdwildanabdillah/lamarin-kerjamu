/** Kerangka saat pindah halaman, supaya terasa langsung merespons. */
export default function Loading() {
  return (
    <div className="animate-pulse px-5 pt-safe md:px-6" aria-busy="true" aria-label="Memuat">
      <div className="h-16" />
      <div className="h-10 w-48 rounded-xl bg-card" />
      <div className="mt-3 h-4 w-32 rounded-lg bg-card" />
      <div className="mt-8 space-y-3">
        <div className="h-40 rounded-[20px] bg-card" />
        <div className="h-32 rounded-[20px] bg-card" />
        <div className="h-32 rounded-[20px] bg-card" />
      </div>
    </div>
  );
}
