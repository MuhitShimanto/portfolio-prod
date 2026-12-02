"use client";

import dynamic from "next/dynamic";

const ContactForm = dynamic(
  () => import("@/components/ContactForm").then((m) => m.ContactForm),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-4 p-6 sm:p-8" aria-busy="true">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-[68px] rounded-xl bg-[#EFE9DC]/80" />
          <div className="h-[68px] rounded-xl bg-[#EFE9DC]/80" />
        </div>
        <div className="h-[68px] rounded-xl bg-[#EFE9DC]/80" />
        <div className="h-[132px] rounded-xl bg-[#EFE9DC]/80" />
        <div className="h-[50px] w-44 rounded-full bg-[#EFE9DC]/80" />
      </div>
    ),
  }
);

export function ContactFormLoader() {
  return <ContactForm />;
}
