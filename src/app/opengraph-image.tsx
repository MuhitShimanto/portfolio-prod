import { ImageResponse } from "next/og";
import { SITE_HOST } from "@/lib/site";

export const alt =
  "Muhit Shimanto — Full-Stack Software Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#0B0B0B",
          color: "#F5F0E6",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "16px",
                height: "16px",
                borderRadius: "4px",
                background: "#455CE9",
              }}
            />
            <span
              style={{
                fontSize: 22,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#A3A098",
              }}
            >
              MUHIT SHIMANTO
            </span>
          </div>
          <span
            style={{
              fontSize: 18,
              color: "#A3A098",
              border: "1px solid rgba(245,240,230,0.2)",
              borderRadius: "999px",
              padding: "8px 20px",
            }}
          >
            Bangladesh · Remote (GMT+6)
          </span>
        </div>

        {/* Center hero copy */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: 74,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              display: "flex",
              flexWrap: "wrap",
            }}
          >
            <span>Full-Stack Software Engineer</span>
            <span style={{ color: "#455CE9" }}>.</span>
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#A3A098",
              lineHeight: 1.4,
              maxWidth: "920px",
            }}
          >
            Building fast Next.js interfaces, resilient PostgreSQL backends, and
            AI-powered web products end to end.
          </div>
        </div>

        {/* Bottom stack strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(245,240,230,0.14)",
            paddingTop: "28px",
          }}
        >
          <div style={{ display: "flex", gap: "14px" }}>
            {["Next.js", "TypeScript", "Node.js", "PostgreSQL", "Prisma"].map(
              (tech) => (
                <span
                  key={tech}
                  style={{
                    fontSize: 18,
                    padding: "8px 18px",
                    borderRadius: "999px",
                    background: "#161616",
                    border: "1px solid rgba(245,240,230,0.14)",
                    color: "#F5F0E6",
                  }}
                >
                  {tech}
                </span>
              )
            )}
          </div>
          <span style={{ fontSize: 20, color: "#455CE9", fontWeight: 600 }}>
            {SITE_HOST}
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
