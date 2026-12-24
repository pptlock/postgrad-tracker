import Link from "next/link";
import { db } from "@/db";
import { programs, recRequests, recommenders } from "@/db/schema";
import {
  createRecommenderAction,
  deleteRecommenderAction,
} from "@/app/actions";
import { Navbar } from "@/components/Navbar";
import { requireUser } from "@/lib/auth-guard";
import { Plus, Trash2, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function RecommendersPage() {
  const user = await requireUser();

  const allRecommenders = await db.select().from(recommenders);
  const allRequests = await db.select().from(recRequests);
  const allPrograms = await db.select().from(programs);

  const programMap = new Map(allPrograms.map((p) => [p.id, p]));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} active="recommenders" />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-teal-600" />
            Recommenders
          </h1>
          <p className="text-sm text-slate-500">
            Track professors and supervisors writing your letters across all
            programs.
          </p>
        </div>

        {/* Add Recommender */}
        <form
          action={createRecommenderAction}
          className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
        >
          <input
            name="name"
            required
            placeholder="Name (e.g., Prof. Nguyen)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            name="title"
            placeholder="Title / University"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            name="relationship"
            placeholder="e.g., Thesis Advisor"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-4 py-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </form>

        {/* List */}
        {allRecommenders.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
            No recommenders added yet. Add your professors above, then assign
            them on any program page.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allRecommenders.map((rec) => {
              const reqs = allRequests.filter(
                (r) => r.recommenderId === rec.id
              );
              return (
                <div
                  key={rec.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-semibold text-slate-900">
                        {rec.name}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {[rec.title, rec.relationship, rec.email]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <form
                      action={deleteRecommenderAction.bind(null, rec.id)}
                    >
                      <button
                        type="submit"
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        title="Delete recommender"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </form>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    {reqs.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        Not assigned to any program yet.
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {reqs.map((rr) => {
                          const p = programMap.get(rr.programId);
                          return (
                            <li
                              key={rr.id}
                              className="flex items-center justify-between text-xs"
                            >
                              <Link
                                href={`/programs/${rr.programId}`}
                                className="text-slate-700 hover:text-teal-700 font-medium truncate"
                              >
                                {p?.universityName} — {p?.programName}
                              </Link>
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium shrink-0">
                                {rr.status}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
