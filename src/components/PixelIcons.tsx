import type { SVGProps } from "react";

export function PixelArrowUpRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="h-3.5 w-3.5"
      {...props}
    >
      <rect x="4" y="3" width="9" height="2" />
      <rect x="11" y="5" width="2" height="7" />
      <rect x="9" y="5" width="2" height="2" />
      <rect x="7" y="7" width="2" height="2" />
      <rect x="5" y="9" width="2" height="2" />
      <rect x="3" y="11" width="2" height="2" />
    </svg>
  );
}

export function PixelArrowRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="h-3.5 w-3.5"
      {...props}
    >
      <rect x="2" y="7" width="10" height="2" />
      <rect x="8" y="3" width="2" height="2" />
      <rect x="10" y="5" width="2" height="2" />
      <rect x="12" y="7" width="2" height="2" />
      <rect x="10" y="9" width="2" height="2" />
      <rect x="8" y="11" width="2" height="2" />
    </svg>
  );
}

export function PixelCheck(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="h-3.5 w-3.5"
      {...props}
    >
      <rect x="2" y="8" width="2" height="3" />
      <rect x="3" y="9" width="2" height="3" />
      <rect x="5" y="10" width="2" height="3" />
      <rect x="6" y="11" width="2" height="2" />
      <rect x="7" y="9" width="2" height="3" />
      <rect x="9" y="7" width="2" height="3" />
      <rect x="11" y="5" width="2" height="3" />
      <rect x="13" y="3" width="2" height="3" />
    </svg>
  );
}

export function PixelMessage(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="h-4 w-4"
      {...props}
    >
      <rect x="2" y="2" width="12" height="2" />
      <rect x="1" y="4" width="2" height="7" />
      <rect x="13" y="4" width="2" height="7" />
      <rect x="2" y="11" width="12" height="2" />
      <rect x="4" y="13" width="2" height="2" />
      <rect x="4" y="6" width="2" height="2" />
      <rect x="7" y="6" width="2" height="2" />
      <rect x="10" y="6" width="2" height="2" />
    </svg>
  );
}

export function PixelArrowDown(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="h-3.5 w-3.5"
      {...props}
    >
      <rect x="7" y="2" width="2" height="10" />
      <rect x="3" y="8" width="2" height="2" />
      <rect x="5" y="10" width="2" height="2" />
      <rect x="7" y="12" width="2" height="2" />
      <rect x="9" y="10" width="2" height="2" />
      <rect x="11" y="8" width="2" height="2" />
    </svg>
  );
}

export function PixelSparkle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="h-3.5 w-3.5"
      {...props}
    >
      <rect x="7" y="1" width="2" height="4" />
      <rect x="7" y="11" width="2" height="4" />
      <rect x="1" y="7" width="4" height="2" />
      <rect x="11" y="7" width="4" height="2" />
      <rect x="5" y="5" width="2" height="2" />
      <rect x="9" y="5" width="2" height="2" />
      <rect x="5" y="9" width="2" height="2" />
      <rect x="9" y="9" width="2" height="2" />
    </svg>
  );
}

export function PixelTerminal(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="h-3.5 w-3.5"
      {...props}
    >
      <rect x="1" y="2" width="14" height="2" />
      <rect x="1" y="12" width="14" height="2" />
      <rect x="1" y="4" width="2" height="8" />
      <rect x="13" y="4" width="2" height="8" />
      <rect x="4" y="6" width="2" height="2" />
      <rect x="6" y="8" width="2" height="2" />
      <rect x="4" y="10" width="2" height="2" />
      <rect x="9" y="10" width="3" height="2" />
    </svg>
  );
}

export function PixelCorners({
  className = "",
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  const color = tone === "light" ? "border-[#0B0B0B]/25" : "border-[#F5F0E6]/30";
  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 h-2 w-2 border-t-2 border-l-2 ${color} ${className}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 right-0 h-2 w-2 border-t-2 border-r-2 ${color} ${className}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0 h-2 w-2 border-b-2 border-l-2 ${color} ${className}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 bottom-0 h-2 w-2 border-r-2 border-b-2 ${color} ${className}`}
      />
    </>
  );
}
