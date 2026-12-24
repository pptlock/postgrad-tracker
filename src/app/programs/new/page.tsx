import Link from "next/link";
import { createProgramAction } from "@/app/actions";
import { Navbar } from "@/components/Navbar";
import { ProgramForm } from "@/components/ProgramForm";
import { requireUser } from "@/lib/auth-guard";
import { getVndRates } from "@/lib/currency";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewProgramPage() {
  const user = await requireUser();
  const { ratesToVnd, source } = await getVndRates();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} active="programs" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <Link
            href="/programs"
            className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Applications
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            Add Postgraduate Program
          </h1>
        </div>

        <ProgramForm
          action={createProgramAction}
          ratesToVnd={ratesToVnd}
          ratesSource={source}
          submitLabel="Create Program"
        />
      </main>
    </div>
  );
}
