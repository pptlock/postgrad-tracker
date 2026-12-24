import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const DEGREE_TYPES = [
  "MSc",
  "PhD",
  "MSc / PhD",
  "MA",
  "MEng",
  "Other",
] as const;

export const PROGRAM_STATUSES = [
  "Researching",
  "In Progress",
  "Submitted",
  "Interview",
  "Accepted",
  "Waitlisted",
  "Rejected",
] as const;

export const PRIORITIES = ["High", "Medium", "Low"] as const;

export const SUPERVISOR_STATUSES = [
  "Not Required",
  "Not Yet",
  "Emailed",
  "Replied",
  "Agreed",
] as const;

export const REQUIREMENT_CATEGORIES = [
  "Personal Statement",
  "IELTS / English",
  "GRE / Test",
  "CV",
  "Transcript",
  "Rec Letters",
  "Writing Sample",
  "Portfolio",
  "Other",
] as const;

export const REQUIREMENT_STATUSES = [
  "Not Started",
  "Drafting",
  "Ready",
  "Submitted",
] as const;

export const REC_STATUSES = [
  "Not Asked",
  "Agreed",
  "Portal Sent",
  "Submitted",
] as const;

export const programs = sqliteTable("programs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  universityName: text("university_name").notNull(),
  programName: text("program_name").notNull(),
  degreeType: text("degree_type").notNull().default("MSc"),
  country: text("country").notNull().default(""),
  countryCode: text("country_code").notNull().default("EU"),
  intake: text("intake").notNull().default("Fall 2027"),
  programUrl: text("program_url").notNull().default(""),
  portalUrl: text("portal_url").notNull().default(""),
  status: text("status").notNull().default("Researching"),
  priority: text("priority").notNull().default("Medium"),
  openDate: text("open_date").notNull().default(""),

  // Supervisor contact requirement
  contactSupervisorRequired: integer("contact_supervisor_required", {
    mode: "boolean",
  })
    .notNull()
    .default(false),
  supervisorName: text("supervisor_name").notNull().default(""),
  supervisorContacted: text("supervisor_contacted")
    .notNull()
    .default("Not Required"),

  // Application fee + VND conversion
  applicationFeeAmount: real("application_fee_amount"),
  applicationFeeCurrency: text("application_fee_currency")
    .notNull()
    .default("USD"),
  applicationFeeVnd: real("application_fee_vnd"),

  // Scholarship
  scholarshipName: text("scholarship_name").notNull().default(""),
  scholarshipAmount: text("scholarship_amount").notNull().default(""),
  scholarshipNumericAmount: real("scholarship_numeric_amount"),
  scholarshipCurrency: text("scholarship_currency").notNull().default("EUR"),
  scholarshipVnd: real("scholarship_vnd"),

  // Interview round
  hasInterview: integer("has_interview", { mode: "boolean" })
    .notNull()
    .default(false),
  interviewDate: text("interview_date").notNull().default(""),
  interviewNotes: text("interview_notes").notNull().default(""),

  notes: text("notes").notNull().default(""),
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const deadlines = sqliteTable("deadlines", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  programId: integer("program_id")
    .notNull()
    .references(() => programs.id, { onDelete: "cascade" }),
  label: text("label").notNull().default("Application Deadline"),
  dueDate: text("due_date").notNull(),
  timezone: text("timezone").notNull().default(""),
  isCompleted: integer("is_completed", { mode: "boolean" })
    .notNull()
    .default(false),
});

export const requirements = sqliteTable("requirements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  programId: integer("program_id")
    .notNull()
    .references(() => programs.id, { onDelete: "cascade" }),
  category: text("category").notNull().default("Other"),
  title: text("title").notNull(),
  status: text("status").notNull().default("Not Started"),
  documentUrl: text("document_url").notNull().default(""),
  notes: text("notes").notNull().default(""),
});

export const recommenders = sqliteTable("recommenders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().default(""),
  title: text("title").notNull().default(""),
  relationship: text("relationship").notNull().default(""),
});

export const recRequests = sqliteTable("rec_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  programId: integer("program_id")
    .notNull()
    .references(() => programs.id, { onDelete: "cascade" }),
  recommenderId: integer("recommender_id")
    .notNull()
    .references(() => recommenders.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("Not Asked"),
  dueDate: text("due_date").notNull().default(""),
});

export type Program = typeof programs.$inferSelect;
export type NewProgram = typeof programs.$inferInsert;
export type Deadline = typeof deadlines.$inferSelect;
export type Requirement = typeof requirements.$inferSelect;
export type Recommender = typeof recommenders.$inferSelect;
export type RecRequest = typeof recRequests.$inferSelect;
