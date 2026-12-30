import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/login/actions";
import NewProjectForm from "./new-project-form";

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

async function ProjectList() {
  // Wait for a real visitor, because each user sees different projects
  await connection();

  const supabase = await createClient();
  const { data: projects, error } = await supabase
    .from("projects")
    .select("id, name, description")
    .is("archived_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Loading projects failed:", error.message);
    return <p role="alert">Your projects could not be loaded. Please refresh the page.</p>;
  }

  if (projects.length === 0) {
    return <p className="text-zinc-600">No projects yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {projects.map((project) => (
        <li key={project.id} className="rounded-lg border border-zinc-200 bg-white p-4">
          <h2 className="font-medium">
            < Link href={`/projects/${project.id}`} className="text-green-800 underline">
              {project.name}
            </Link>
          </h2>
          {project.description && (
            <p className="mt-1 text-sm text-zinc-600">{project.description}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function ProjectsPage() {
  return (
    <main className="flex-1 space-y-4 bg-zinc-50 p-6 text-zinc-900">
      < Link href="/dashboard" className="text-sm text-green-800 underline">
        Go to dashboard
      </Link>
      <h1 className="text-2xl font-semibold">Projects</h1>

      <Suspense fallback={<p>Loading your profile...</p>}>
        <CurrentUser />
      </Suspense>

      <NewProjectForm />

      <Suspense fallback={<p>Loading your projects...</p>}>
        <ProjectList />
      </Suspense>

      <form action={logout}>
        <button type="submit" className="rounded-md border border-zinc-300 bg-white px-4 py-2">
          Log out
        </button>
      </form>
    </main>
  );
}