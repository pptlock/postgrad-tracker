import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import {
  deadlines,
  programs,
  requirements,
  PROGRAM_STATUSES,
  DEGREE_TYPES,
} from "@/db/schema";
import { requireUser } from "@/lib/auth-guard";
import { formatOriginalCurrency, formatVnd } from "@/lib/currency";
import { Navbar } from "@/components/Navbar";
import { ExternalLink, Plus, Search } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; degree?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = params.q?.trim().toLowerCase() ?? "";
  const statusFilter = params.status ?? "ALL";
  const degreeFilter = params.degree ?? "ALL";

  const allPrograms = await db.select().from(programs);
  const allDeadlines = await db
    .select()
    .from(deadlines)
    .orderBy(asc(deadlines.dueDate));
  const allRequirements = await db.select().from(requirements);

  const filtered = allPrograms.filter((p) => {
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    if (degreeFilter !== "ALL" && p.degreeType !== degreeFilter) return false;
    if (
      q &&
      !`${p.universityName} ${p.programName} ${p.country}`
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });

  const totalFeesVnd = filtered.reduce(
    (sum, p) => sum + (p.applicationFeeVnd ?? 0),
    0
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} active="programs" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Applications ({filtered.length})
            </h1>
            <p className="text-sm text-slate-500">
              Total application fees shown:{" "}
              <span className="font-semibold text-slate-800">
                {formatVnd(totalFeesVnd)}
              </span>
            </p>
          </div>
          <Link
            href="/programs/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-4 py-2 transition self-start"
          >
            <Plus className="w-4 h-4" />
            Add Program
          </Link>
        </div>

        {/* Filters */}
        <form
          method="GET"
          className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center gap-3"
        >
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              name="q"
              defaultValue={params.q ?? ""}
              placeholder="Search university, program, or country..."
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <select
            name="status"
            defaultValue={statusFilter}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="ALL">All Statuses</option>
            {PROGRAM_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            name="degree"
            defaultValue={degreeFilter}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="ALL">All Degrees</option>
            {DEGREE_TYPES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 transition cursor-pointer"
          >
            Filter
          </button>
        </form>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <p className="text-slate-600 text-sm mb-4">
              No applications match your filters yet.
            </p>
            <Link
              href="/programs/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-4 py-2"
            >
              <Plus className="w-4 h-4" />
              Add Your First Program
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Program</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Next Deadline</th>
                    <th className="py-3 px-4">Checklist</th>
                    <th className="py-3 px-4">Supervisor</th>
                    <th className="py-3 px-4">Interview</th>
                    <th className="py-3 px-4">Fee (VND)</th>
                    <th className="py-3 px-4">Links</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((p) => {
                    const pDeadlines = allDeadlines.filter(
                      (d) => d.programId === p.id && !d.isCompleted
                    );
                    const nextDeadline = pDeadlines[0];
                    const pReqs = allRequirements.filter(
                      (r) => r.programId === p.id
                    );
                    const doneReqs = pReqs.filter(
                      (r) => r.status === "Ready" || r.status === "Submitted"
                    ).length;

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <Link
                            href={`/programs/${p.id}`}
                            className="font-semibold text-slate-900 hover:text-teal-700 block"
                          >
                            <span className="inline-block text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 mr-1.5">
                              {p.countryCode}
                            </span>
                            {p.universityName}
                          </Link>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {p.programName} · {p.degreeType}
                            {p.scholarshipName && (
                              <span className="ml-2 text-teal-700 font-medium">
                                ★ {p.scholarshipName}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-block text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          {nextDeadline ? (
                            <div>
                              <div className="font-medium text-slate-900">
                                {nextDeadline.dueDate}
                              </div>
                              <div className="text-slate-400">
                                {nextDeadline.label}
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {pReqs.length > 0 ? (
                            <span className="font-medium text-slate-700">
                              {doneReqs}/{pReqs.length} done
                            </span>
                          ) : (
                            <span className="text-slate-400">None</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {p.contactSupervisorRequired ? (
                            <span
                              className={`px-2 py-0.5 rounded-full font-medium ${
                                p.supervisorContacted === "Agreed"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              Yes ({p.supervisorContacted})
                            </span>
                          ) : (
                            <span className="text-slate-400">No</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {p.hasInterview ? (
                            <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 font-medium">
                              Yes{p.interviewDate ? ` · ${p.interviewDate}` : ""}
                            </span>
                          ) : (
                            <span className="text-slate-400">No</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {p.applicationFeeAmount != null ? (
                            <div>
                              <div className="font-semibold text-slate-900">
                                {formatVnd(p.applicationFeeVnd)}
                              </div>
                              <div className="text-slate-400">
                                {formatOriginalCurrency(
                                  p.applicationFeeAmount,
                                  p.applicationFeeCurrency
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2 text-xs">
                            {p.programUrl && (
                              <a
                                href={p.programUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-0.5 text-teal-600 hover:underline"
                              >
                                Web <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            {p.portalUrl && (
                              <a
                                href={p.portalUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-0.5 text-slate-600 hover:underline"
                              >
                                Portal <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
