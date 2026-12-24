"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  programs,
  deadlines,
  requirements,
  recommenders,
  recRequests,
  DEGREE_TYPES,
  PROGRAM_STATUSES,
  PRIORITIES,
  SUPERVISOR_STATUSES,
  REQUIREMENT_CATEGORIES,
  REQUIREMENT_STATUSES,
  REC_STATUSES,
} from "@/db/schema";
import { requireUser } from "@/lib/auth-guard";
import { convertToVnd, getVndRates } from "@/lib/currency";

const optionalNumber = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === null || val === undefined || val === "") return null;
    const num = Number(val);
    return Number.isFinite(num) && num >= 0 ? num : null;
  });

const programSchema = z.object({
  universityName: z.string().trim().min(1, "University name is required"),
  programName: z.string().trim().min(1, "Program name is required"),
  degreeType: z.enum(DEGREE_TYPES).default("MSc"),
  country: z.string().trim().default(""),
  countryCode: z
    .string()
    .trim()
    .max(4)
    .transform((s) => s.toUpperCase() || "EU")
    .default("EU"),
  intake: z.string().trim().default("Fall 2027"),
  programUrl: z.string().trim().default(""),
  portalUrl: z.string().trim().default(""),
  status: z.enum(PROGRAM_STATUSES).default("Researching"),
  priority: z.enum(PRIORITIES).default("Medium"),
  openDate: z.string().trim().default(""),

  contactSupervisorRequired: z.boolean().default(false),
  supervisorName: z.string().trim().default(""),
  supervisorContacted: z.enum(SUPERVISOR_STATUSES).default("Not Required"),

  applicationFeeAmount: optionalNumber,
  applicationFeeCurrency: z.string().trim().default("USD"),

  scholarshipName: z.string().trim().default(""),
  scholarshipAmount: z.string().trim().default(""),
  scholarshipNumericAmount: optionalNumber,
  scholarshipCurrency: z.string().trim().default("EUR"),

  hasInterview: z.boolean().default(false),
  interviewDate: z.string().trim().default(""),
  interviewNotes: z.string().trim().default(""),

  notes: z.string().trim().default(""),
});

function parseProgramFormData(formData: FormData) {
  const contactRequired = formData.get("contactSupervisorRequired") === "on" ||
    formData.get("contactSupervisorRequired") === "true";
  const hasInterview = formData.get("hasInterview") === "on" ||
    formData.get("hasInterview") === "true";

  return programSchema.parse({
    universityName: formData.get("universityName") ?? "",
    programName: formData.get("programName") ?? "",
    degreeType: formData.get("degreeType") || "MSc",
    country: formData.get("country") ?? "",
    countryCode: formData.get("countryCode") ?? "EU",
    intake: formData.get("intake") ?? "Fall 2027",
    programUrl: formData.get("programUrl") ?? "",
    portalUrl: formData.get("portalUrl") ?? "",
    status: formData.get("status") || "Researching",
    priority: formData.get("priority") || "Medium",
    openDate: formData.get("openDate") ?? "",

    contactSupervisorRequired: contactRequired,
    supervisorName: formData.get("supervisorName") ?? "",
    supervisorContacted: contactRequired
      ? formData.get("supervisorContacted") || "Not Yet"
      : "Not Required",

    applicationFeeAmount: formData.get("applicationFeeAmount"),
    applicationFeeCurrency: formData.get("applicationFeeCurrency") || "USD",

    scholarshipName: formData.get("scholarshipName") ?? "",
    scholarshipAmount: formData.get("scholarshipAmount") ?? "",
    scholarshipNumericAmount: formData.get("scholarshipNumericAmount"),
    scholarshipCurrency: formData.get("scholarshipCurrency") || "EUR",

    hasInterview,
    interviewDate: hasInterview ? (formData.get("interviewDate") ?? "") : "",
    interviewNotes: hasInterview ? (formData.get("interviewNotes") ?? "") : "",

    notes: formData.get("notes") ?? "",
  });
}

export async function createProgramAction(formData: FormData) {
  await requireUser();
  const parsed = parseProgramFormData(formData);
  const { ratesToVnd } = await getVndRates();

  const applicationFeeVnd = convertToVnd(
    parsed.applicationFeeAmount,
    parsed.applicationFeeCurrency,
    ratesToVnd
  );
  const scholarshipVnd = convertToVnd(
    parsed.scholarshipNumericAmount,
    parsed.scholarshipCurrency,
    ratesToVnd
  );

  const [created] = await db
    .insert(programs)
    .values({
      ...parsed,
      applicationFeeVnd,
      scholarshipVnd,
    })
    .returning();

  const initialDeadline = (formData.get("initialDeadline") as string | null)?.trim();
  const initialDeadlineLabel =
    (formData.get("initialDeadlineLabel") as string | null)?.trim() ||
    "Application Deadline";

  if (initialDeadline) {
    await db.insert(deadlines).values({
      programId: created.id,
      label: initialDeadlineLabel,
      dueDate: initialDeadline,
      isCompleted: false,
    });
  }

  // Seed starter checklist items if requested
  if (formData.get("seedDefaults") === "on") {
    await db.insert(requirements).values([
      {
        programId: created.id,
        category: "Personal Statement",
        title: "Statement of Purpose / Motivation Letter",
        status: "Not Started",
      },
      {
        programId: created.id,
        category: "IELTS / English",
        title: "IELTS / English Proficiency Score",
        status: "Not Started",
      },
      {
        programId: created.id,
        category: "CV",
        title: "Academic CV",
        status: "Not Started",
      },
      {
        programId: created.id,
        category: "Transcript",
        title: "Official Academic Transcripts",
        status: "Not Started",
      },
      {
        programId: created.id,
        category: "Rec Letters",
        title: "Letters of Recommendation",
        status: "Not Started",
      },
    ]);
  }

  revalidatePath("/");
  revalidatePath("/programs");
  revalidatePath("/calendar");
  redirect(`/programs/${created.id}`);
}

export async function updateProgramAction(programId: number, formData: FormData) {
  await requireUser();
  const parsed = parseProgramFormData(formData);
  const { ratesToVnd } = await getVndRates();

  const applicationFeeVnd = convertToVnd(
    parsed.applicationFeeAmount,
    parsed.applicationFeeCurrency,
    ratesToVnd
  );
  const scholarshipVnd = convertToVnd(
    parsed.scholarshipNumericAmount,
    parsed.scholarshipCurrency,
    ratesToVnd
  );

  await db
    .update(programs)
    .set({
      ...parsed,
      applicationFeeVnd,
      scholarshipVnd,
    })
    .where(eq(programs.id, programId));

  revalidatePath("/");
  revalidatePath("/programs");
  revalidatePath(`/programs/${programId}`);
  revalidatePath("/calendar");
}

export async function deleteProgramAction(programId: number) {
  await requireUser();
  await db.delete(programs).where(eq(programs.id, programId));
  revalidatePath("/");
  revalidatePath("/programs");
  revalidatePath("/calendar");
  redirect("/programs");
}

export async function addDeadlineAction(programId: number, formData: FormData) {
  await requireUser();
  const schema = z.object({
    label: z.string().trim().min(1),
    dueDate: z.string().trim().min(1),
    timezone: z.string().trim().default(""),
  });
  const parsed = schema.parse({
    label: formData.get("label") || "Application Deadline",
    dueDate: formData.get("dueDate"),
    timezone: formData.get("timezone") ?? "",
  });

  await db.insert(deadlines).values({
    programId,
    ...parsed,
    isCompleted: false,
  });

  revalidatePath("/");
  revalidatePath("/programs");
  revalidatePath(`/programs/${programId}`);
  revalidatePath("/calendar");
}

export async function toggleDeadlineAction(
  deadlineId: number,
  programId: number,
  isCompleted: boolean
) {
  await requireUser();
  await db
    .update(deadlines)
    .set({ isCompleted })
    .where(eq(deadlines.id, deadlineId));

  revalidatePath("/");
  revalidatePath(`/programs/${programId}`);
  revalidatePath("/calendar");
}

export async function deleteDeadlineAction(deadlineId: number, programId: number) {
  await requireUser();
  await db.delete(deadlines).where(eq(deadlines.id, deadlineId));
  revalidatePath("/");
  revalidatePath(`/programs/${programId}`);
  revalidatePath("/calendar");
}

export async function addRequirementAction(programId: number, formData: FormData) {
  await requireUser();
  const schema = z.object({
    category: z.enum(REQUIREMENT_CATEGORIES).default("Other"),
    title: z.string().trim().min(1),
    status: z.enum(REQUIREMENT_STATUSES).default("Not Started"),
    documentUrl: z.string().trim().default(""),
    notes: z.string().trim().default(""),
  });
  const parsed = schema.parse({
    category: formData.get("category") || "Other",
    title: formData.get("title"),
    status: formData.get("status") || "Not Started",
    documentUrl: formData.get("documentUrl") ?? "",
    notes: formData.get("notes") ?? "",
  });

  await db.insert(requirements).values({
    programId,
    ...parsed,
  });

  revalidatePath("/");
  revalidatePath("/programs");
  revalidatePath(`/programs/${programId}`);
}

export async function updateRequirementStatusAction(
  reqId: number,
  programId: number,
  status: string
) {
  await requireUser();
  const validStatus = z.enum(REQUIREMENT_STATUSES).parse(status);
  await db
    .update(requirements)
    .set({ status: validStatus })
    .where(eq(requirements.id, reqId));

  revalidatePath("/");
  revalidatePath("/programs");
  revalidatePath(`/programs/${programId}`);
}

export async function deleteRequirementAction(reqId: number, programId: number) {
  await requireUser();
  await db.delete(requirements).where(eq(requirements.id, reqId));
  revalidatePath("/");
  revalidatePath("/programs");
  revalidatePath(`/programs/${programId}`);
}

export async function createRecommenderAction(formData: FormData) {
  await requireUser();
  const schema = z.object({
    name: z.string().trim().min(1),
    email: z.string().trim().default(""),
    title: z.string().trim().default(""),
    relationship: z.string().trim().default(""),
  });
  const parsed = schema.parse({
    name: formData.get("name"),
    email: formData.get("email") ?? "",
    title: formData.get("title") ?? "",
    relationship: formData.get("relationship") ?? "",
  });

  await db.insert(recommenders).values(parsed);
  revalidatePath("/recommenders");
}

export async function deleteRecommenderAction(recommenderId: number) {
  await requireUser();
  await db.delete(recommenders).where(eq(recommenders.id, recommenderId));
  revalidatePath("/recommenders");
}

export async function assignRecommenderAction(programId: number, formData: FormData) {
  await requireUser();
  const schema = z.object({
    recommenderId: z.coerce.number().int().positive(),
    status: z.enum(REC_STATUSES).default("Not Asked"),
    dueDate: z.string().trim().default(""),
  });
  const parsed = schema.parse({
    recommenderId: formData.get("recommenderId"),
    status: formData.get("status") || "Not Asked",
    dueDate: formData.get("dueDate") ?? "",
  });

  await db.insert(recRequests).values({
    programId,
    ...parsed,
  });

  revalidatePath(`/programs/${programId}`);
  revalidatePath("/recommenders");
}

export async function updateRecRequestStatusAction(
  recRequestId: number,
  programId: number,
  status: string
) {
  await requireUser();
  const validStatus = z.enum(REC_STATUSES).parse(status);
  await db
    .update(recRequests)
    .set({ status: validStatus })
    .where(eq(recRequests.id, recRequestId));

  revalidatePath(`/programs/${programId}`);
  revalidatePath("/recommenders");
}

export async function deleteRecRequestAction(
  recRequestId: number,
  programId: number
) {
  await requireUser();
  await db.delete(recRequests).where(eq(recRequests.id, recRequestId));
  revalidatePath(`/programs/${programId}`);
  revalidatePath("/recommenders");
}
