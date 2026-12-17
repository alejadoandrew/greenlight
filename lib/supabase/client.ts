import { createBrowserClient } from "@supabase/ssr";

// Used in components that run in the browser (forms, buttons)
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}