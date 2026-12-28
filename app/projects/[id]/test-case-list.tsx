import Link from "next/link";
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
    <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 text-zinc-600">
          <tr>
            <th className="p-3">ID</th>
            <th className="p-3">Title</th>
            <th className="p-3">Priority</th>
            <th className="p-3">Type</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {testCases.map((testCase) => (
            <tr key={testCase.id} className="border-b border-zinc-100 last:border-0">
              <td className="whitespace-nowrap p-3 font-mono">TC-{testCase.ref_no}</td>
                            <td className="p-3">
                < Link
                  href={`/projects/${projectId}/test-cases/${testCase.id}`}
                  className="text-green-800 underline"
                >
                  {testCase.title}
                </Link>
              </td>
              <td className="p-3">{testCase.priority}</td>
              <td className="p-3">{testCase.test_type}</td>
              <td className="p-3">{testCase.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}