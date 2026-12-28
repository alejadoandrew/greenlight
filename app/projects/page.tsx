import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/login/actions";

async function CurrentUser() {
  // Wait for a real visitor, because this part is different for each user
  await connection();

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();

  if (!auth) {
    return <p>You are not logged in.</p>;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", auth.claims.sub)
    .maybeSingle();

  if (!profile) {
    return <p>Logged in, but no profile was found.</p>;
  }

  return (
    <p>
      Logged in as {profile.full_name} ({profile.email})
    </p>
  );
}

export default function ProjectsPage() {
  return (
    <main className="flex-1 space-y-4 bg-zinc-50 p-6 text-zinc-900">
      <h1 className="text-2xl font-semibold">Projects</h1>

      <Suspense fallback={<p>Loading your profile...</p>}>
        <CurrentUser />
      </Suspense>

      <form action={logout}>
        <button type="submit" className="rounded-md border border-zinc-300 bg-white px-4 py-2">
          Log out
        </button>
      </form>
    </main>
  );
}