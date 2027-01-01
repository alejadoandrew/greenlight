import Badge from "@/app/badge";
import { createClient } from "@/lib/supabase/server";

// Each defect has exactly one reporter
type Defect = {
  id: string;
  ref_no: number;
  title: string;
  severity: string;
  priority: string;
  status: string;
  profiles: { full_name: string } | null;
};

export default async function DefectList({ projectId }: { projectId: string }) {
  const supabase = await createClient();
  const { data: defects, error } = await supabase
    .from("defects")
    .select("id, ref_no, title, severity, priority, status, profiles!reported_by(full_name)")
    .eq("project_id", projectId)
    .order("ref_no", { ascending: false })
    .overrideTypes<Defect[], { merge: false }>();

  if (error) {
    console.error("Loading defects failed:", error.message);
    return <p role="alert">The defects could not be loaded.</p>;
  }

  if (defects.length === 0) {
    return <p className="text-zinc-600">No defects yet.</p>;
  }

  return (
    <>
      {/* Phones: one card for each defect */}
      <ul className="space-y-3 md:hidden">
        {defects.map((defect) => (
          <li key={defect.id} className="rounded-xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-sm text-zinc-600">BUG-{defect.ref_no}</span>
              <Badge value={defect.status} />
            </div>
            <p className="mt-2 font-medium break-words">{defect.title}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-zinc-600">
              Severity <Badge value={defect.severity} />
              Priority <Badge value={defect.priority} />
            </div>
            <p className="mt-3 text-sm text-zinc-600">
              Reported by {defect.profiles?.full_name || "-"}
            </p>
          </li>
        ))}
      </ul>

      {/* Computers: one table row for each defect */}
      <div className="hidden overflow-x-auto rounded-xl border border-zinc-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 text-zinc-600">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Severity</th>
              <th className="px-4 py-3 font-medium">Priority</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Reported by</th>
            </tr>
          </thead>
          <tbody>
            {defects.map((defect) => (
              <tr key={defect.id} className="border-b border-zinc-200 last:border-0">
                <td className="font-mono whitespace-nowrap px-4 py-3">BUG-{defect.ref_no}</td>
                <td className="px-4 py-3">{defect.title}</td>
                <td className="px-4 py-3">
                  <Badge value={defect.severity} />
                </td>
                <td className="px-4 py-3">
                  <Badge value={defect.priority} />
                </td>
                <td className="px-4 py-3">
                  <Badge value={defect.status} />
                </td>
                <td className="px-4 py-3">{defect.profiles?.full_name || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}