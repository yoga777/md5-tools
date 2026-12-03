import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "MD5 Tools — Pecahkan & Buat Hash MD5";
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
          backgroundColor: "#F4F5FB",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 150,
            height: 150,
            borderRadius: 34,
            backgroundColor: "#4F46E5",
            color: "#ffffff",
            fontSize: 58,
            fontWeight: 700,
            fontFamily: "monospace",
          }}
        >
          m5
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 56,
            fontSize: 84,
            fontWeight: 800,
            letterSpacing: -2,
          }}
        >
          <span style={{ color: "#17182B" }}>md5</span>
          <span style={{ color: "#4F46E5" }}>tools</span>
        </div>
        <div style={{ marginTop: 18, fontSize: 36, color: "#5D6076" }}>
          Pecahkan &amp; buat hash MD5 — langsung di browser.
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 44,
            backgroundColor: "#EEF0FF",
            color: "#4F46E5",
            borderRadius: 28,
            padding: "12px 28px",
            fontSize: 25,
            fontFamily: "monospace",
            alignSelf: "flex-start",
          }}
        >
          md5 tools online — gratis
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 24,
            backgroundColor: "#4F46E5",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
