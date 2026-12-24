"use client";

import { useState } from "react";
import {
  DEGREE_TYPES,
  PRIORITIES,
  PROGRAM_STATUSES,
  SUPERVISOR_STATUSES,
  type Program,
} from "@/db/schema";
import {
  SUPPORTED_CURRENCIES,
  convertToVnd,
  formatVnd,
} from "@/lib/currency";

type Props = {
  action: (formData: FormData) => Promise<void>;
  ratesToVnd: Record<string, number>;
  ratesSource: "live" | "fallback";
  initial?: Program;
  submitLabel: string;
};

export function ProgramForm({
  action,
  ratesToVnd,
  ratesSource,
  initial,
  submitLabel,
}: Props) {
  const [contactRequired, setContactRequired] = useState(
    initial?.contactSupervisorRequired ?? false
  );
  const [hasInterview, setHasInterview] = useState(
    initial?.hasInterview ?? false
  );

  const [feeAmount, setFeeAmount] = useState<string>(
    initial?.applicationFeeAmount != null
      ? String(initial.applicationFeeAmount)
      : ""
  );
  const [feeCurrency, setFeeCurrency] = useState<string>(
    initial?.applicationFeeCurrency ?? "USD"
  );

  const [scholNum, setScholNum] = useState<string>(
    initial?.scholarshipNumericAmount != null
      ? String(initial.scholarshipNumericAmount)
      : ""
  );
  const [scholCurrency, setScholCurrency] = useState<string>(
    initial?.scholarshipCurrency ?? "EUR"
  );

  const parsedFee = feeAmount === "" ? null : Number(feeAmount);
  const convertedFeeVnd =
    parsedFee !== null && !Number.isNaN(parsedFee)
      ? convertToVnd(parsedFee, feeCurrency, ratesToVnd)
      : null;

  const parsedSchol = scholNum === "" ? null : Number(scholNum);
  const convertedScholVnd =
    parsedSchol !== null && !Number.isNaN(parsedSchol)
      ? convertToVnd(parsedSchol, scholCurrency, ratesToVnd)
      : null;

  return (
    <form action={action} className="space-y-6">
      {/* University & Program Basics */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Program Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              University Name *
            </label>
            <input
              name="universityName"
              required
              defaultValue={initial?.universityName ?? ""}
              placeholder="e.g., ETH Zurich / KAIST / Uppsala University"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Program Name *
            </label>
            <input
              name="programName"
              required
              defaultValue={initial?.programName ?? ""}
              placeholder="e.g., MSc Computer Science"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Degree Type
            </label>
            <select
              name="degreeType"
              defaultValue={initial?.degreeType ?? "MSc"}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {DEGREE_TYPES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Country
              </label>
              <input
                name="country"
                defaultValue={initial?.country ?? ""}
                placeholder="e.g., Sweden, Japan"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Code
              </label>
              <input
                name="countryCode"
                maxLength={4}
                defaultValue={initial?.countryCode ?? "EU"}
                placeholder="SE"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Status
            </label>
            <select
              name="status"
              defaultValue={initial?.status ?? "Researching"}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {PROGRAM_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Priority
              </label>
              <select
                name="priority"
                defaultValue={initial?.priority ?? "Medium"}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Intake
              </label>
              <input
                name="intake"
                defaultValue={initial?.intake ?? "Fall 2027"}
                placeholder="Fall 2027"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              University Webpage URL
            </label>
            <input
              name="programUrl"
              type="url"
              defaultValue={initial?.programUrl ?? ""}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Application Portal URL
            </label>
            <input
              name="portalUrl"
              type="url"
              defaultValue={initial?.portalUrl ?? ""}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Application Open Date (for Calendar)
            </label>
            <input
              name="openDate"
              type="date"
              defaultValue={initial?.openDate ?? ""}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {!initial && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  First Deadline Date
                </label>
                <input
                  name="initialDeadline"
                  type="date"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Deadline Label
                </label>
                <input
                  name="initialDeadlineLabel"
                  defaultValue="Application Deadline"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Application Fee & Scholarship (with live VND conversion) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Application Fee & Scholarship (Auto-converted to VND)
          </h2>
          <span className="text-xs text-slate-500">
            Rates: {ratesSource === "live" ? "Live API" : "Cached fallback"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              Application Fee
            </label>
            <div className="flex gap-2">
              <input
                name="applicationFeeAmount"
                type="number"
                step="any"
                min="0"
                value={feeAmount}
                onChange={(e) => setFeeAmount(e.target.value)}
                placeholder="e.g., 75"
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <select
                name="applicationFeeCurrency"
                value={feeCurrency}
                onChange={(e) => setFeeCurrency(e.target.value)}
                className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs font-medium text-teal-700">
              Converted to VND:{" "}
              {convertedFeeVnd !== null ? formatVnd(convertedFeeVnd) : "—"}
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              Scholarship Name & Description
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                name="scholarshipName"
                defaultValue={initial?.scholarshipName ?? ""}
                placeholder="e.g., SI Scholarship / MEXT"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                name="scholarshipAmount"
                defaultValue={initial?.scholarshipAmount ?? ""}
                placeholder="e.g., Full tuition + stipend"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <input
                name="scholarshipNumericAmount"
                type="number"
                step="any"
                min="0"
                value={scholNum}
                onChange={(e) => setScholNum(e.target.value)}
                placeholder="Numeric value (optional)"
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <select
                name="scholarshipCurrency"
                value={scholCurrency}
                onChange={(e) => setScholCurrency(e.target.value)}
                className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs font-medium text-teal-700">
              Scholarship in VND:{" "}
              {convertedScholVnd !== null ? formatVnd(convertedScholVnd) : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Supervisor & Interview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Supervisor Contact
            </h2>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                name="contactSupervisorRequired"
                checked={contactRequired}
                onChange={(e) => setContactRequired(e.target.checked)}
                className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              Required before applying?
            </label>
          </div>

          {contactRequired ? (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Supervisor / PI Name
                </label>
                <input
                  name="supervisorName"
                  defaultValue={initial?.supervisorName ?? ""}
                  placeholder="e.g., Prof. Jane Doe"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Contact Status
                </label>
                <select
                  name="supervisorContacted"
                  defaultValue={
                    initial?.supervisorContacted &&
                    initial.supervisorContacted !== "Not Required"
                      ? initial.supervisorContacted
                      : "Not Yet"
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {SUPERVISOR_STATUSES.filter((s) => s !== "Not Required").map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No prior supervisor contact required for this application.
            </p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Interview Round
            </h2>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                name="hasInterview"
                checked={hasInterview}
                onChange={(e) => setHasInterview(e.target.checked)}
                className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              Has interview round?
            </label>
          </div>

          {hasInterview ? (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Expected / Scheduled Interview Date
                </label>
                <input
                  name="interviewDate"
                  defaultValue={initial?.interviewDate ?? ""}
                  placeholder="YYYY-MM-DD (e.g., 2027-03-15) or 'Mid-March 2027'"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Use YYYY-MM-DD to show it on the Monthly Schedule Calendar.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Interview Notes
                </label>
                <input
                  name="interviewNotes"
                  defaultValue={initial?.interviewNotes ?? ""}
                  placeholder="e.g., 20-min technical + motivation panel"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No interview round for this program.
            </p>
          )}
        </div>
      </div>

      {/* Notes & Submit */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            General Notes
          </label>
          <textarea
            name="notes"
            rows={3}
            defaultValue={initial?.notes ?? ""}
            placeholder="Special document rules, certified translations, GPA conversion notes..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {!initial && (
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              name="seedDefaults"
              defaultChecked
              className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            Automatically add starter checklist (SOP, IELTS, CV, Transcript, Rec Letters)
          </label>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm px-5 py-2.5 transition cursor-pointer"
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
