import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const url = process.env.TURSO_DATABASE_URL || "file:local.db";
const authToken = process.env.TURSO_AUTH_TOKEN;

const client = createClient({
  url,
  authToken,
});

export const db = drizzle(client, { schema });

let schemaReadyPromise: Promise<void> | null = null;

/**
 * Automatically creates tables in Turso/SQLite on first request if they do not exist yet,
 * so deploying to Vercel requires zero manual database migration commands.
 */
export async function ensureDbReady(): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const statements = [
        `CREATE TABLE IF NOT EXISTS programs (
          id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
          university_name TEXT NOT NULL,
          program_name TEXT NOT NULL,
          degree_type TEXT NOT NULL DEFAULT 'MSc',
          country TEXT NOT NULL DEFAULT '',
          country_code TEXT NOT NULL DEFAULT 'EU',
          intake TEXT NOT NULL DEFAULT 'Fall 2027',
          program_url TEXT NOT NULL DEFAULT '',
          portal_url TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'Researching',
          priority TEXT NOT NULL DEFAULT 'Medium',
          open_date TEXT NOT NULL DEFAULT '',
          contact_supervisor_required INTEGER NOT NULL DEFAULT 0,
          supervisor_name TEXT NOT NULL DEFAULT '',
          supervisor_contacted TEXT NOT NULL DEFAULT 'Not Required',
          application_fee_amount REAL,
          application_fee_currency TEXT NOT NULL DEFAULT 'USD',
          application_fee_vnd REAL,
          scholarship_name TEXT NOT NULL DEFAULT '',
          scholarship_amount TEXT NOT NULL DEFAULT '',
          scholarship_numeric_amount REAL,
          scholarship_currency TEXT NOT NULL DEFAULT 'EUR',
          scholarship_vnd REAL,
          has_interview INTEGER NOT NULL DEFAULT 0,
          interview_date TEXT NOT NULL DEFAULT '',
          interview_notes TEXT NOT NULL DEFAULT '',
          notes TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL
        );`,
        `CREATE TABLE IF NOT EXISTS deadlines (
          id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
          program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
          label TEXT NOT NULL DEFAULT 'Application Deadline',
          due_date TEXT NOT NULL,
          timezone TEXT NOT NULL DEFAULT '',
          is_completed INTEGER NOT NULL DEFAULT 0
        );`,
        `CREATE TABLE IF NOT EXISTS requirements (
          id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
          program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
          category TEXT NOT NULL DEFAULT 'Other',
          title TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'Not Started',
          document_url TEXT NOT NULL DEFAULT '',
          notes TEXT NOT NULL DEFAULT ''
        );`,
        `CREATE TABLE IF NOT EXISTS recommenders (
          id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
          name TEXT NOT NULL,
          email TEXT NOT NULL DEFAULT '',
          title TEXT NOT NULL DEFAULT '',
          relationship TEXT NOT NULL DEFAULT ''
        );`,
        `CREATE TABLE IF NOT EXISTS rec_requests (
          id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
          program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
          recommender_id INTEGER NOT NULL REFERENCES recommenders(id) ON DELETE CASCADE,
          status TEXT NOT NULL DEFAULT 'Not Asked',
          due_date TEXT NOT NULL DEFAULT ''
        );`,
      ];

      for (const sql of statements) {
        await client.execute(sql);
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}
