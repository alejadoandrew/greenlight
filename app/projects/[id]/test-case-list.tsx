import Link from "next/link";
import Badge from "@/app/badge";
import { createClient } from "@/lib/supabase/server";

export default async function TestCaseList({ projectId }: { projectId: string }) {
  const supabase = await createClient();
  const { data: testCases, error } = await supabase
    .from("test_cases")
    .select("id, ref_no, title, priority, test_type, status")
    .eq("project_id", projectId)
    .neq("status", "archived")
    .order("ref_no", { ascending: false });

  if (error) {
    console.error("Loading test cases failed:", error.message);
    return <p role="alert">The test cases could not be loaded.</p>;
  }

  if (testCases.length === 0) {
    return <p className="text-zinc-600">No test cases yet.</p>;
  }

  return (
    <>
      {/* Phones: one card for each test case */}
      <ul className="space-y-3 md:hidden">
        {testCases.map((testCase) => (
          <li key={testCase.id} className="rounded-xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-sm text-zinc-600">TC-{testCase.ref_no}</span>
              <Badge value={testCase.status} />
            </div>
            < Link
              href={`/projects/${projectId}/test-cases/${testCase.id}`}
              className="mt-2 block font-medium break-words text-green-800 underline"
            >
              {testCase.title}
            </Link>
            <div className="mt-3 flex items-center gap-2 text-sm text-zinc-600">
              <Badge value={testCase.priority} />
              {testCase.test_type}
            </div>
          </li>
        ))}
      </ul>

      {/* Computers: one table row for each test case */}
      <div className="hidden overflow-x-auto rounded-xl border border-zinc-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 text-zinc-600">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Priority</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {testCases.map((testCase) => (
              <tr key={testCase.id} className="border-b border-zinc-200 last:border-0">
                <td className="font-mono whitespace-nowrap px-4 py-3">TC-{testCase.ref_no}</td>
                <td className="px-4 py-3">
                  < Link
                    href={`/projects/${projectId}/test-cases/${testCase.id}`}
                    className="font-medium text-green-800 underline"
                  >
                    {testCase.title}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Badge value={testCase.priority} />
                </td>
                <td className="px-4 py-3">{testCase.test_type}</td>
                <td className="px-4 py-3">
                  <Badge value={testCase.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}