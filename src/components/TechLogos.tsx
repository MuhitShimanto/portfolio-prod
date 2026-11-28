import type { SVGProps } from "react";

export function TechLogo({
  name,
  imageUrl,
  className = "h-5 w-5",
}: {
  name: string;
  imageUrl?: string | null;
  className?: string;
}) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        loading="lazy"
        draggable={false}
        className={`${className} object-contain`}
      />
    );
  }

  const key = name.toLowerCase();

  if (key.includes("next")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm3.9 14.7L9.8 8.8v6.4H8.4V7.2h1.6l6.7 8.6V7.2h1.4v9.5h-2.2Z" />
      </svg>
    );
  }

  if (key.includes("typescript") || key === "ts") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M3 3h18v18H3V3Zm10.7 13.7c.7.4 1.6.6 2.6.6 1.7 0 2.9-.8 2.9-2.2 0-1.3-.8-1.9-2.4-2.5-.9-.3-1.2-.5-1.2-.9 0-.4.4-.7 1.1-.7.7 0 1.3.2 1.8.5l.5-1.4c-.6-.3-1.4-.5-2.3-.5-1.7 0-2.8.9-2.8 2.2 0 1.3.9 1.9 2.4 2.4.9.3 1.2.6 1.2 1 0 .5-.4.8-1.2.8-.8 0-1.6-.3-2.2-.7l-.4 1.4ZM11.5 11H13V9.5H7.2V11h1.5v6.2h1.8V11h1Z" />
      </svg>
    );
  }

  if (key.includes("react")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    );
  }

  if (key.includes("tailwind")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C15.6 7.2 14.5 6 12 6ZM7 12c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C10.6 13.2 9.5 12 7 12Z" />
      </svg>
    );
  }

  if (key.includes("postgres") || key.includes("neon") || key.includes("sql")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
        <ellipse cx="12" cy="6" rx="7" ry="3" />
        <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
        <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
      </svg>
    );
  }

  if (key.includes("prisma")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
        <path d="M12 3 4 18l8 3 8-3L12 3Z" />
        <path d="M12 3v18" />
      </svg>
    );
  }

  if (key.includes("node")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
        <path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z" />
        <path d="M9.5 14.5V9.5l5 5V9.5" />
      </svg>
    );
  }

  if (key.includes("docker")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M4 13h16c0 3.5-2.8 6-7 6-4.7 0-8-2.4-9-6Zm3-3h2.5v2H7v-2Zm3.2 0h2.5v2h-2.5v-2Zm3.2 0H16v2h-2.6v-2Zm-3.2-2.8h2.5v2h-2.5v-2Zm3.2 0H16v2h-2.6v-2Z" />
      </svg>
    );
  }

  if (key.includes("gsap") || key.includes("motion") || key.includes("framer")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
        <path d="M13 2 4 14h7l-1 8 10-12h-7l0-8Z" />
      </svg>
    );
  }

  if (key.includes("figma")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
        <path d="M9 3h3v6H9a3 3 0 0 1 0-6Zm3 0h3a3 3 0 0 1 0 6h-3V3ZM9 9h3v6H9a3 3 0 0 1 0-6Zm6 3a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 15h3v3a3 3 0 0 1-3 3 3 3 0 0 1 0-6Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="m8 8-4 4 4 4m8-8 4 4-4 4m-5 2 2-12" />
    </svg>
  );
}

export type TechLogoProps = SVGProps<SVGSVGElement>;
