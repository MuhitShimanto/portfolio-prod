"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { OsmoButton } from "@/components/OsmoButton";
import { PixelTerminal } from "@/components/PixelIcons";

interface LoginCardProps {
  error?: string;
  googleAction: () => Promise<void>;
  githubAction: () => Promise<void>;
}

function OAuthSubmitButton({
  idleLabel,
  pendingLabel,
  variant,
}: {
  idleLabel: string;
  pendingLabel: string;
  variant: "primary" | "outline";
}) {
  const { pending } = useFormStatus();

  return (
    <OsmoButton
      type="submit"
      variant={variant}
      size="md"
      disabled={pending}
      icon={pending ? "none" : "right"}
      className="w-full"
    >
      {pending ? pendingLabel : idleLabel}
    </OsmoButton>
  );
}

export function LoginCard({ error, googleAction, githubAction }: LoginCardProps) {
  const [manualNotice, setManualNotice] = useState(false);

  return (
    <div className="relative w-full max-w-md rounded-3xl border border-[#F5F0E6]/12 bg-[#121212] p-7 shadow-2xl sm:p-9">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#F5F0E6]/15 bg-[#0B0B0B] text-[#455CE9]">
          <PixelTerminal className="h-4 w-4" />
        </span>
        <div>
          <h1 className="font-hero text-xl font-bold tracking-tight text-[#F5F0E6]">
            Portfolio Studio
          </h1>
          <p className="font-mono text-[11px] text-[#A3A098]">
            Owner authentication required
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-300">
          {error === "AccessDenied"
            ? "Access denied: this account is not in the AdminUser allowlist."
            : "Authentication failed. Check OAuth configuration and try again."}
        </div>
      )}

      {/* Working OAuth Providers */}
      <div className="mt-7 space-y-3">
        <form action={googleAction}>
          <OAuthSubmitButton
            idleLabel="Continue with Google"
            pendingLabel="Connecting Google..."
            variant="primary"
          />
        </form>

        <form action={githubAction}>
          <OAuthSubmitButton
            idleLabel="Continue with GitHub"
            pendingLabel="Connecting GitHub..."
            variant="outline"
          />
        </form>
      </div>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#F5F0E6]/10" />
        <span className="font-mono text-[10px] tracking-widest text-[#6E6B64] uppercase">
          or credentials
        </span>
        <span className="h-px flex-1 bg-[#F5F0E6]/10" />
      </div>

      {/* Display-Only Manual Form (non-functional by design) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setManualNotice(true);
        }}
        className="space-y-3.5"
      >
        <div>
          <label className="mb-1.5 block font-mono text-[11px] text-[#A3A098] uppercase">
            Email
          </label>
          <input
            type="email"
            placeholder="owner@domain.com"
            className="w-full rounded-xl border border-[#F5F0E6]/12 bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-[#F5F0E6] placeholder:text-[#6E6B64] focus:border-[#455CE9] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-[11px] text-[#A3A098] uppercase">
            Password
          </label>
          <input
            type="password"
            placeholder="••••••••••••"
            className="w-full rounded-xl border border-[#F5F0E6]/12 bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-[#F5F0E6] placeholder:text-[#6E6B64] focus:border-[#455CE9] focus:outline-none"
          />
        </div>

        {manualNotice && (
          <p className="rounded-xl border border-[#F5F0E6]/15 bg-[#0B0B0B] px-3.5 py-2.5 font-mono text-[11px] text-[#A3A098]">
            Manual login is disabled. Please sign in using Google or GitHub OAuth above.
          </p>
        )}

        <button
          type="submit"
          className="w-full cursor-pointer rounded-full border border-[#F5F0E6]/12 bg-[#171717] px-4 py-2.5 font-mono text-xs text-[#A3A098] transition-colors hover:border-[#F5F0E6]/30 hover:text-[#F5F0E6]"
        >
          Sign In
        </button>
      </form>
    </div>
  );
}
