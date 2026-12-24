import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ensureDbReady } from "@/db";

export type CurrentUser = {
  email: string;
  name?: string | null;
  isDevBypass?: boolean;
};

export function isDevBypassEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.DEV_BYPASS_AUTH === "true"
  );
}

export async function requireUser(): Promise<CurrentUser> {
  if (isDevBypassEnabled()) {
    await ensureDbReady();
    return {
      email: process.env.ALLOWED_EMAIL || "local-dev@example.com",
      name: "Local Dev Mode",
      isDevBypass: true,
    };
  }

  const session = await auth();
  const allowedEmail = process.env.ALLOWED_EMAIL?.trim().toLowerCase();

  if (
    !session?.user?.email ||
    !allowedEmail ||
    session.user.email.trim().toLowerCase() !== allowedEmail
  ) {
    redirect("/login");
  }

  await ensureDbReady();

  return {
    email: session.user.email,
    name: session.user.name,
  };
}
