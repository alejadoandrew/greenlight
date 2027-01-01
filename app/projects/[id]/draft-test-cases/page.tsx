import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import DraftForm from "./draft-form";

// Gemini can be slow, so let the server wait up to 60 seconds
export const maxDuration = 60;

type DraftPageProps = { params: Promise<{ id: string }> };

async function DraftTestCases({ params }: DraftPageProps) {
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
      <h1 className="text-2xl font-semibold">Draft test cases with AI</h1>
      <p className="text-zinc-600">Project: {project.name}</p>
      <DraftForm projectId={id} />
    </>
  );
}

export default function DraftTestCasesPage({ params }: DraftPageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-6 text-zinc-900 sm:px-6">
      <Suspense fallback={<p>Loading project...</p>}>
        <DraftTestCases params={params} />
      </Suspense>
    </main>
  );
}