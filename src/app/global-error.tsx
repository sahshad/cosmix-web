"use client";

import errorsMessages from "@/messages/en/errors.json";

const primaryButtonStyle = {
  height: 44,
  padding: "0 28px",
  borderRadius: 9999,
  border: "none",
  background: "oklch(60.56% 0.219 292.72)",
  color: "#ffffff",
  fontSize: 14,
  fontWeight: 700,
  cursor: "pointer",
  boxShadow: "0 10px 25px oklch(60.56% 0.219 292.72 / 0.25)",
} as const;

const secondaryButtonStyle = {
  height: 44,
  padding: "0 22px",
  borderRadius: 9999,
  border: "1px solid #e5e7eb",
  background: "#ffffff",
  color: "#111827",
  fontSize: 14,
  fontWeight: 700,
  cursor: "pointer",
} as const;

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const copy = errorsMessages.error;

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          overflow: "hidden",
          background: "oklch(0.985 0 0)",
          color: "#111827",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <main
          style={{
            position: "relative",
            display: "flex",
            minHeight: "100vh",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            padding: 24,
            boxSizing: "border-box",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.4,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 500,
                height: 500,
                transform: "translate(-50%, -50%)",
                borderRadius: 9999,
                background: "oklch(60.56% 0.219 292.72 / 0.10)",
                filter: "blur(120px)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: "33%",
                top: "33%",
                width: 300,
                height: 300,
                borderRadius: 9999,
                background: "rgba(139, 92, 246, 0.10)",
                filter: "blur(100px)",
              }}
            />
          </div>

          <div
            role="alert"
            style={{
              position: "relative",
              zIndex: 1,
              maxWidth: 420,
              textAlign: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 80,
                height: 80,
                margin: "0 auto 24px",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 24,
                background:
                  "linear-gradient(135deg, oklch(60.56% 0.219 292.72), oklch(45% 0.219 292.72))",
                boxShadow: "0 25px 50px oklch(60.56% 0.219 292.72 / 0.25)",
                transform: "rotate(6deg)",
              }}
            >
              <span aria-hidden="true" style={{ fontSize: 36, fontWeight: 800, color: "#ffffff" }}>
                !
              </span>
            </div>

            <p
              style={{
                margin: 0,
                fontSize: 64,
                lineHeight: 1,
                fontWeight: 900,
                letterSpacing: "-0.055em",
                color: "oklch(60.56% 0.219 292.72)",
              }}
            >
              500
            </p>
            <h1 style={{ margin: "16px 0 8px", fontSize: 24, fontWeight: 700 }}>
              {copy.title}
            </h1>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#6b7280" }}>
              {copy.description}
            </p>
            {error.digest && (
              <p
                style={{
                  margin: "12px 0 0",
                  fontSize: 11,
                  lineHeight: 1.5,
                  color: "#9ca3af",
                  wordBreak: "break-all",
                  fontFamily: "ui-monospace, monospace",
                }}
              >
                {error.digest}
              </p>
            )}

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 12,
                marginTop: 28,
              }}
            >
              <button type="button" onClick={reset} style={primaryButtonStyle}>
                {copy.retry}
              </button>
              <button
                type="button"
                onClick={() => window.location.assign("/")}
                style={secondaryButtonStyle}
              >
                {copy.returnHome}
              </button>
            </div>
          </div>

          <p
            style={{
              position: "absolute",
              bottom: 32,
              left: "50%",
              transform: "translateX(-50%)",
              margin: 0,
              fontSize: 10,
              fontWeight: 900,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "rgba(17, 24, 39, 0.22)",
            }}
          >
            {copy.footer}
          </p>
        </main>
      </body>
    </html>
  );
}
