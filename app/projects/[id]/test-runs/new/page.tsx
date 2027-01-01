import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import NewTestRunForm from "./new-test-run-form";

type NewTestRunPageProps = { params: Promise<{ id: string }> };

async function NewTestRun({ params }: NewTestRunPageProps) {
  // Wait for a real visitor, because access depends on who is logged in
  await connection();
  const { id } = await params;

  const supabase = await createClient();
  const { data: testCases, error } = await supabase
    .from("test_cases")
    .select("id, ref_no, title")
    .eq("project_id", id)
    .neq("status", "archived")
    .order("ref_no", { ascending: true });

  if (error) {
    console.error("Loading test cases failed:", error.message);
    return <p role="alert">The test cases could not be loaded.</p>;
  }

  return (
    <>
      < Link href={`/projects/${id}?tab=runs`} className="text-sm text-green-800 underline">
        Back to test runs
      </Link>
      <h1 className="text-2xl font-semibold">New test run</h1>
      {testCases.length === 0 ? (
        <p className="text-zinc-600">There are no test cases to pick.</p>
      ) : (
        <NewTestRunForm projectId={id} testCases={testCases} />
      )}
    </>
  );
}

export default function NewTestRunPage({ params }: NewTestRunPageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-6 text-zinc-900 sm:px-6">
      <Suspense fallback={<p>Loading test cases...</p>}>
        <NewTestRun params={params} />
      </Suspense>
    </main>
  );
}