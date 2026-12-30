"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cleanDrafts, draftTestCases, type DraftTestCase } from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";

// What the form gets back after each request
export type DraftState = {
  error: string | null;
  requirement: string;
  drafts: DraftTestCase[];
  requestsLeft: number | null;
} | null;

export async function draftFromRequirement(
  _prev: DraftState,
  formData: FormData,
): Promise<DraftState> {
  const requirement = String(formData.get("requirement") ?? "").trim();
  const failed = (error: string, requestsLeft: number | null = null): DraftState => ({
    error,
    requirement,
    drafts: [],
    requestsLeft,
  });

  if (requirement.length < 20 || requirement.length > 4000) {
    return failed("Enter a requirement of 20 to 4,000 characters.");
  }

  const supabase = await createClient();

  // Count this request in the database before calling Gemini
  const { data: requestsLeft, error } = await supabase.rpc("claim_ai_request");

  if (error) {
    console.error("claim_ai_request failed:", error.message);
    return failed("Your AI limit could not be checked. Please try again.");
  }

  if (requestsLeft === null) {
    return failed("You have no AI requests left today, or your account is not approved for AI drafts.");
  }

  try {
    const drafts = await draftTestCases(requirement);
    return { error: null, requirement, drafts, requestsLeft };
  } catch (cause) {
    console.error("draftTestCases failed:", cause instanceof Error ? cause.message : cause);
    return failed("The AI could not draft test cases. Please try again in a minute.", requestsLeft);
  }
}

// What the save form gets back when something goes wrong
export type SaveState = { error: string; picked: string[] } | null;

export async function saveDrafts(
  projectId: string,
  _prev: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const picked = formData.getAll("picked").map(String);

  // The browser sent these drafts back, so check them again before saving
  let drafts: DraftTestCase[] = [];
  try {
    drafts = cleanDrafts({ test_cases: picked.map((draft) => JSON.parse(draft)) });
  } catch {
    return { error: "The drafts could not be read. Please draft them again.", picked };
  }

  if (drafts.length === 0) {
    return { error: "Tick at least one draft to save.", picked };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("save_draft_test_cases", {
    p_project_id: projectId,
    p_drafts: drafts,
  });

  if (error) {
    console.error("saveDrafts failed:", error.message);
    return { error: "The test cases could not be saved. Please try again.", picked };
  }

  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}`);
}