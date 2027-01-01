import { ImageResponse } from "next/og";

/**
 * App icons generated at runtime (192 / 512 / 180 for Apple touch):
 * a warm picture book with a red spine on amber — no binary assets
 * in the repo, identical on every deploy.
 */
export function generateStaticParams() {
  return [{ size: "192" }, { size: "512" }, { size: "180" }];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string }> },
) {
  const { size: raw } = await params;
  const size = [192, 512, 180].includes(Number(raw)) ? Number(raw) : 512;
  const bookW = size * 0.62;
  const bookH = size * 0.72;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f59e0b",
        }}
      >
        <div
          style={{
            width: bookW,
            height: bookH,
            display: "flex",
            background: "#fffbeb",
            borderRadius: size * 0.06,
            overflow: "hidden",
            boxShadow: `0 ${size * 0.03}px ${size * 0.08}px rgba(120,53,15,.45)`,
          }}
        >
          <div style={{ width: bookW * 0.16, height: "100%", background: "#dc2626" }} />
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: size * 0.05,
            }}
          >
            <div
              style={{
                width: size * 0.2,
                height: size * 0.2,
                borderRadius: "50%",
                background: "#fbbf24",
              }}
            />
            <div style={{ width: bookW * 0.55, height: size * 0.035, borderRadius: 999, background: "#d6d3d1" }} />
            <div style={{ width: bookW * 0.42, height: size * 0.035, borderRadius: 999, background: "#e7e5e4" }} />
          </div>
        </div>
      </div>
    ),
    {
      width: size,
      height: size,
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
  );
}
