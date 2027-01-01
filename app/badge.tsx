// One color for each value. The word is always shown, so color is never the only clue.
const colors: Record<string, string> = {
  // Severity and priority
  critical: "bg-red-800 text-white",
  high: "bg-orange-300 text-orange-950",
  medium: "bg-amber-100 text-amber-900",
  low: "bg-zinc-200 text-zinc-700",

  // Test results
  passed: "bg-green-100 text-green-900",
  failed: "bg-red-100 text-red-800",
  blocked: "bg-purple-100 text-purple-900",

  // Test runs and defects
  in_progress: "bg-blue-100 text-blue-900",
  completed: "bg-green-100 text-green-900",
  open: "bg-red-100 text-red-800",
  ready_for_retest: "bg-violet-100 text-violet-900",
  closed: "bg-green-100 text-green-900",
  reopened: "bg-orange-100 text-orange-900",
};

// Any value that is not in the list, such as "draft", is gray
const defaultColor = "bg-zinc-100 text-zinc-700";

// Also used by the result dropdown on the test run page
export function getColor(value: string) {
  return colors[value] ?? defaultColor;
}

export default function Badge({ value }: { value: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-medium whitespace-nowrap first-letter:uppercase ${getColor(value)}`}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}