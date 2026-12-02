import type { SVGProps } from "react";

function isHotlinkedIcons8(url: string): boolean {
  return url.includes("img.icons8.com");
}

function resolveTechSymbolId(name: string): string {
  const key = name.toLowerCase();
  if (key.includes("typescript") || key === "ts") return "tech-ts";
  if (key.includes("javascript") || key === "js") return "tech-js";
  if (key === "java" || key.startsWith("java ")) return "tech-java";
  if (key.includes("python")) return "tech-python";
  if (key.includes("next")) return "tech-nextjs";
  if (key.includes("react")) return "tech-react";
  if (key.includes("tailwind")) return "tech-tailwind";
  if (key.includes("html")) return "tech-html";
  if (key.includes("daisy")) return "tech-daisyui";
  if (key.includes("css")) return "tech-css";
  if (key.includes("node")) return "tech-node";
  if (key.includes("express")) return "tech-express";
  if (key.includes("postgres") || key.includes("neon")) return "tech-postgres";
  if (key.includes("mongo")) return "tech-mongo";
  if (key.includes("mysql") || key.includes("sql")) return "tech-mysql";
  if (key.includes("prisma")) return "tech-prisma";
  if (key.includes("git")) return "tech-git";
  if (key.includes("firebase")) return "tech-firebase";
  if (key.includes("postman")) return "tech-postman";
  if (key.includes("vercel") || key.includes("netlify") || key.includes("cloud"))
    return "tech-vercel";
  if (key.includes("figma")) return "tech-figma";
  if (key.includes("photoshop") || key.includes("illustrator") || key.includes("adobe"))
    return "tech-adobe";
  if (key.includes("docker")) return "tech-docker";
  if (key.includes("gsap") || key.includes("motion") || key.includes("framer"))
    return "tech-gsap";
  return "tech-code";
}

/**
 * Single hidden SVG sprite rendered once per page so all 60+ icon usages
 * reference lightweight <use href="#tech-..." /> pointers instead of duplicating paths.
 */
export function TechLogoSprite() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute h-0 w-0 overflow-hidden"
    >
      <defs>
        <symbol id="tech-ts" viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20" rx="3" fill="#3178C6" />
          <path
            fill="#FFFFFF"
            d="M13.6 17.5c.7.4 1.6.6 2.5.6 1.8 0 3-.9 3-2.4 0-1.3-.8-2-2.4-2.5-.9-.3-1.2-.5-1.2-.9 0-.4.4-.7 1-.7.7 0 1.3.2 1.8.5l.5-1.5c-.6-.3-1.4-.5-2.3-.5-1.8 0-2.9 1-2.9 2.3 0 1.3.9 2 2.4 2.5.9.3 1.2.6 1.2 1 0 .5-.4.8-1.2.8-.8 0-1.5-.3-2.1-.7l-.3 1.5ZM11.5 11.4H13V9.8H6.8v1.6h1.6v6.5h1.9v-6.5h1.2Z"
          />
        </symbol>

        <symbol id="tech-js" viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20" rx="3" fill="#F7DF1E" />
          <path
            fill="#1A1A1A"
            d="M10.7 10.2h1.9v5.4c0 1.8-.9 2.7-2.6 2.7-.8 0-1.5-.2-2-.6l.6-1.4c.4.3.8.4 1.2.4.6 0 .9-.3.9-1.1v-5.4Zm3.3 6.2c.6.4 1.3.7 2.1.7.7 0 1.1-.3 1.1-.7 0-.4-.3-.6-1.2-.9-1.4-.5-2.2-1.2-2.2-2.4 0-1.4 1.1-2.3 2.8-2.3.8 0 1.6.2 2.1.5l-.5 1.4c-.4-.2-1-.4-1.6-.4-.6 0-1 .2-1 .6 0 .4.3.6 1.3.9 1.4.5 2.2 1.2 2.2 2.4 0 1.5-1.1 2.4-3 2.4-1 0-1.9-.3-2.6-.7l.5-1.5Z"
          />
        </symbol>

        <symbol id="tech-java" viewBox="0 0 24 24">
          <path
            fill="#EA2D2E"
            d="M11.6 3.2c1.1 1.4-.4 2.4-.9 3.4-.5.9.2 1.8.8 2.4-1.3-.6-2.3-1.5-1.7-2.8.5-1 1.7-1.6 1.8-3Zm2.8 1.7c.7 1-.3 1.8-.7 2.5-.3.6.1 1.2.5 1.6-1-.4-1.6-1.1-1.2-2 .3-.8 1.2-1.2 1.4-2.1Z"
          />
          <path
            fill="#5382A1"
            d="M6.5 11.5h9.5c1.7 0 3 1 3 2.4 0 1.3-1.1 2.3-2.6 2.4h-.6c-.7 1.3-2.3 2.2-4.5 2.2-2.9 0-4.8-1.4-4.8-3.8v-3.2Zm9.5 3.4c.8 0 1.4-.4 1.4-1s-.6-1-1.4-1h-.5v2h.5Z"
          />
          <ellipse cx="11.2" cy="19.8" rx="6.2" ry="1.4" fill="#EA2D2E" opacity="0.85" />
        </symbol>

        <symbol id="tech-python" viewBox="0 0 24 24">
          <path
            fill="#3776AB"
            d="M11.9 3C8.5 3 8.8 4.5 8.8 4.5v2h3.3v.7H7.4S5 6.9 5 10.4s2 3.3 2 3.3h1.2v-1.7s-.1-2 2-2h3.4s1.9 0 1.9-1.8V5s.3-2-3.6-2Zm-1.8 1.2a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5Z"
          />
          <path
            fill="#FFD43B"
            d="M12.1 21c3.4 0 3.1-1.5 3.1-1.5v-2h-3.3v-.7h4.7s2.4.3 2.4-3.2-2-3.3-2-3.3h-1.2v1.7s.1 2-2 2h-3.4s-1.9 0-1.9 1.8V19s-.3 2 3.6 2Zm1.8-1.2a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"
          />
        </symbol>

        <symbol id="tech-nextjs" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm3.9 14.9L9.8 8.9v6.3H8.4V7.2h1.6l6.7 8.5V7.2h1.4v9.7h-2.2Z" />
        </symbol>

        <symbol id="tech-react" viewBox="0 0 24 24" fill="none" stroke="#149ECA" strokeWidth="1.5">
          <circle cx="12" cy="12" r="2.1" fill="#149ECA" stroke="none" />
          <ellipse cx="12" cy="12" rx="9.2" ry="3.7" />
          <ellipse cx="12" cy="12" rx="9.2" ry="3.7" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.2" ry="3.7" transform="rotate(120 12 12)" />
        </symbol>

        <symbol id="tech-tailwind" viewBox="0 0 24 24" fill="#06B6D4">
          <path d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C15.6 7.2 14.5 6 12 6ZM7 12c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C10.6 13.2 9.5 12 7 12Z" />
        </symbol>

        <symbol id="tech-html" viewBox="0 0 24 24">
          <path fill="#E34F26" d="M4 3h16l-1.5 16.5L12 21.5l-6.5-2L4 3Z" />
          <path
            fill="#FFFFFF"
            d="M7.5 7.5h9l-.2 2.1H9.8l.2 2.1h6.1l-.5 5.1-3.6 1-3.6-1-.2-2.7h2.1l.1 1.2 1.6.4 1.6-.4.2-1.8H8.1L7.5 7.5Z"
          />
        </symbol>

        <symbol id="tech-daisyui" viewBox="0 0 24 24">
          <circle cx="12" cy="6.2" r="3" fill="#5A0EF8" />
          <circle cx="17" cy="9.1" r="3" fill="#5A0EF8" />
          <circle cx="17" cy="14.9" r="3" fill="#5A0EF8" />
          <circle cx="12" cy="17.8" r="3" fill="#5A0EF8" />
          <circle cx="7" cy="14.9" r="3" fill="#5A0EF8" />
          <circle cx="7" cy="9.1" r="3" fill="#5A0EF8" />
          <circle cx="12" cy="12" r="3.4" fill="#FF9903" />
        </symbol>

        <symbol id="tech-css" viewBox="0 0 24 24">
          <path fill="#1572B6" d="M4 3h16l-1.5 16.5L12 21.5l-6.5-2L4 3Z" />
          <path
            fill="#FFFFFF"
            d="M7.5 7.5h9l-.6 7.4-3.9 1.1-3.9-1.1-.2-2.3h2.1l.1 1 1.9.5 1.9-.5.2-2H8l-.2-2h6.4l.1-1.1H7.7l-.2-1Z"
          />
        </symbol>

        <symbol id="tech-node" viewBox="0 0 24 24">
          <path fill="#5FA04E" d="M12 2.2 20.4 7v10L12 21.8 3.6 17V7L12 2.2Z" />
          <path
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9.2 15V9l5.6 6V9"
          />
        </symbol>

        <symbol id="tech-express" viewBox="0 0 24 24" fill="currentColor">
          <rect x="2" y="4" width="20" height="16" rx="3" fill="currentColor" opacity="0.12" />
          <path d="M5.5 9h5.2v1.5H7.2v1.2h3v1.4h-3v1.4h3.6V16H5.5V9Zm7.2 0h1.9l1.3 2.1L17.2 9H19l-2.1 3.4L19.1 16h-1.9l-1.4-2.3L14.4 16h-1.9l2.2-3.5L12.7 9Z" />
        </symbol>

        <symbol id="tech-postgres" viewBox="0 0 24 24">
          <path
            fill="#336791"
            d="M17.2 5.4c-1.5-1.2-3.6-1.4-5.2-1.1-1.6-.3-3.7-.1-5.2 1.1-2.2 1.8-2.6 5.2-1.6 8.3.9 2.7 2.8 4.4 4.7 4.7.8.1 1.3-.1 1.6-.6v2.7c0 .8.6 1.4 1.4 1.4.9 0 1.6-.7 1.7-1.6l.4-2.5c1.8-.4 3.5-2.1 4.1-4.8.7-3 .1-6-1.9-7.6Z"
          />
          <circle cx="9.6" cy="9.8" r="1.1" fill="#FFFFFF" />
          <circle cx="14.4" cy="9.8" r="1.1" fill="#FFFFFF" />
          <path fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" d="M12 11.5v5.8" />
        </symbol>

        <symbol id="tech-mongo" viewBox="0 0 24 24">
          <path
            fill="#47A248"
            d="M12.3 2.3C10 5.5 7.5 8.5 7.5 12.6c0 3.3 1.9 5.6 4.1 6.7l.4 2.4h.7l.4-2.4c2.2-1.1 4.1-3.4 4.1-6.7 0-4.1-2.5-7.1-4.9-10.3Z"
          />
          <path
            fill="#A6E3A1"
            d="M12.3 2.3v17c2.2-1.1 4.1-3.4 4.1-6.7 0-4.1-2.5-7.1-4.1-10.3Z"
            opacity="0.45"
          />
        </symbol>

        <symbol id="tech-mysql" viewBox="0 0 24 24" fill="none" stroke="#00758F" strokeWidth="1.8">
          <ellipse cx="12" cy="6" rx="7" ry="2.8" fill="#00758F" fillOpacity="0.16" />
          <path d="M5 6v6c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8V6" />
          <path d="M5 12v6c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8v-6" />
        </symbol>

        <symbol id="tech-prisma" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M12.4 2.8 4.4 17.6l7.8 3.6 7.4-3.1-7.2-15.3Z" />
          <path d="M12.4 2.8v18.4" />
        </symbol>

        <symbol id="tech-git" viewBox="0 0 24 24">
          <rect
            x="4.2"
            y="4.2"
            width="15.6"
            height="15.6"
            rx="2.6"
            transform="rotate(45 12 12)"
            fill="#F05032"
          />
          <path
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.7"
            strokeLinecap="round"
            d="M9.6 7.4 14.4 12m-2.4-2.4v6.8"
          />
          <circle cx="12" cy="9.6" r="1.4" fill="#FFFFFF" />
          <circle cx="12" cy="16.4" r="1.4" fill="#FFFFFF" />
          <circle cx="15.2" cy="12.8" r="1.4" fill="#FFFFFF" />
        </symbol>

        <symbol id="tech-firebase" viewBox="0 0 24 24">
          <path fill="#FFA000" d="M5.5 17.5 8 4.2c.1-.6.9-.7 1.2-.2l2.6 4.9-6.3 8.6Z" />
          <path fill="#F57C00" d="M5.5 17.5 14 9l1.8-3.4c.3-.5 1-.4 1.1.2l1.6 11.7-6.5 3.6-6.5-3.6Z" />
          <path fill="#FFCA28" d="M5.5 17.5 15.6 7.4l2.9 10.1-6.5 3.6-6.5-3.6Z" />
        </symbol>

        <symbol id="tech-postman" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9.5" fill="#FF6C37" />
          <path
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m8.2 15.8 7.6-7.6m-4.2 0h4.2v4.2"
          />
        </symbol>

        <symbol id="tech-vercel" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 4 21 19.5H3L12 4Z" />
        </symbol>

        <symbol id="tech-figma" viewBox="0 0 24 24">
          <path fill="#F24E1E" d="M9 3h3v6H9a3 3 0 0 1 0-6Z" />
          <path fill="#FF7262" d="M12 3h3a3 3 0 0 1 0 6h-3V3Z" />
          <path fill="#A259FF" d="M9 9h3v6H9a3 3 0 0 1 0-6Z" />
          <circle cx="15" cy="12" r="3" fill="#1ABCFE" />
          <path fill="#0ACF83" d="M9 15h3v3a3 3 0 1 1-3-3Z" />
        </symbol>

        <symbol id="tech-adobe" viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#001E36" />
          <path
            fill="#31A8FF"
            d="M7 16V8h3.1c1.7 0 2.8.9 2.8 2.5S11.8 13 10.1 13H8.7v3H7Zm1.7-4.4H10c.8 0 1.2-.4 1.2-1.1S10.8 9.4 10 9.4H8.7v2.2Zm5 3.9.4-1.3c.5.3 1.1.5 1.7.5.6 0 .9-.2.9-.5s-.3-.5-1-.7c-1.1-.4-1.8-.9-1.8-1.9 0-1.1.9-1.8 2.3-1.8.7 0 1.3.2 1.8.4l-.4 1.3c-.4-.2-.9-.4-1.4-.4-.5 0-.8.2-.8.5s.3.4 1 .7c1.2.4 1.8.9 1.8 1.9 0 1.1-.9 1.9-2.5 1.9-.8 0-1.5-.2-2-.6Z"
          />
        </symbol>

        <symbol id="tech-docker" viewBox="0 0 24 24" fill="#2496ED">
          <path d="M21.4 11.4c-.7-.5-1.7-.6-2.5-.4-.2-1-.9-1.8-1.7-2.4l-.4-.2-.3.4c-.5.8-.7 1.9-.5 2.9-.5.3-1.3.5-2.1.5H2.4c-.2 1.6.1 3.3.9 4.7 1.1 1.8 2.9 2.8 5.4 2.8 4.4 0 7.7-2 9.4-6 .7 0 2.2 0 3-1.4l.2-.4-.3-.5ZM7.2 9.7H5v2h2.2v-2Zm2.8 0H7.8v2H10v-2Zm2.8 0h-2.2v2h2.2v-2Zm2.8 0h-2.2v2h2.2v-2Zm-5.6-2.6H7.8v2H10v-2Zm2.8 0h-2.2v2h2.2v-2Zm0-2.6h-2.2v2h2.2v-2Z" />
        </symbol>

        <symbol id="tech-gsap" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M13 2 4 14h7l-1 8 10-12h-7l0-8Z" />
        </symbol>

        <symbol id="tech-code" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="m8 8-4 4 4 4m8-8 4 4-4 4m-5 2 2-12" />
        </symbol>
      </defs>
    </svg>
  );
}

export function TechLogo({
  name,
  imageUrl,
  className = "h-5 w-5",
  decorative = true,
}: {
  name: string;
  imageUrl?: string | null;
  className?: string;
  decorative?: boolean;
}) {
  if (imageUrl && !isHotlinkedIcons8(imageUrl)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt={decorative ? "" : name}
        width={24}
        height={24}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`${className} object-contain`}
      />
    );
  }

  const symbolId = resolveTechSymbolId(name);
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <use href={`#${symbolId}`} />
    </svg>
  );
}

export type TechLogoProps = SVGProps<SVGSVGElement>;
