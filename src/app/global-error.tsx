"use client";

import { useEffect } from "react";

/** Last-resort boundary when the root layout itself fails. Must render <html>. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[GlobalError]", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          padding: 16,
          fontFamily: "system-ui, sans-serif",
          background: "#f4f2ee",
          color: "#1c1b18",
          textAlign: "center",
        }}
      >
        <div>
          <h1 style={{ fontSize: 20, margin: "0 0 8px" }}>Team Planner couldn&apos;t start</h1>
          <p style={{ margin: "0 0 20px", color: "#6b675f" }}>Please try again. If it keeps happening, reload the page.</p>
          <button
            type="button"
            onClick={reset}
            style={{ height: 40, padding: "0 18px", borderRadius: 8, border: 0, background: "#3446d4", color: "#fff", fontWeight: 600, cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
