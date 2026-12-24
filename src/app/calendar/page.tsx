import { db } from "@/db";
import { deadlines, programs } from "@/db/schema";
import { Navbar } from "@/components/Navbar";
import {
  ScheduleCalendar,
  type CalendarEvent,
} from "@/components/ScheduleCalendar";
import { requireUser } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const user = await requireUser();

  const allPrograms = await db.select().from(programs);
  const allDeadlines = await db.select().from(deadlines);

  const programMap = new Map(allPrograms.map((p) => [p.id, p]));
  const events: CalendarEvent[] = [];

  for (const p of allPrograms) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(p.openDate)) {
      events.push({
        id: `open-${p.id}`,
        programId: p.id,
        date: p.openDate,
        kind: "OPEN",
        universityName: p.universityName,
        programName: p.programName,
        degreeType: p.degreeType,
        countryCode: p.countryCode,
        label: "Application Opens",
      });
    }

    if (p.hasInterview && /^\d{4}-\d{2}-\d{2}$/.test(p.interviewDate)) {
      events.push({
        id: `interview-${p.id}`,
        programId: p.id,
        date: p.interviewDate,
        kind: "INTERVIEW",
        universityName: p.universityName,
        programName: p.programName,
        degreeType: p.degreeType,
        countryCode: p.countryCode,
        label: "Interview Round",
      });
    }
  }

  for (const d of allDeadlines) {
    const p = programMap.get(d.programId);
    if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(d.dueDate)) continue;
    events.push({
      id: `close-${d.id}`,
      programId: p.id,
      date: d.dueDate,
      kind: "CLOSE",
      universityName: p.universityName,
      programName: p.programName,
      degreeType: p.degreeType,
      countryCode: p.countryCode,
      label: d.label,
    });
  }

  // Default to the month of the earliest upcoming event, or current month
  const now = new Date();
  let initialYear = now.getFullYear();
  let initialMonth = now.getMonth();

  if (events.length > 0) {
    const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
    const [y, m] = sorted[0].date.split("-").map(Number);
    if (y && m) {
      initialYear = y;
      initialMonth = m - 1;
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} active="calendar" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <ScheduleCalendar
          events={events}
          initialYear={initialYear}
          initialMonth={initialMonth}
        />
      </main>
    </div>
  );
}
