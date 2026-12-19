import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data, error } = await supabase.rpc("is_admin");

  if (error || data !== true) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=not-admin");
  }

  return { supabase, user };
}