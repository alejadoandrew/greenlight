import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import DefectBoard from "./defect-board";

type DefectBoardPageProps = { params: Promise<{ id: string }> };

async function BoardDetails({ params }: DefectBoardPageProps) {
  // Wait for a real visitor, because access depends on who is logged in
  await connection();
  const { id } = await params;

  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects")
    .select("name")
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
      < Link href={`/projects/${id}`} className="text-sm text-green-800 underline">
        Back to project
      </Link>
      <h1 className="text-2xl font-semibold">Defect board: {project.name}</h1>
      <Suspense fallback={<p>Loading defects...</p>}>
        <DefectBoard projectId={id} />
      </Suspense>
    </>
  );
}

export default function DefectBoardPage({ params }: DefectBoardPageProps) {
  return (
    <main className="flex-1 space-y-4 bg-zinc-50 p-6 text-zinc-900">
      <Suspense fallback={<p>Loading board...</p>}>
        <BoardDetails params={params} />
      </Suspense>
    </main>
  );
}