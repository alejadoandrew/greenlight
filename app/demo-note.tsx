import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Tells people on the demo account why their changes are refused
export default async function DemoNote() {
  // Wait for a real visitor, because only the demo account sees this note
  await connection();

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();

  if (!auth) {
    return null;
  }

  const { data: isDemo, error } = await supabase.rpc("is_demo_account");

  if (error) {
    console.error("Checking the demo account failed:", error.message);
    return null;
  }

  if (!isDemo) {
    return null;
  }

  return (
    <p role="status" className="bg-amber-100 px-6 py-3 text-sm text-amber-950">
      You are using the demo account. You can look at everything, but changes are not
      saved. To create your own projects, log out and sign up for an account.
    </p>
  );
}