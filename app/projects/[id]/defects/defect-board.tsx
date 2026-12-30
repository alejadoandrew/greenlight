import { createClient } from "@/lib/supabase/server";
import MoveDefectForm from "./move-defect-form";
import { DEFECT_STATUSES } from "./options";

export default async function DefectBoard({ projectId }: { projectId: string }) {
  const supabase = await createClient();
  const { data: defects, error } = await supabase
    .from("defects")
    .select("id, ref_no, title, severity, priority, status")
    .eq("project_id", projectId)
    .order("ref_no", { ascending: false });

  if (error) {
    console.error("Loading defect board failed:", error.message);
    return <p role="alert">The defects could not be loaded.</p>;
  }

  // Build one column per status, each with its own defects
  const columns = DEFECT_STATUSES.map((status) => ({
    status,
    defects: defects.filter((defect) => defect.status === status),
  }));

  return (
    <div className="flex items-start gap-4 overflow-x-auto pb-4">
      {columns.map((column) => (
        <section
          key={column.status}
          aria-labelledby={`column-${column.status}`}
          className="w-64 shrink-0 space-y-3 rounded-lg bg-zinc-200 p-3"
        >
          <h2 id={`column-${column.status}`} className="font-semibold">
            {column.status.replaceAll("_", " ")} ({column.defects.length})
          </h2>

          {column.defects.length === 0 && <p className="text-sm text-zinc-600">No defects.</p>}

          {column.defects.map((defect) => (
            <article key={defect.id} className="space-y-2 rounded-md bg-white p-3 text-sm shadow-sm">
              <p className="font-mono text-zinc-600">BUG-{defect.ref_no}</p>
              <h3 className="font-medium break-words">{defect.title}</h3>
              <p className="text-zinc-600">
                Severity: {defect.severity} | Priority: {defect.priority}
              </p>
              <MoveDefectForm
                projectId={projectId}
                defectId={defect.id}
                refNo={defect.ref_no}
                status={defect.status}
              />
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}