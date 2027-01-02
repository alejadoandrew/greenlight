import { createClient } from "@/lib/supabase/server";

// The logged-in user's role in one project: "lead", "tester", "developer" or null.
// Pages use it to hide buttons. The database rules do the real blocking.
export async function getProjectRole(projectId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();

  if (!auth) {
    return null;
  }

  const { data: member, error } = await supabase
    .from("project_members")
    .select("role")
    .eq("project_id", projectId)
    .eq("user_id", auth.claims.sub)
    .maybeSingle();

  if (error) {
    console.error("Loading the project role failed:", error.message);
    return null;
  }

  return member?.role ?? null;
}