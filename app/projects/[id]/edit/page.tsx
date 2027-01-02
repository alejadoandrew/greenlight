import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getProjectRole } from "@/lib/project-role";
import { createClient } from "@/lib/supabase/server";
import DeleteProjectForm from "./delete-project-form";
import EditProjectForm from "./edit-project-form";

type EditProjectPageProps = { params: Promise<{ id: string }> };

async function EditProject({ params }: EditProjectPageProps) {
  // Wait for a real visitor, because access depends on who is logged in
  await connection();
  const { id } = await params;

  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects")
    .select("name, description")
    .eq("id", id)
    .is("archived_at", null)
    .maybeSingle();

  if (error) {
    console.error("Loading project failed:", error.message);
    return <p role="alert">This project could not be loaded.</p>;
  }

  if (!project) {
    return <p role="alert">Project not found.</p>;
  }

  const role = await getProjectRole(id);

  return (
    <>
      < Link href={`/projects/${id}`} className="text-sm text-green-800 underline">
        Back to {project.name}
      </Link>
      <h1 className="text-2xl font-semibold">Edit project</h1>

      {role === "lead" ? (
        <>
          <EditProjectForm
            projectId={id}
            name={project.name}
            description={project.description ?? ""}
          />
          <h2 className="text-xl font-semibold">Delete this project</h2>
          <DeleteProjectForm projectId={id} />
        </>
      ) : (
        <p role="alert">Only a project lead can edit or delete this project.</p>
      )}
    </>
  );
}

export default function EditProjectPage({ params }: EditProjectPageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-6 text-zinc-900 sm:px-6">
      <Suspense fallback={<p>Loading project...</p>}>
        <EditProject params={params} />
      </Suspense>
    </main>
  );
}