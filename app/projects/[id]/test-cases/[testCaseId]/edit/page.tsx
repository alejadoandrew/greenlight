import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getProjectRole } from "@/lib/project-role";
import { createClient } from "@/lib/supabase/server";
import ConfirmDeleteForm from "../../../confirm-delete-form";
import { archiveTestCase } from "./actions";
import EditTestCaseForm from "./edit-test-case-form";

type EditTestCasePageProps = { params: Promise<{ id: string; testCaseId: string }> };

async function EditTestCase({ params }: EditTestCasePageProps) {
  // Wait for a real visitor, because access depends on who is logged in
  await connection();
  const { id, testCaseId } = await params;

  const supabase = await createClient();
  const { data: testCase, error } = await supabase
    .from("test_cases")
    .select("ref_no, title, description, preconditions, priority, test_type, status")
    .eq("id", testCaseId)
    .eq("project_id", id)
    .neq("status", "archived")
    .maybeSingle();

  if (error) {
    console.error("Loading test case failed:", error.message);
    return <p role="alert">This test case could not be loaded.</p>;
  }

  if (!testCase) {
    return <p role="alert">Test case not found.</p>;
  }

  const role = await getProjectRole(id);

  return (
    <>
      < Link
        href={`/projects/${id}/test-cases/${testCaseId}`}
        className="text-sm text-green-800 underline"
      >
        Back to TC-{testCase.ref_no}
      </Link>
      <h1 className="text-2xl font-semibold">Edit test case</h1>

      {role === "lead" || role === "tester" ? (
        <>
          <EditTestCaseForm
            projectId={id}
            testCaseId={testCaseId}
            saved={{
              title: testCase.title,
              description: testCase.description ?? "",
              preconditions: testCase.preconditions ?? "",
              priority: testCase.priority,
              testType: testCase.test_type,
              status: testCase.status,
            }}
          />
          <h2 className="text-xl font-semibold">Delete this test case</h2>
          <div className="max-w-md space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
            <p className="text-sm text-zinc-600">
              It disappears from the project and from new test runs. Past test runs still show it.
            </p>
            <ConfirmDeleteForm
              label="Delete test case"
              action={archiveTestCase.bind(null, id, testCaseId)}
            />
          </div>
        </>
      ) : (
        <p role="alert">Only a lead or a tester can edit or delete this test case.</p>
      )}
    </>
  );
}

export default function EditTestCasePage({ params }: EditTestCasePageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-6 text-zinc-900 sm:px-6">
      <Suspense fallback={<p>Loading test case...</p>}>
        <EditTestCase params={params} />
      </Suspense>
    </main>
  );
}