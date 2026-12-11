import "server-only";
import type { createClient } from "./supabase/server";
import type { Application } from "./types";

type Client = Awaited<ReturnType<typeof createClient>>;

export const APP_SELECT = "*, companies(nama)";

export async function listApplications(supabase: Client): Promise<Application[]> {
  const { data, error } = await supabase
    .from("applications")
    .select(APP_SELECT)
    .order("update_terakhir", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Application[];
}
