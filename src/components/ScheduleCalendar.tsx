"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DEGREE_TYPES } from "@/db/schema";

export type CalendarEvent = {
  id: string;
  programId: number;
  date: string; // YYYY-MM-DD
  kind: "OPEN" | "CLOSE" | "INTERVIEW";
  universityName: string;
  programName: string;
  degreeType: string;
  countryCode: string;
  label: string;
};

const DEGREE_PILL_COLORS: Record<string, string> = {
  MSc: "bg-sky-100 text-sky-900 border-sky-200",
  PhD: "bg-violet-100 text-violet-900 border-violet-200",
  "MSc / PhD": "bg-rose-100 text-rose-900 border-rose-200",
  MA: "bg-amber-100 text-amber-900 border-amber-200",
  MEng: "bg-emerald-100 text-emerald-900 border-emerald-200",
  Other: "bg-slate-100 text-slate-800 border-slate-200",
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function formatMonthTitle(year: number, monthIndex: number) {
  return new Date(year, monthIndex, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function toIsoDate(year: number, monthIndex: number, day: number) {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function ScheduleCalendar({
  events,
  initialYear,
  initialMonth,
}: {
  events: CalendarEvent[];
  initialYear: number;
  initialMonth: number; // 0-11
}) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [kindFilter, setKindFilter] = useState<
    "ALL" | "OPEN" | "CLOSE" | "INTERVIEW"
  >("ALL");
  const [degreeFilter, setDegreeFilter] = useState<string>("ALL");

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (kindFilter !== "ALL" && ev.kind !== kindFilter) return false;
      if (degreeFilter !== "ALL" && ev.degreeType !== degreeFilter) return false;
      return true;
    });
  }, [events, kindFilter, degreeFilter]);

  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const monthEvents = useMemo(
    () => filteredEvents.filter((e) => e.date.startsWith(monthPrefix)),
    [filteredEvents, monthPrefix]
  );

  const openCount = monthEvents.filter((e) => e.kind === "OPEN").length;
  const closeCount = monthEvents.filter((e) => e.kind === "CLOSE").length;
  const interviewCount = monthEvents.filter(
    (e) => e.kind === "INTERVIEW"
  ).length;

  // Build Monday-first calendar cells
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayJs = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
  const leadingEmpty = (firstDayJs + 6) % 7; // Mon=0..Sun=6
  const totalCells = Math.ceil((leadingEmpty + daysInMonth) / 7) * 7;

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of monthEvents) {
      const list = map.get(ev.date) ?? [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [monthEvents]);

  function prevMonth() {
    if (month === 0) {
      setYear((y) => y - 1);
      setMonth(11);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (month === 11) {
      setYear((y) => y + 1);
      setMonth(0);
    } else {
      setMonth((m) => m + 1);
    }
  }

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-5">
      {/* Top Banner + Month Summary Cards (inspired by reference image) */}
      <div className="bg-gradient-to-r from-teal-50 via-sky-50 to-slate-50 border border-teal-100 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
            Monthly Application Schedule
          </p>
          <div className="flex items-center gap-3 mt-1">
            <button
              type="button"
              onClick={prevMonth}
              className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight min-w-[210px] text-center">
              {formatMonthTitle(year, month)}
            </h1>
            <button
              type="button"
              onClick={nextMonth}
              className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/90 border border-slate-200 rounded-xl px-4 py-2.5 text-center min-w-[110px]">
            <p className="text-[11px] font-semibold uppercase text-emerald-700">
              Openings
            </p>
            <p className="text-2xl font-bold text-slate-900">{openCount}</p>
          </div>
          <div className="bg-white/90 border border-slate-200 rounded-xl px-4 py-2.5 text-center min-w-[110px]">
            <p className="text-[11px] font-semibold uppercase text-rose-600">
              Deadlines
            </p>
            <p className="text-2xl font-bold text-slate-900">{closeCount}</p>
          </div>
          <div className="bg-white/90 border border-slate-200 rounded-xl px-4 py-2.5 text-center min-w-[110px]">
            <p className="text-[11px] font-semibold uppercase text-amber-600">
              Interviews
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {interviewCount}
            </p>
          </div>
        </div>
      </div>

      {/* Legend & Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-500 mr-1">Degrees:</span>
          {DEGREE_TYPES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() =>
                setDegreeFilter((prev) => (prev === d ? "ALL" : d))
              }
              className={`px-2.5 py-1 rounded-full border font-medium cursor-pointer transition ${
                DEGREE_PILL_COLORS[d]
              } ${
                degreeFilter === d
                  ? "ring-2 ring-slate-900"
                  : degreeFilter !== "ALL"
                  ? "opacity-45"
                  : ""
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {(["ALL", "OPEN", "CLOSE", "INTERVIEW"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKindFilter(k)}
              className={`px-3 py-1 rounded-full font-semibold cursor-pointer transition ${
                kindFilter === k
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-7 bg-sky-100/70 border-b border-slate-200">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="py-2.5 text-center text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 divide-x divide-y divide-slate-200">
          {Array.from({ length: totalCells }).map((_, idx) => {
            const dayNum = idx - leadingEmpty + 1;
            const isCurrentMonth = dayNum >= 1 && dayNum <= daysInMonth;

            if (!isCurrentMonth) {
              return (
                <div
                  key={idx}
                  className="min-h-[125px] bg-slate-50/60 p-2"
                />
              );
            }

            const iso = toIsoDate(year, month, dayNum);
            const dayEvents = eventsByDate.get(iso) ?? [];
            const hasOpen = dayEvents.some((e) => e.kind === "OPEN");
            const hasClose = dayEvents.some((e) => e.kind === "CLOSE");
            const hasInterview = dayEvents.some((e) => e.kind === "INTERVIEW");
            const isToday = iso === todayIso;

            return (
              <div
                key={iso}
                className={`min-h-[125px] p-2 flex flex-col gap-1.5 ${
                  isToday ? "bg-teal-50/40 ring-1 ring-inset ring-teal-400" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-sm font-bold ${
                      isToday ? "text-teal-700" : "text-slate-800"
                    }`}
                  >
                    {dayNum}
                  </span>
                  <div className="flex items-center gap-1 flex-wrap justify-end">
                    {hasOpen && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        OPEN
                      </span>
                    )}
                    {hasClose && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">
                        CLOSE
                      </span>
                    )}
                    {hasInterview && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        INTV
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  {dayEvents.map((ev) => (
                    <Link
                      key={ev.id}
                      href={`/programs/${ev.programId}`}
                      title={`${ev.kind}: ${ev.universityName} — ${ev.programName} (${ev.label})`}
                      className={`block text-[11px] leading-tight px-1.5 py-1 rounded-md border truncate hover:brightness-95 transition ${
                        DEGREE_PILL_COLORS[ev.degreeType] ??
                        DEGREE_PILL_COLORS.Other
                      }`}
                    >
                      <span className="font-bold mr-1">
                        {ev.countryCode}
                      </span>
                      <span className="font-medium">
                        {ev.universityName}
                      </span>
                      {ev.kind === "OPEN" && (
                        <span className="ml-1 text-[10px] opacity-75">
                          (open)
                        </span>
                      )}
                      {ev.kind === "INTERVIEW" && (
                        <span className="ml-1 text-[10px] opacity-75">
                          (interview)
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
