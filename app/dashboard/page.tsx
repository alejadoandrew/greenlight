import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import LatestRuns from "./latest-runs";
import OpenDefects from "./open-defects";

async function DashboardDetails() {
  // Wait for a real visitor, because each user sees different numbers
  await connection();

  return (
    <>
      <h2 className="text-xl font-semibold">Open defects by severity</h2>
      <p className="text-sm text-zinc-600">Counts every defect that is not closed.</p>
      <Suspense fallback={<p>Loading open defects...</p>}>
        <OpenDefects />
      </Suspense>

      <h2 className="text-xl font-semibold">Latest test runs</h2>
      <Suspense fallback={<p>Loading latest test runs...</p>}>
        <LatestRuns />
      </Suspense>
    </>
  );
}

export default function DashboardPage() {
  return (
    <main className="flex-1 space-y-4 bg-zinc-50 p-6 text-zinc-900">
      < Link href="/projects" className="text-sm text-green-800 underline">
        Go to projects
      </Link>
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <Suspense fallback={<p>Loading dashboard...</p>}>
        <DashboardDetails />
      </Suspense>
    </main>
  );
}