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
    <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-200 text-zinc-600">
          <tr>
            <th className="p-3">ID</th>
            <th className="p-3">Title</th>
            <th className="p-3">Severity</th>
            <th className="p-3">Priority</th>
            <th className="p-3">Status</th>
            <th className="p-3">Reported by</th>
          </tr>
        </thead>
        <tbody>
          {defects.map((defect) => (
            <tr key={defect.id} className="border-b border-zinc-100 last:border-0">
              <td className="whitespace-nowrap p-3 font-mono">BUG-{defect.ref_no}</td>
              <td className="p-3">{defect.title}</td>
              <td className="p-3">{defect.severity}</td>
              <td className="p-3">{defect.priority}</td>
              <td className="p-3">{defect.status.replaceAll("_", " ")}</td>
              <td className="p-3">{defect.profiles?.full_name || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}