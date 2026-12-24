import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { deadlines, programs, requirements } from "@/db/schema";
import { requireUser } from "@/lib/auth-guard";
import { formatVnd } from "@/lib/currency";
import { Navbar } from "@/components/Navbar";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Coins,
  ExternalLink,
  Plus,
  UserCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

function daysUntil(dateStr: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export default async function DashboardPage() {
  const user = await requireUser();

  const allPrograms = await db.select().from(programs);
  const allDeadlines = await db
    .select()
    .from(deadlines)
    .orderBy(asc(deadlines.dueDate));
  const allRequirements = await db.select().from(requirements);

  const programMap = new Map(allPrograms.map((p) => [p.id, p]));

  const totalFeesVnd = allPrograms.reduce(
    (sum, p) => sum + (p.applicationFeeVnd ?? 0),
    0
  );

  const inProgressCount = allPrograms.filter(
    (p) => p.status === "In Progress" || p.status === "Researching"
  ).length;
  const submittedCount = allPrograms.filter((p) =>
    ["Submitted", "Interview", "Accepted"].includes(p.status)
  ).length;

  const upcomingDeadlines = allDeadlines
    .filter((d) => !d.isCompleted)
    .map((d) => ({
      ...d,
      program: programMap.get(d.programId),
      daysLeft: daysUntil(d.dueDate),
    }))
    .filter((d) => d.program && (d.daysLeft === null || d.daysLeft >= -7))
    .slice(0, 8);

  const pendingRequirements = allRequirements
    .filter((r) => r.status !== "Ready" && r.status !== "Submitted")
    .map((r) => ({
      ...r,
      program: programMap.get(r.programId),
    }))
    .filter((r) => r.program)
    .slice(0, 8);

  const supervisorsNeeded = allPrograms.filter(
    (p) =>
      p.contactSupervisorRequired &&
      (p.supervisorContacted === "Not Yet" || p.supervisorContacted === "Emailed")
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} active="dashboard" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Application Dashboard
            </h1>
            <p className="text-sm text-slate-500">
              Track your postgraduate deadlines, fees in VND, supervisors, and
              requirements.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/calendar"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium px-3.5 py-2 transition"
            >
              <CalendarDays className="w-4 h-4" />
              Schedule Calendar
            </Link>
            <Link
              href="/programs/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-4 py-2 transition"
            >
              <Plus className="w-4 h-4" />
              Add Program
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Total Programs
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-1">
              {allPrograms.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {inProgressCount} active · {submittedCount} submitted+
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Upcoming Deadlines
            </p>
            <p className="text-3xl font-bold text-rose-600 mt-1">
              {upcomingDeadlines.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Next:{" "}
              {upcomingDeadlines[0]
                ? `${upcomingDeadlines[0].dueDate}`
                : "None scheduled"}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-teal-600" /> Total App Fees
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {formatVnd(totalFeesVnd)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Auto-converted from all currencies
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-amber-600" /> Supervisors
            </p>
            <p className="text-3xl font-bold text-amber-600 mt-1">
              {supervisorsNeeded.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Need outreach / awaiting reply
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Deadlines */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                Upcoming Deadlines
              </h2>
              <Link
                href="/calendar"
                className="text-xs font-medium text-teal-600 hover:text-teal-700 inline-flex items-center gap-1"
              >
                Open Calendar <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="text-sm text-slate-500 py-8 text-center">
                No upcoming deadlines yet.{" "}
                <Link href="/programs/new" className="text-teal-600 underline">
                  Add your first program
                </Link>
                .
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {upcomingDeadlines.map((d) => (
                  <li
                    key={d.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/programs/${d.programId}`}
                        className="font-medium text-sm text-slate-900 hover:text-teal-700 truncate block"
                      >
                        <span className="inline-block text-[11px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 mr-1.5">
                          {d.program?.countryCode}
                        </span>
                        {d.program?.universityName} — {d.program?.programName}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {d.label} · {d.dueDate}
                      </p>
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      {d.daysLeft !== null && (
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            d.daysLeft <= 7
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : d.daysLeft <= 30
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {d.daysLeft < 0
                            ? `${Math.abs(d.daysLeft)}d ago`
                            : d.daysLeft === 0
                            ? "Today"
                            : `${d.daysLeft}d left`}
                        </span>
                      )}
                      {d.program?.portalUrl && (
                        <a
                          href={d.program.portalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-400 hover:text-slate-700"
                          title="Open portal"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Pending Requirements */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600" />
                Pending Requirements
              </h2>
              <Link
                href="/programs"
                className="text-xs font-medium text-teal-600 hover:text-teal-700 inline-flex items-center gap-1"
              >
                All Programs <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {pendingRequirements.length === 0 ? (
              <div className="text-sm text-slate-500 py-8 text-center">
                No pending requirements right now.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {pendingRequirements.map((r) => (
                  <li
                    key={r.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/programs/${r.programId}`}
                        className="font-medium text-sm text-slate-900 hover:text-teal-700 truncate block"
                      >
                        {r.title}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {r.program?.universityName} · {r.category}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${
                        r.status === "Drafting"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {r.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
