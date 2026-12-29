import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const dynamic = "force-static";
export const alt = `${siteConfig.name} — Verified Job Vacancies`;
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
          padding: 72,
          background: "#f8fafc",
          fontFamily: "system-ui, sans-serif",
          border: "14px solid #ffffff",
        }}
      >
        {/* Top brand mark */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(180deg, #10b981 0%, #059669 100%)",
              color: "#ffffff",
              fontSize: 32,
              fontWeight: 800,
            }}
          >
            J
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 800,
              color: "#0f172a",
              letterSpacing: "-0.02em",
            }}
          >
            {siteConfig.name}
          </div>
        </div>

        {/* Main headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 960 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 20,
              fontWeight: 700,
              color: "#059669",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            Verified Career Announcements &bull; Sri Lanka
          </div>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              color: "#0f172a",
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            {siteConfig.tagline}
          </div>
        </div>

        {/* Footer strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #e2e8f0",
            paddingTop: 28,
            fontSize: 22,
            color: "#475569",
          }}
        >
          <div>Direct employer application links &bull; No account required</div>
          <div style={{ fontWeight: 700, color: "#059669" }}>
            {siteConfig.url.replace(/^https?:\/\//, "")}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
