import { createClient } from "@/lib/supabase/server";
import { SEVERITIES } from "@/app/projects/[id]/defects/options";

export default async function OpenDefects() {
  const supabase = await createClient();

  // Every defect that is not closed, in projects that are not archived
  const { data: defects, error } = await supabase
    .from("defects")
    .select("severity, projects!inner(archived_at)")
    .neq("status", "closed")
    .is("projects.archived_at", null);

  if (error) {
    console.error("Loading open defects failed:", error.message);
    return <p role="alert">The open defects could not be loaded.</p>;
  }

  // Count the defects for each severity, most serious first
  const counts = SEVERITIES.toReversed().map((severity) => ({
    severity,
    total: defects.filter((defect) => defect.severity === severity).length,
  }));

  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {counts.map((count) => (
        <div key={count.severity} className="rounded-lg border border-zinc-200 bg-white p-4">
          <dt className="text-sm text-zinc-600 capitalize">{count.severity}</dt>
          <dd className="text-3xl font-semibold">{count.total}</dd>
        </div>
      ))}
    </dl>
  );
}