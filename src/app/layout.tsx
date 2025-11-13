import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Guest Verification | Clara & James",
  description: "Welcome! Please scan your invitation QR code.",
  // Ensure the app is mobile-first and not scalable (for a kiosk-like feel)
  viewport:
    "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} bg-linear-to-br from-amber-50 to-rose-100 antialiased`}
      >
        {children}

        {/* Load GSAP from the CDN. Keep strategy beforeInteractive if animations are used early */}
        <Script
          src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"
          strategy="beforeInteractive"
        />
      </body>
    </html>
  );
}
