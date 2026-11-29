import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { LoginCard } from "@/components/admin/LoginCard";

async function AdminLoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user) {
    redirect("/admin");
  }

  const { error } = await searchParams;

  async function signInGoogle() {
    "use server";
    await signIn("google", { redirectTo: "/admin" });
  }

  async function signInGithub() {
    "use server";
    await signIn("github", { redirectTo: "/admin" });
  }

  return (
    <LoginCard
      error={error}
      googleAction={signInGoogle}
      githubAction={signInGithub}
    />
  );
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <div className="bg-pixel-grid flex min-h-screen flex-col items-center justify-center bg-[#0B0B0B] px-4 py-12">
      <Suspense
        fallback={
          <div className="h-[460px] w-full max-w-md animate-pulse rounded-3xl border border-[#F5F0E6]/10 bg-[#121212]" />
        }
      >
        <AdminLoginContent searchParams={searchParams} />
      </Suspense>
      <Link
        href="/"
        className="mt-6 font-mono text-xs text-[#6E6B64] transition-colors hover:text-[#F5F0E6]"
      >
        ← Return to public portfolio
      </Link>
    </div>
  );
}
