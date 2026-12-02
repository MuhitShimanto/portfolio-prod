"use client";

import { useEffect } from "react";

export interface ConfirmDialogState {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: "danger" | "primary";
  onConfirm: () => Promise<void> | void;
}

export interface ToastState {
  id: number;
  message: string;
  tone: "success" | "error";
}

export function AdminConfirmModal({
  dialog,
  pending,
  onCancel,
  onConfirm,
}: {
  dialog: ConfirmDialogState | null;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!dialog) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog, pending, onCancel]);

  if (!dialog) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/70 p-4"
      onClick={() => {
        if (!pending) onCancel();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-[#0B0B0B]/12 bg-[#FAF7F0] p-6 text-[#0B0B0B] shadow-2xl sm:p-7"
      >
        <div className="flex items-start gap-3.5">
          <span
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border font-mono text-sm font-bold ${
              dialog.tone === "danger"
                ? "border-red-500/25 bg-red-500/10 text-red-600"
                : "border-[#455CE9]/25 bg-[#455CE9]/10 text-[#455CE9]"
            }`}
          >
            !
          </span>
          <div>
            <h3
              id="admin-confirm-title"
              className="font-hero text-lg font-bold tracking-tight text-[#0B0B0B]"
            >
              {dialog.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5A5750]">
              {dialog.description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={pending}
            onClick={onCancel}
            className="cursor-pointer rounded-full border border-[#0B0B0B]/15 bg-[#FFFFFF] px-5 py-2 text-xs font-semibold text-[#0B0B0B] transition-colors hover:border-[#0B0B0B]/35 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={onConfirm}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-[#F5F0E6] transition-[transform,background-color] hover:scale-[0.97] active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-60 ${
              dialog.tone === "danger"
                ? "bg-red-600 hover:bg-red-700"
                : "bg-[#455CE9] hover:bg-[#354AD4]"
            }`}
          >
            {pending && <Spinner className="h-3.5 w-3.5" />}
            <span>{pending ? "Processing..." : dialog.confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminToast({
  toast,
  onDismiss,
}: {
  toast: ToastState | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;

  return (
    <div
      key={toast.id}
      className="fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-full border border-[#F5F0E6]/15 bg-[#0B0B0B] px-5 py-3 text-xs font-medium text-[#F5F0E6] shadow-2xl"
      role="status"
    >
      <span
        className={`h-2 w-2 rounded-full ${
          toast.tone === "error" ? "bg-red-500" : "bg-[#455CE9]"
        }`}
      />
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-1 cursor-pointer font-mono text-[11px] text-[#A3A098] hover:text-[#F5F0E6]"
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  );
}

export function Spinner({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
      />
    </svg>
  );
}
