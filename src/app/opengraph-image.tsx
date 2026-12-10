import { ImageResponse } from "next/og";
import { getSiteName, getSiteUrl } from "@/lib/env";

export const alt = "Trestify — Fewer, better things. Chosen with care.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CATEGORIES = [
  { name: "Kitchen", accent: "#B84A27", soft: "#F6E5D9" },
  { name: "Electronics", accent: "#38BDF8", soft: "#0C1D33" },
  { name: "Home", accent: "#5B6F5E", soft: "#E9EEE8" },
  { name: "Fitness", accent: "#FF4D1A", soft: "#1B1F24" },
];

export default function OpenGraphImage() {
  const siteName = getSiteName();
  let host = "trestify.com";
  try {
    host = new URL(getSiteUrl()).host;
  } catch {
    // keep the fallback label if the environment value is malformed
  }
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FAF9F6",
          color: "#141413",
          padding: "64px 68px",
          fontFamily: "Arial, Helvetica, sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-140px",
            right: "-100px",
            width: "480px",
            height: "480px",
            borderRadius: "9999px",
            background: "#E8E0D2",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-180px",
            left: "38%",
            width: "420px",
            height: "420px",
            borderRadius: "9999px",
            background: "#DCE5F5",
            display: "flex",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline" }}>
            <span style={{ fontSize: "40px", fontWeight: 700, letterSpacing: "-1px" }}>
              {siteName}
            </span>
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "9999px",
                background: "#1D4ED8",
                marginLeft: "8px",
                display: "flex",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              border: "1px solid #E6E2D8",
              borderRadius: "9999px",
              padding: "8px 16px",
              fontSize: "16px",
              color: "#5F5C55",
              letterSpacing: "1.5px",
              textTransform: "uppercase",
            }}
          >
            Independent product research
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div
            style={{
              fontSize: "84px",
              lineHeight: 0.98,
              fontWeight: 700,
              letterSpacing: "-3.5px",
              maxWidth: "900px",
              display: "flex",
            }}
          >
            Fewer, better things.
          </div>
          <div
            style={{
              fontSize: "84px",
              lineHeight: 0.98,
              fontWeight: 700,
              letterSpacing: "-3.5px",
              color: "#5F5C55",
              display: "flex",
              marginTop: "6px",
            }}
          >
            Chosen with care.
          </div>
          <div
            style={{
              marginTop: "26px",
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#5F5C55",
              maxWidth: "760px",
              display: "flex",
            }}
          >
            An editorial catalogue for the kitchen, the desk, the quiet corner,
            and the training corner. No scraped prices. No paid rankings.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            {CATEGORIES.map((category) => (
              <div
                key={category.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginRight: "12px",
                  padding: "10px 18px",
                  borderRadius: "9999px",
                  background: category.soft,
                  color:
                    category.name === "Electronics" || category.name === "Fitness"
                      ? "#F8FAFC"
                      : "#141413",
                  fontSize: "17px",
                  fontWeight: 600,
                }}
              >
                <span
                  style={{
                    width: "9px",
                    height: "9px",
                    borderRadius: "9999px",
                    background: category.accent,
                    marginRight: "8px",
                    display: "flex",
                  }}
                />
                {category.name}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", color: "#5F5C55", fontSize: "17px" }}>
            {host}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
