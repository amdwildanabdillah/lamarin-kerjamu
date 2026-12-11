"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Login email + password. Hanya email di ALLOWED_EMAIL yang boleh masuk. */
export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/login?error=kosong");

  const allowed = (process.env.ALLOWED_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (allowed.length && !allowed.includes(email)) redirect("/login?error=email");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?error=login");
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

/** Masuk ke akun demo (hanya aktif di deploy demo). */
export async function masukDemo() {
  const email = process.env.DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD;
  if (process.env.NEXT_PUBLIC_DEMO !== "1" || !email || !password) redirect("/login?error=login");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: email!, password: password! });
  if (error) redirect("/login?error=login");
  redirect("/");
}
