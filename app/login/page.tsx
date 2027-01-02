"use client";

import { Suspense, useActionState, useState } from "react";
import { login, loginAsDemo, signUp } from "./actions";
import InviteNote from "./invite-note";

const inputStyle =
  "mt-1 w-full rounded-lg border border-zinc-400 bg-white px-3 py-2.5 text-base text-zinc-900";

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [loginState, loginAction, loginPending] = useActionState(login, null);
  const [signUpState, signUpAction, signUpPending] = useActionState(signUp, null);
  const [demoState, demoAction, demoPending] = useActionState(loginAsDemo, null);

  const state = isSignUp ? signUpState : loginState;
  const pending = loginPending || signUpPending || demoPending;

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10 text-zinc-900">
      <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-800"
        >
          <span className="size-4 rounded-full bg-green-300" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold">
          {isSignUp ? "Create your account" : "Log in to Greenlight"}
        </h1>

        <form action={isSignUp ? signUpAction : loginAction} className="mt-6 space-y-4">
          <Suspense>
            <InviteNote />
          </Suspense>

          {isSignUp && (
            <label className="block text-sm font-medium">
              Full name
              < input
                name="full_name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
                className={inputStyle}
              />
            </label>
          )}

          <label className="block text-sm font-medium">
            Email
            < input
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className={inputStyle}
            />
          </label>

          <label className="block text-sm font-medium">
            Password
            < input
              name="password"
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              required
              className={inputStyle}
            />
          </label>

          {state?.error && (
            <p role="alert" className="text-sm text-red-700">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full h-11 rounded-lg bg-green-700 px-4 font-medium text-white hover:bg-green-800 disabled:opacity-60"
          >
            {pending ? "Please wait..." : isSignUp ? "Sign up" : "Log in"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setIsSignUp(!isSignUp)}
          className="mt-2 h-11 text-sm text-green-800 underline"
        >
          {isSignUp ? "Already have an account? Log in" : "New here? Create an account"}
        </button>

        <form action={demoAction} className="mt-4 space-y-2 border-t border-zinc-200 pt-6">
          <button
            type="submit"
            disabled={pending}
            className="h-11 w-full rounded-lg border border-green-700 px-4 font-medium text-green-800 hover:bg-green-50 disabled:opacity-60"
          >
            {demoPending ? "Opening the demo..." : "Try the demo"}
          </button>
          <p className="text-sm text-zinc-600">
            Look around a sample project. No account needed.
          </p>
          {demoState?.error && (
            <p role="alert" className="text-sm text-red-700">
              {demoState.error}
            </p>
          )}
        </form>
      </div>
    </main>
  );
}