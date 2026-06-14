"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/login/actions";

const LINKS = [
  { href: "/", label: "Today", icon: "☀️" },
  { href: "/goals", label: "Goals", icon: "🎯" },
  { href: "/journal", label: "Journal", icon: "📖" },
  { href: "/affirmations", label: "Affirmations", icon: "💬" },
  { href: "/dashboard", label: "Progress", icon: "📈" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-56 md:flex-col md:border-r md:border-slate-200 md:bg-white">
        <div className="px-6 py-5">
          <span className="text-2xl font-bold tracking-tight text-indigo-700">
            Adugu
          </span>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {LINKS.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span aria-hidden>{l.icon}</span>
                {l.label}
              </Link>
            );
          })}
        </nav>
        <form action={signOut} className="p-3">
          <button className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-500 hover:bg-slate-100">
            Sign out
          </button>
        </form>
      </aside>

      {/* Mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-slate-200 bg-white md:hidden">
        {LINKS.map((l) => {
          const active =
            l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${
                active ? "text-indigo-700" : "text-slate-500"
              }`}
            >
              <span className="text-lg" aria-hidden>
                {l.icon}
              </span>
              {l.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
