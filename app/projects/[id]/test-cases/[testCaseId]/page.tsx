import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import TestStepList from "./test-step-list";
import NewTestStepForm from "./new-test-step-form";

type TestCasePageProps = { params: Promise<{ id: string; testCaseId: string }> };

async function TestCaseDetails({ params }: TestCasePageProps) {
  // Wait for a real visitor, because access depends on who is logged in
  await connection();
  const { id, testCaseId } = await params;

  const supabase = await createClient();
  const { data: testCase, error } = await supabase
    .from("test_cases")
    .select("ref_no, title, description, preconditions, priority, test_type, status")
    .eq("id", testCaseId)
    .eq("project_id", id)
    .maybeSingle();

  if (error) {
    console.error("Loading test case failed:", error.message);
    return <p role="alert">This test case could not be loaded.</p>;
  }

  if (!testCase) {
    return <p role="alert">Test case not found.</p>;
  }

  return (
    <>
      < Link href={`/projects/${id}`} className="text-sm text-green-800 underline">
        Back to project
      </Link>

      <h1 className="text-2xl font-semibold">
        TC-{testCase.ref_no}: {testCase.title}
      </h1>
      <p className="text-sm text-zinc-600">
        Priority: {testCase.priority} | Type: {testCase.test_type} | Status: {testCase.status}
      </p>
      {testCase.description && <p>{testCase.description}</p>}

      {testCase.preconditions && (
        <>
          <h2 className="text-xl font-semibold">Preconditions</h2>
          <p className="whitespace-pre-line">{testCase.preconditions}</p>
        </>
      )}
      
      <h2 className="text-xl font-semibold">Steps</h2>
      <Suspense fallback={<p>Loading steps...</p>}>
        <TestStepList testCaseId={testCaseId} />
      </Suspense>
            <NewTestStepForm projectId={id} testCaseId={testCaseId} />
    </>
  );
}

export default function TestCasePage({ params }: TestCasePageProps) {
  return (
    <main className="flex-1 space-y-4 bg-zinc-50 p-6 text-zinc-900">
      <Suspense fallback={<p>Loading test case...</p>}>
        <TestCaseDetails params={params} />
      </Suspense>
    </main>
  );
}