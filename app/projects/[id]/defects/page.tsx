import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import DefectBoard from "./defect-board";

type DefectBoardPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ column?: string }>;
};

async function BoardDetails({ params, searchParams }: DefectBoardPageProps) {
  // Wait for a real visitor, because access depends on who is logged in
  await connection();
  const { id } = await params;
  const { column } = await searchParams;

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
      <div>
        < Link href={`/projects/${id}?tab=defects`} className="text-sm text-green-800 underline">
          Back to {project.name}
        </Link>
        <h1 className="mt-1 text-2xl font-semibold">Defect board</h1>
      </div>
      <Suspense fallback={<p>Loading defects...</p>}>
        <DefectBoard projectId={id} column={column} />
      </Suspense>
    </>
  );
}

export default function DefectBoardPage({ params, searchParams }: DefectBoardPageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-6 text-zinc-900 sm:px-6">
      <Suspense fallback={<p>Loading board...</p>}>
        <BoardDetails params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}