import { ImageResponse } from "next/og";

export const alt = "PlacementTrack — Campus placement prep for SJEC students";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Preview card shown when the site link is shared on WhatsApp, LinkedIn, etc. */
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
          background: "#F7F8FB",
          color: "#0B1B33",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 16,
              background: "#1B4B91",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            PT
          </div>
          <div style={{ fontSize: 36, fontWeight: 700 }}>PlacementTrack</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1 }}>
            Walk into placements
          </div>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1, color: "#1B4B91" }}>
            knowing what to expect.
          </div>
          <div style={{ marginTop: 28, fontSize: 30, color: "#5B6B85" }}>
            Past drives and interview experiences from SJEC seniors.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, fontSize: 24, color: "#1B4B91" }}>
          {["Aptitude", "Coding", "Technical", "HR", "Offer"].map((step) => (
            <div
              key={step}
              style={{
                padding: "10px 22px",
                borderRadius: 999,
                background: "#E8EEF8",
                display: "flex",
              }}
            >
              {step}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
