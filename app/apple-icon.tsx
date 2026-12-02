import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iOS: the navy "PT" mark, edge to edge (iOS rounds the corners). */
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
          background: "#1B4B91",
          color: "#FFFFFF",
          fontSize: 84,
          fontWeight: 700,
          letterSpacing: -3,
        }}
      >
        PT
      </div>
    ),
    size,
  );
}
