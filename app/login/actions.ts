"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// What the form gets back when something goes wrong
export type AuthState = { error: string } | null;

// After login, open the invitation the person came from, or else the dashboard.
// Any other address is ignored, so a bad link can't send people to another site.
function getNextPage(formData: FormData) {
  const next = String(formData.get("next") ?? "");
  return /^\/invite\/[0-9a-f-]{36}$/.test(next) ? next : "/dashboard";
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  redirect(getNextPage(formData));
}

// The demo login is public on purpose. The database only lets it look.
export async function loginAsDemo(): Promise<AuthState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: "demo@example.com",
    password: "greenlight-demo",
  });

  if (error) {
    console.error("loginAsDemo failed:", error.message);
    return { error: "The demo is not available right now. Please try again later." };
  }

  redirect("/dashboard");
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!fullName || !email || !password) {
    return { error: "Fill in your name, email, and password." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (error) {
    return { error: error.message };
  }

  // No session means Supabase is still waiting for email confirmation
  if (!data.session) {
    return { error: "Account created, but you need to confirm your email before logging in." };
  }

  redirect(getNextPage(formData));
}

export async function logout() {
  const supabase = await createClient();
  // "local" ends only this session, so other demo visitors stay logged in
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}