"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/projects", label: "Projects" },
];

export default function NavLinks() {
  // The address of the page the visitor is on, such as /projects
  const pathname = usePathname();

  return (
    <>
      {links.map((link) => {
        const isCurrent = pathname.startsWith(link.href);

        return (
          < Link
            key={link.href}
            href={link.href}
            aria-current={isCurrent ? "true" : undefined}
            className={`flex h-14 items-center border-b-3 px-2 text-sm sm:px-3 ${
              isCurrent
                ? "border-green-700 font-semibold text-green-800"
                : "border-transparent font-medium text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}