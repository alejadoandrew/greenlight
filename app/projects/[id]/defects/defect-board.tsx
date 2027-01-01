import Link from "next/link";
import Badge from "@/app/badge";
import { createClient } from "@/lib/supabase/server";
import MoveDefectForm from "./move-defect-form";
import { DEFECT_STATUSES } from "./options";

type DefectBoardProps = { projectId: string; column?: string };

export default async function DefectBoard({ projectId, column }: DefectBoardProps) {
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
    cards: defects.filter((defect) => defect.status === status),
  }));

  // Phones show one column at a time. Start with the first one.
  const chosenStatus = DEFECT_STATUSES.find((status) => status === column) ?? DEFECT_STATUSES[0];

  return (
    <>
      {/* Phones and tablets: choose which column to see */}
      <nav aria-label="Choose a column" className="flex flex-wrap gap-2 lg:hidden">
        {columns.map(({ status, cards }) => (
          < Link
            key={status}
            href={`/projects/${projectId}/defects?column=${status}`}
            scroll={false}
            aria-current={status === chosenStatus ? "page" : undefined}
            className={`inline-block rounded-full border px-4 py-2.5 leading-5 font-medium first-letter:uppercase ${
              status === chosenStatus
                ? "border-green-800 bg-green-800 text-white"
                : "border-zinc-300 bg-white hover:bg-zinc-50"
            }`}
          >
            {status.replaceAll("_", " ")} ({cards.length})
          </Link>
        ))}
      </nav>

      {/* Computers: all columns side by side */}
      <div className="lg:flex lg:gap-3 lg:overflow-x-auto lg:pb-4">
        {columns.map(({ status, cards }) => (
          <section
            key={status}
            aria-labelledby={`column-${status}`}
            className={`space-y-3 rounded-xl bg-zinc-200/60 p-3 lg:block lg:min-w-56 lg:flex-1 ${
              status === chosenStatus ? "" : "hidden"
            }`}
          >
            <h2
              id={`column-${status}`}
              className="flex items-center justify-between font-semibold text-zinc-600"
            >
              <Badge value={status} />
              {cards.length}
            </h2>

            {cards.length === 0 && <p className="text-sm text-zinc-600">No defects.</p>}

            {cards.map((defect) => (
              <article
                key={defect.id}
                className="space-y-3 rounded-lg border border-zinc-200 bg-white p-3 text-sm"
              >
                <p className="font-mono text-zinc-600">BUG-{defect.ref_no}</p>
                <h3 className="text-base font-medium break-words">{defect.title}</h3>
                <div className="space-y-2 text-zinc-600">
                  <p className="flex items-center justify-between">
                    Severity <Badge value={defect.severity} />
                  </p>
                  <p className="flex items-center justify-between">
                    Priority <Badge value={defect.priority} />
                  </p>
                </div>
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
    </>
  );
}