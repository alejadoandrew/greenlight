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
    <main className="flex flex-1 items-center justify-center bg-zinc-50 p-6 text-zinc-900">
      <div className="w-full max-w-4xl">
        <p className="text-sm font-medium text-green-800">QA and test management</p>
        <h1 className="mt-2 text-4xl font-semibold">Greenlight</h1>
        <p className="mt-4 max-w-xl text-lg text-zinc-600">
          Plan test cases, record test runs, and track defects in one place, so
          you know when a release is ready to go.
        </p>

        < Link
          href="/login"
          className="mt-6 inline-block rounded-md bg-green-700 px-5 py-2 font-medium text-white hover:bg-green-800"
        >
          Log in or sign up
        </Link>

        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {features.map((feature) => (
            <li
              key={feature.title}
              className="rounded-lg border border-zinc-200 bg-white p-4"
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