import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { bacaSaja, isDemoUser } from "@/lib/demo";
import { isAllowedEmail } from "@/lib/allowed-email";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Dipanggil dari Server Component: sesi diperbarui oleh proxy.
          }
        },
      },
    },
  );
}

/** Ambil user yang sedang login, atau lempar ke /login. Email selain ALLOWED_EMAIL ditolak. */
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !isAllowedEmail(user.email)) {
    const { redirect } = await import("next/navigation");
    redirect(user ? "/login?error=email" : "/login");
  }
  return { supabase: isDemoUser(user) ? bacaSaja(supabase) : supabase, user: user! };
}
