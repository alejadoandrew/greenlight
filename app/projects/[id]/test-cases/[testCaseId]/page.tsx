import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import Badge from "@/app/badge";
import { getProjectRole } from "@/lib/project-role";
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

  // A deleted test case can still be opened from an old test run, but not changed
  const isArchived = testCase.status === "archived";
  const role = await getProjectRole(id);
  const canEdit = !isArchived && (role === "lead" || role === "tester");

  return (
    <>
      <div>
        < Link href={`/projects/${id}?tab=cases`} className="text-sm text-green-800 underline">
          Back to test cases
        </Link>
        <p className="mt-1 font-mono text-sm text-zinc-600">TC-{testCase.ref_no}</p>
        <h1 className="text-2xl font-semibold break-words">{testCase.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-600">
          <span>
            Priority <Badge value={testCase.priority} />
          </span>
          <span>
            Type <Badge value={testCase.test_type} />
          </span>
          <span>
            Status <Badge value={testCase.status} />
          </span>
        </div>
      </div>

      {isArchived && (
        <p className="text-zinc-600">This test case was deleted. It is kept for past test runs.</p>
      )}

      {canEdit && (
        < Link
          href={`/projects/${id}/test-cases/${testCaseId}/edit`}
          className="inline-flex h-11 items-center rounded-lg border border-zinc-300 bg-white px-4 font-medium hover:bg-zinc-50"
        >
          Edit test case
        </Link>
      )}

      {testCase.description && <p className="max-w-3xl break-words">{testCase.description}</p>}

      {testCase.preconditions && (
        <>
          <h2 className="text-xl font-semibold">Preconditions</h2>
          <p className="max-w-3xl break-words whitespace-pre-line">{testCase.preconditions}</p>
        </>
      )}

      <h2 className="text-xl font-semibold">Steps</h2>
      <Suspense fallback={<p>Loading steps...</p>}>
        <TestStepList projectId={id} testCaseId={testCaseId} canEdit={canEdit} />
      </Suspense>

      {canEdit && (
        <>
          <h2 className="text-xl font-semibold">Add a step</h2>
          <NewTestStepForm projectId={id} testCaseId={testCaseId} />
        </>
      )}
    </>
  );
}

export default function TestCasePage({ params }: TestCasePageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-6 text-zinc-900 sm:px-6">
      <Suspense fallback={<p>Loading test case...</p>}>
        <TestCaseDetails params={params} />
      </Suspense>
    </main>
  );
}