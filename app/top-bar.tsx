import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { logout } from "./login/actions";
import NavLinks from "./nav-links";

// The menu at the top of every page, for people who are logged in
export default async function TopBar() {
  // Wait for a real visitor, because only logged-in people see the bar
  await connection();

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();

  if (!auth) {
    return null;
  }

  return (
    <header className="border-b border-zinc-200 bg-white">
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-7xl items-center gap-1 px-4 sm:px-6"
      >
        <span className="mr-1 flex items-center gap-2 sm:mr-4">
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-lg bg-green-800"
          >
            <span className="size-3 rounded-full bg-green-300" />
          </span>
          <span className="hidden text-lg font-semibold sm:inline">Greenlight</span>
        </span>

        <NavLinks />

        <form action={logout} className="ml-auto">
          <button
            type="submit"
            className="h-11 px-2 text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            Log out
          </button>
        </form>
      </nav>
    </header>
  );
}