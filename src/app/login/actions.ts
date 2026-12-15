"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAllowedEmail } from "@/lib/allowed-email";

/** Login email + password. Hanya satu email di ALLOWED_EMAIL yang boleh masuk. */
export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/login?error=kosong");
  if (!isAllowedEmail(email)) redirect("/login?error=email");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?error=login");
  if (!isAllowedEmail(data.user?.email)) {
    await supabase.auth.signOut();
    redirect("/login?error=email");
  }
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
  // Di deploy demo, ALLOWED_EMAIL berisi email demo (lihat panduan/demo.md).
  if (!isAllowedEmail(email)) redirect("/login?error=email");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: email!, password: password! });
  if (error) redirect("/login?error=login");
  redirect("/");
}
