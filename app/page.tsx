import Link from "next/link";

const features = [
  {
    title: "Test cases",
    text: "Write test cases with preconditions, steps, and expected results.",
  },
  {
    title: "Test runs",
    text: "Run your test cases against a build and record what passed or failed.",
  },
  {
    title: "Defects",
    text: "Report a defect from a failed result and follow it on a Kanban board.",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10 text-zinc-900 sm:px-6">
      <div className="w-full max-w-4xl">
        <p className="text-sm font-medium text-green-800">QA and test management</p>
        <h1 className="mt-2 flex items-center gap-3 text-4xl font-semibold sm:text-5xl">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-800"
          >
            <span className="size-4 rounded-full bg-green-300" />
          </span>
          Greenlight
        </h1>
        <p className="mt-4 max-w-xl text-lg text-zinc-600">
          Plan test cases, record test runs, and track defects in one place, so
          you know when a release is ready to go.
        </p>

        < Link
          href="/login"
          className="mt-6 flex h-12 items-center justify-center rounded-lg bg-green-700 px-5 font-medium text-white hover:bg-green-800 sm:inline-flex"
        >
          Log in or sign up
        </Link>

        <ul className="mt-10 grid gap-3 sm:grid-cols-3 sm:gap-4">
          {features.map((feature) => (
            <li
              key={feature.title}
              className="rounded-xl border border-zinc-200 bg-white p-4"
            >
              <h2 className="font-medium">{feature.title}</h2>
              <p className="mt-1 text-sm text-zinc-600">{feature.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}