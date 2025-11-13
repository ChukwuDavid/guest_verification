"use client";

import { useState } from "react";
import GuestScanner from "@/components/GuestScanner";

export default function Page() {
  const [key, setKey] = useState(0);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl">
        {/* Render the scanner. We pass simple handlers to satisfy the component contract. */}
        <GuestScanner
          onScanComplete={() => {
            /* parent can react here; for now we keep it simple */
          }}
          onScanAgain={() => {
            // Force a re-render or restart if needed
            setKey((k) => k + 1);
          }}
          key={key}
        />
      </div>
    </main>
  );
}
