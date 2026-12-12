import { ImageResponse } from "next/og";
import { profile } from "@/content/site";

/** Social sharing image (1200×630), generated at build time — no image file needed. */
export const alt = `${profile.name} — ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "radial-gradient(circle at 78% 42%, #1b3a9a 0%, #0b1430 28%, #03040a 62%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 999,
              border: "2px solid #3ee0ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            {profile.monogram}
          </div>
          <div style={{ fontSize: 22, letterSpacing: 6, color: "#3ee0ff" }}>{profile.brand.toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>{profile.name}</div>
          <div style={{ marginTop: 24, fontSize: 30, letterSpacing: 4, color: "#3ee0ff" }}>
            {profile.title.toUpperCase()}
          </div>
          <div style={{ marginTop: 28, fontSize: 30, color: "#c9d2e3", maxWidth: 900 }}>{profile.tagline}</div>
        </div>
      </div>
    ),
    size,
  );
}
