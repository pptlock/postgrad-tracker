import Link from "next/link";
import { signOut } from "@/auth";
import type { CurrentUser } from "@/lib/auth-guard";
import {
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Users,
} from "lucide-react";

export function Navbar({
  user,
  active,
}: {
  user: CurrentUser;
  active: "dashboard" | "programs" | "calendar" | "recommenders";
}) {
  const navItems = [
    {
      href: "/",
      key: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      href: "/programs",
      key: "programs",
      label: "Applications",
      icon: ListChecks,
    },
    {
      href: "/calendar",
      key: "calendar",
      label: "Schedule Calendar",
      icon: CalendarDays,
    },
    {
      href: "/recommenders",
      key: "recommenders",
      label: "Recommenders",
      icon: Users,
    },
  ] as const;

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-semibold text-slate-900 tracking-tight hidden sm:inline">
              Postgrad Tracker
            </span>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-teal-50 text-teal-700"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user.isDevBypass ? (
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              Local Dev Mode
            </span>
          ) : (
            <>
              <span className="text-xs text-slate-500 hidden sm:inline">
                {user.email}
              </span>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/login" });
                }}
              >
                <button
                  type="submit"
                  title="Sign out"
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
