"use client";

import { useState } from "react";
import { PixelArrowRight, PixelCorners, PixelTerminal } from "@/components/PixelIcons";

interface LoginCardProps {
  error?: string;
  googleAction: () => Promise<void>;
  githubAction: () => Promise<void>;
}

export function LoginCard({ error, googleAction, githubAction }: LoginCardProps) {
  const [manualNotice, setManualNotice] = useState(false);

  return (
    <div className="relative w-full max-w-md border border-[#F5F0E6]/12 bg-[#121212] p-7 sm:p-8">
      <PixelCorners />

      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center border border-[#F5F0E6]/15 bg-[#0B0B0B] text-[#F5F0E6]">
          <PixelTerminal className="h-4 w-4" />
        </span>
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[#F5F0E6]">Admin Console</h1>
          <p className="font-mono text-[11px] text-[#A3A098]">Owner authentication required</p>
        </div>
      </div>

      {error && (
        <div className="mt-5 border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 font-mono text-xs text-red-300">
          {error === "AccessDenied"
            ? "Access denied: this account is not in the AdminUser allowlist."
            : "Authentication failed. Check OAuth configuration and try again."}
        </div>
      )}

      {/* Working OAuth Providers */}
      <div className="mt-6 space-y-2.5">
        <form action={googleAction}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2.5 rounded-md bg-[#F5F0E6] px-4 py-2.5 text-sm font-semibold text-[#0B0B0B] transition-opacity hover:opacity-90"
          >
            <span>Continue with Google</span>
            <PixelArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        <form action={githubAction}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2.5 rounded-md border border-[#F5F0E6]/15 bg-[#0B0B0B] px-4 py-2.5 text-sm font-medium text-[#F5F0E6] transition-colors hover:border-[#F5F0E6]/35 hover:bg-[#171717]"
          >
            <span>Continue with GitHub</span>
            <PixelArrowRight className="h-3.5 w-3.5" />
          </button>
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
        className="space-y-3"
      >
        <div>
          <label className="mb-1 block font-mono text-[11px] text-[#A3A098] uppercase">
            Email
          </label>
          <input
            type="email"
            placeholder="owner@domain.com"
            className="w-full border border-[#F5F0E6]/10 bg-[#0B0B0B] px-3 py-2 text-sm text-[#F5F0E6] placeholder:text-[#6E6B64] focus:border-[#F5F0E6]/30 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[11px] text-[#A3A098] uppercase">
            Password
          </label>
          <input
            type="password"
            placeholder="••••••••••••"
            className="w-full border border-[#F5F0E6]/10 bg-[#0B0B0B] px-3 py-2 text-sm text-[#F5F0E6] placeholder:text-[#6E6B64] focus:border-[#F5F0E6]/30 focus:outline-none"
          />
        </div>

        {manualNotice && (
          <p className="border border-[#F5F0E6]/15 bg-[#0B0B0B] px-3 py-2 font-mono text-[11px] text-[#A3A098]">
            Manual login is disabled. Please sign in using Google or GitHub OAuth above.
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-md border border-[#F5F0E6]/12 bg-[#171717] px-4 py-2 font-mono text-xs text-[#A3A098] transition-colors hover:border-[#F5F0E6]/25 hover:text-[#F5F0E6]"
        >
          Sign In
        </button>
      </form>
    </div>
  );
}
