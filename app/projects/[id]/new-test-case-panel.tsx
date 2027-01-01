"use client";

import { useState } from "react";
import Link from "next/link";
import NewTestCaseForm from "./new-test-case-form";

// Keeps the form hidden until someone clicks the button
export default function NewTestCasePanel({ projectId }: { projectId: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-11 items-center rounded-lg bg-green-700 px-4 font-medium text-white hover:bg-green-800"
        >
          {isOpen ? "Close form" : "New test case"}
        </button>
        < Link
          href={`/projects/${projectId}/draft-test-cases`}
          className="flex h-11 items-center rounded-lg border border-zinc-300 bg-white px-4 font-medium hover:bg-zinc-50"
        >
          Draft with AI
        </Link>
      </div>

      {isOpen && <NewTestCaseForm projectId={projectId} />}
    </div>
  );
}