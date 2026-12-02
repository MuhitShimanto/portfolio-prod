import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0B0B0B",
          borderRadius: "36px",
          color: "#F5F0E6",
          fontFamily: "sans-serif",
          fontSize: 92,
          fontWeight: 700,
          letterSpacing: "-0.04em",
        }}
      >
        <span>M</span>
        <span style={{ color: "#455CE9" }}>.</span>
      </div>
    ),
    { ...size }
  );
}
