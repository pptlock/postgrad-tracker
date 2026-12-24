import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  deadlines,
  programs,
  recRequests,
  recommenders,
  requirements,
  REC_STATUSES,
  REQUIREMENT_CATEGORIES,
  REQUIREMENT_STATUSES,
} from "@/db/schema";
import {
  addDeadlineAction,
  addRequirementAction,
  assignRecommenderAction,
  deleteDeadlineAction,
  deleteProgramAction,
  deleteRecRequestAction,
  deleteRequirementAction,
  toggleDeadlineAction,
  updateProgramAction,
  updateRecRequestStatusAction,
  updateRequirementStatusAction,
} from "@/app/actions";
import { Navbar } from "@/components/Navbar";
import { ProgramForm } from "@/components/ProgramForm";
import { requireUser } from "@/lib/auth-guard";
import { getVndRates } from "@/lib/currency";
import {
  ArrowLeft,
  CalendarPlus,
  CheckSquare,
  ExternalLink,
  Trash2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const programId = Number(id);
  if (!Number.isInteger(programId)) notFound();

  const [program] = await db
    .select()
    .from(programs)
    .where(eq(programs.id, programId));

  if (!program) notFound();

  const programDeadlines = await db
    .select()
    .from(deadlines)
    .where(eq(deadlines.programId, programId))
    .orderBy(asc(deadlines.dueDate));

  const programRequirements = await db
    .select()
    .from(requirements)
    .where(eq(requirements.programId, programId));

  const allRecommenders = await db.select().from(recommenders);
  const programRecRequests = await db
    .select()
    .from(recRequests)
    .where(eq(recRequests.programId, programId));

  const recommenderMap = new Map(allRecommenders.map((r) => [r.id, r]));
  const { ratesToVnd, source } = await getVndRates();

  const boundUpdateProgram = updateProgramAction.bind(null, programId);
  const boundDeleteProgram = deleteProgramAction.bind(null, programId);
  const boundAddDeadline = addDeadlineAction.bind(null, programId);
  const boundAddRequirement = addRequirementAction.bind(null, programId);
  const boundAssignRec = assignRecommenderAction.bind(null, programId);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} active="programs" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/programs"
              className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Applications
            </Link>
            <h1 className="text-2xl font-bold text-slate-900">
              <span className="inline-block text-sm font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800 mr-2">
                {program.countryCode}
              </span>
              {program.universityName} — {program.programName}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-slate-500">
              <span>{program.degreeType}</span>
              <span>· {program.intake}</span>
              {program.programUrl && (
                <a
                  href={program.programUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-teal-600 hover:underline"
                >
                  Webpage <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {program.portalUrl && (
                <a
                  href={program.portalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-slate-700 hover:underline"
                >
                  Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <form action={boundDeleteProgram}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-medium px-3.5 py-2 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Delete Program
            </button>
          </form>
        </div>

        {/* Deadlines & Requirements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Deadlines */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <CalendarPlus className="w-4 h-4 text-rose-500" />
              Deadlines (Rounds)
            </h2>

            {programDeadlines.length === 0 ? (
              <p className="text-sm text-slate-500">No deadlines added yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {programDeadlines.map((d) => (
                  <li
                    key={d.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <form
                      action={toggleDeadlineAction.bind(
                        null,
                        d.id,
                        programId,
                        !d.isCompleted
                      )}
                      className="flex items-center gap-2.5"
                    >
                      <button
                        type="submit"
                        className={`w-5 h-5 rounded border flex items-center justify-center text-xs cursor-pointer ${
                          d.isCompleted
                            ? "bg-teal-600 border-teal-600 text-white"
                            : "border-slate-300 text-transparent hover:border-teal-500"
                        }`}
                      >
                        ✓
                      </button>
                      <div>
                        <span
                          className={`text-sm font-medium ${
                            d.isCompleted
                              ? "line-through text-slate-400"
                              : "text-slate-900"
                          }`}
                        >
                          {d.dueDate} — {d.label}
                        </span>
                        {d.timezone && (
                          <span className="text-xs text-slate-400 ml-1.5">
                            ({d.timezone})
                          </span>
                        )}
                      </div>
                    </form>

                    <form
                      action={deleteDeadlineAction.bind(null, d.id, programId)}
                    >
                      <button
                        type="submit"
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        title="Delete deadline"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            )}

            <form
              action={boundAddDeadline}
              className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2"
            >
              <input
                name="label"
                required
                placeholder="e.g., Scholarship Round"
                className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
              />
              <input
                name="dueDate"
                type="date"
                required
                className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-3 py-1.5 cursor-pointer"
              >
                + Add Deadline
              </button>
            </form>
          </div>

          {/* Recommenders */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Recommenders for this Program
              </h2>
              <Link
                href="/recommenders"
                className="text-xs font-medium text-teal-600 hover:underline"
              >
                Manage All Recommenders
              </Link>
            </div>

            {programRecRequests.length === 0 ? (
              <p className="text-sm text-slate-500">
                No recommenders assigned yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {programRecRequests.map((rr) => {
                  const rec = recommenderMap.get(rr.recommenderId);
                  return (
                    <li
                      key={rr.id}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {rec?.name ?? "Unknown"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {rec?.email} {rr.dueDate ? `· Due ${rr.dueDate}` : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {REC_STATUSES.map((st) => (
                          <form
                            key={st}
                            action={updateRecRequestStatusAction.bind(
                              null,
                              rr.id,
                              programId,
                              st
                            )}
                          >
                            <button
                              type="submit"
                              className={`text-[11px] px-2 py-0.5 rounded-full cursor-pointer transition ${
                                rr.status === st
                                  ? "bg-teal-600 text-white font-semibold"
                                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              {st}
                            </button>
                          </form>
                        ))}
                        <form
                          action={deleteRecRequestAction.bind(
                            null,
                            rr.id,
                            programId
                          )}
                        >
                          <button
                            type="submit"
                            className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {allRecommenders.length > 0 ? (
              <form
                action={boundAssignRec}
                className="pt-3 border-t border-slate-100 flex flex-wrap gap-2"
              >
                <select
                  name="recommenderId"
                  required
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm bg-white"
                >
                  {allRecommenders.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <input
                  name="dueDate"
                  type="date"
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-3 py-1.5 cursor-pointer"
                >
                  Assign
                </button>
              </form>
            ) : (
              <p className="text-xs text-slate-400">
                Add professors on the{" "}
                <Link href="/recommenders" className="text-teal-600 underline">
                  Recommenders
                </Link>{" "}
                page first.
              </p>
            )}
          </div>
        </div>

        {/* Requirements Checklist */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-teal-600" />
            Requirements Checklist
          </h2>

          {programRequirements.length === 0 ? (
            <p className="text-sm text-slate-500">
              No requirements added yet. Add IELTS, Personal Statement, CV,
              Transcripts, etc. below.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {programRequirements.map((req) => (
                <li
                  key={req.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {req.category}
                      </span>
                      <span className="text-sm font-medium text-slate-900">
                        {req.title}
                      </span>
                      {req.documentUrl && (
                        <a
                          href={req.documentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-teal-600 hover:underline inline-flex items-center gap-0.5"
                        >
                          Doc <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    {req.notes && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        {req.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {REQUIREMENT_STATUSES.map((st) => (
                      <form
                        key={st}
                        action={updateRequirementStatusAction.bind(
                          null,
                          req.id,
                          programId,
                          st
                        )}
                      >
                        <button
                          type="submit"
                          className={`text-xs px-2.5 py-1 rounded-full cursor-pointer transition ${
                            req.status === st
                              ? st === "Ready" || st === "Submitted"
                                ? "bg-teal-600 text-white font-semibold"
                                : "bg-slate-900 text-white font-semibold"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {st}
                        </button>
                      </form>
                    ))}
                    <form
                      action={deleteRequirementAction.bind(
                        null,
                        req.id,
                        programId
                      )}
                    >
                      <button
                        type="submit"
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form
            action={boundAddRequirement}
            className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-2"
          >
            <select
              name="category"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {REQUIREMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              name="title"
              required
              placeholder="e.g., IELTS Academic min 7.0"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <button
              type="submit"
              className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-4 py-2 cursor-pointer"
            >
              + Add Requirement
            </button>
          </form>
        </div>

        {/* Full Program Edit Form */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-3">
            Edit Program Info & Costs
          </h2>
          <ProgramForm
            action={boundUpdateProgram}
            ratesToVnd={ratesToVnd}
            ratesSource={source}
            initial={program}
            submitLabel="Save Changes"
          />
        </div>
      </main>
    </div>
  );
}
