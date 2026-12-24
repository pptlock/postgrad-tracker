import { signIn } from "@/auth";
import { isDevBypassEnabled } from "@/lib/auth-guard";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (isDevBypassEnabled()) {
    redirect("/");
  }

  const params = await searchParams;
  const hasError = Boolean(params.error);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Postgrad Tracker
            </h1>
            <p className="text-sm text-slate-500">
              Private personal workspace
            </p>
          </div>
        </div>

        {hasError && (
          <div className="mb-5 rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
            Access denied. Only the configured owner Google account can sign in.
          </div>
        )}

        <p className="text-sm text-slate-600 mb-6">
          Sign in with your authorized Google account to access your
          applications, deadlines, and schedule.
        </p>

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-4 transition cursor-pointer"
          >
            <span>Continue with Google</span>
          </button>
        </form>
      </div>
    </div>
  );
}
