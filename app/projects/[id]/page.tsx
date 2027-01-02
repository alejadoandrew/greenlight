import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getProjectRole } from "@/lib/project-role";
import { createClient } from "@/lib/supabase/server";
import TestCaseList from "./test-case-list";
import NewTestCasePanel from "./new-test-case-panel";
import TestRunList from "./test-run-list";
import DefectList from "./defect-list";
import MemberList from "./team/member-list";
import InvitePanel from "./team/invite-panel";

type ProjectPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
};

const TABS = [
  { id: "cases", label: "Test cases" },
  { id: "runs", label: "Test runs" },
  { id: "defects", label: "Defects" },
  { id: "team", label: "Team" },
];

// The green button that links to another page
const buttonStyle =
  "inline-flex h-11 items-center rounded-lg bg-green-700 px-4 font-medium text-white hover:bg-green-800";

async function ProjectDetails({ params, searchParams }: ProjectPageProps) {
  // Wait for a real visitor, because access depends on who is logged in
  await connection();
  const { id } = await params;
  const { tab } = await searchParams;

  // Open the first tab when the address has no tab, or one that does not exist
  const currentTab = TABS.find((option) => option.id === tab) ?? TABS[0];

  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects")
    .select("name, description")
    .eq("id", id)
    .is("archived_at", null)
    .maybeSingle();

  if (error) {
    console.error("Loading project failed:", error.message);
    return <p role="alert">This project could not be loaded.</p>;
  }

  if (!project) {
    return <p role="alert">Project not found.</p>;
  }

  const role = await getProjectRole(id);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold break-words">{project.name}</h1>
          {project.description && <p className="mt-1 text-zinc-600">{project.description}</p>}
        </div>
        {role === "lead" && (
          < Link
            href={`/projects/${id}/edit`}
            className="inline-flex h-11 items-center rounded-lg border border-zinc-300 bg-white px-4 font-medium hover:bg-zinc-50"
          >
            Edit project
          </Link>
        )}
      </div>

      <nav aria-label="Project" className="flex gap-5 border-b border-zinc-300">
        {TABS.map((option) => (
          < Link
            key={option.id}
            href={`/projects/${id}?tab=${option.id}`}
            aria-current={option === currentTab ? "page" : undefined}
            className={`flex h-12 items-center border-b-3 px-1 ${
              option === currentTab
                ? "border-green-700 font-semibold text-green-800"
                : "border-transparent font-medium text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {option.label}
          </Link>
        ))}
      </nav>

      {currentTab.id === "cases" && (
        <>
          <NewTestCasePanel projectId={id} />
          <Suspense fallback={<p>Loading test cases...</p>}>
            <TestCaseList projectId={id} />
          </Suspense>
        </>
      )}

      {currentTab.id === "runs" && (
        <>
          < Link href={`/projects/${id}/test-runs/new`} className={buttonStyle}>
            New test run
          </Link>
          <Suspense fallback={<p>Loading test runs...</p>}>
            <TestRunList projectId={id} />
          </Suspense>
        </>
      )}

      {currentTab.id === "defects" && (
        <>
          < Link href={`/projects/${id}/defects`} className={buttonStyle}>
            Open defect board
          </Link>
          <Suspense fallback={<p>Loading defects...</p>}>
            <DefectList projectId={id} />
          </Suspense>
        </>
      )}

      {currentTab.id === "team" && (
        <Suspense fallback={<p>Loading the team...</p>}>
          {role === "lead" && <InvitePanel projectId={id} />}
          <MemberList projectId={id} isLead={role === "lead"} />
        </Suspense>
      )}
    </>
  );
}

export default function ProjectPage({ params, searchParams }: ProjectPageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-6 text-zinc-900 sm:px-6">
      < Link href="/projects" className="text-sm text-green-800 underline">
        Back to projects
      </Link>

      <Suspense fallback={<p>Loading project...</p>}>
        <ProjectDetails params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}