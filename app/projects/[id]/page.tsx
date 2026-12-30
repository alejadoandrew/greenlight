import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import TestCaseList from "./test-case-list";
import NewTestCaseForm from "./new-test-case-form";
import TestRunList from "./test-run-list";
import DefectList from "./defect-list";

type ProjectPageProps = { params: Promise<{ id: string }> };

async function ProjectDetails({ params }: ProjectPageProps) {
  // Wait for a real visitor, because access depends on who is logged in
  await connection();
  const { id } = await params;

  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects")
    .select("name, description")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Loading project failed:", error.message);
    return <p role="alert">This project could not be loaded.</p>;
  }

  if (!project) {
    return <p role="alert">Project not found.</p>;
  }

  return (
    <>
      <h1 className="text-2xl font-semibold">{project.name}</h1>
      {project.description && <p className="text-zinc-600">{project.description}</p>}

      <h2 className="text-xl font-semibold">Test cases</h2>
      < Link href={`/projects/${id}/draft-test-cases`} className="text-green-800 underline">
        Draft test cases with AI
      </Link>
      <NewTestCaseForm projectId={id} />
      <Suspense fallback={<p>Loading test cases...</p>}>
        <TestCaseList projectId={id} />
      </Suspense>

      <h2 className="text-xl font-semibold">Test runs</h2>
      < Link href={`/projects/${id}/test-runs/new`} className="text-green-800 underline">
        New test run
      </Link>
      <Suspense fallback={<p>Loading test runs...</p>}>
        <TestRunList projectId={id} />
      </Suspense>

      <h2 className="text-xl font-semibold">Defects</h2>
      < Link href={`/projects/${id}/defects`} className="text-green-800 underline">
        Open defect board
      </Link>
      <Suspense fallback={<p>Loading defects...</p>}>
        <DefectList projectId={id} />
      </Suspense>
    </>
  );
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <main className="flex-1 space-y-4 bg-zinc-50 p-6 text-zinc-900">
      < Link href="/projects" className="text-sm text-green-800 underline">
        Back to projects
      </Link>

      <Suspense fallback={<p>Loading project...</p>}>
        <ProjectDetails params={params} />
      </Suspense>
    </main>
  );
}