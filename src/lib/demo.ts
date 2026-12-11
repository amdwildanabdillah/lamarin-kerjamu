import type { SupabaseClient, User } from "@supabase/supabase-js";

/** Deploy ini khusus demo publik (NEXT_PUBLIC_DEMO=1). */
export const isDemoDeploy = process.env.NEXT_PUBLIC_DEMO === "1";

/** Akun demo ditandai app_metadata.demo = true (diisi skrip demo:isi). */
export function isDemoUser(user: Pick<User, "app_metadata"> | null | undefined) {
  return user?.app_metadata?.demo === true;
}

export const DEMO_PESAN = "Ini mode demo: data hanya bisa dilihat, perubahan tidak disimpan.";

const TULIS = new Set(["insert", "update", "upsert", "delete"]);

/** Bungkus klien Supabase supaya perintah tulis langsung ditolak dengan pesan jelas. Pengaman utamanya tetap RLS (0007_demo.sql). */
export function bacaSaja<T extends SupabaseClient>(supabase: T): T {
  return new Proxy(supabase, {
    get(target, prop, receiver) {
      if (prop === "from") {
        return (relation: string) => {
          const q = target.from(relation);
          return new Proxy(q, {
            get(qt, qp) {
              if (typeof qp === "string" && TULIS.has(qp)) {
                return () => {
                  throw new Error(DEMO_PESAN);
                };
              }
              const v = Reflect.get(qt, qp);
              return typeof v === "function" ? v.bind(qt) : v;
            },
          });
        };
      }
      if (prop === "rpc") {
        return () => {
          throw new Error(DEMO_PESAN);
        };
      }
      const v = Reflect.get(target, prop, receiver);
      return typeof v === "function" ? v.bind(target) : v;
    },
  });
}
