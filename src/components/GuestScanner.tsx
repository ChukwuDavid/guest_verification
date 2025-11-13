"use client";

import { useEffect, useRef, useState, useCallback } from "react";
// This component is imported from the NPM package
import { Html5QrcodeScanner } from "html5-qrcode";
import { Loader2, CheckCircle2, XCircle, User } from "lucide-react";

// Define the props our component will accept
interface GuestScannerProps {
  onScanComplete: () => void;
  onScanAgain: () => void;
}

// This is the div ID that the scanner will attach to
const QR_READER_ID = "reader";

export default function GuestScanner({
  onScanComplete,
  onScanAgain,
}: GuestScannerProps) {
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [guestName, setGuestName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Use a ref to hold the scanner instance
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  // This is the function that runs when a code is successfully scanned
  const onScanSuccess = useCallback(
    async (decodedText: string) => {
      // Stop the scanner
      if (scannerRef.current) {
        scannerRef.current
          .clear()
          .catch((err) => console.error("Error clearing scanner:", err));
        scannerRef.current = null;
      }

      setIsLoading(true);
      setError(null);
      setScanResult(null);

      try {
        // Send the scanned code to our API route
        const response = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: decodedText }),
        });

        const data = await response.json();

        if (data.success) {
          setScanResult("valid"); // Set a simple "valid" status
          setGuestName(data.guestName); // Store the guest name from the API
        } else {
          setScanResult("invalid");
          setError(data.message); // "Access Denied"
        }
        onScanComplete(); // Tell the parent page we are done
      } catch (err) {
        console.error(err);
        setScanResult("invalid");
        setError("Failed to verify code. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [onScanComplete]
  );

  // This function just handles scanner errors (e.g., failed to parse)
  const onScanFailure = useCallback(() => {
    // We can ignore most "errors" as it just means "no QR code found"
  }, []);

  // This effect hook sets up the scanner when the component mounts
  useEffect(() => {
    // Only initialize the scanner once
    if (scannerRef.current || scanResult) {
      return;
    }

    // Create a new scanner instance
    const html5QrcodeScanner = new Html5QrcodeScanner(
      QR_READER_ID,
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        disableFlip: true, // Don't show the "flip camera" button
      },
      false // verbose
    );

    html5QrcodeScanner.render(onScanSuccess, onScanFailure);
    scannerRef.current = html5QrcodeScanner;

    // Cleanup function to stop the camera when the component is unmounted
    return () => {
      if (scannerRef.current) {
        scannerRef.current
          .clear()
          .catch((err) =>
            console.error("Error clearing scanner on unmount:", err)
          );
        scannerRef.current = null;
      }
    };
  }, [scanResult, onScanSuccess, onScanFailure]); // Re-run effect if scanResult or callbacks change

  // --- Render Functions for different states ---

  // 1. Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] text-gray-500">
        <Loader2 className="w-16 h-16 animate-spin text-brand-olive" />
        <p className="mt-4 text-lg font-semibold">Verifying...</p>
      </div>
    );
  }

  // 2. Success Message (Green / Olive)
  if (scanResult === "valid" && guestName) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] text-center">
        <CheckCircle2 size={80} className="text-brand-olive" />
        <h3 className="text-3xl font-serif font-bold text-brand-olive mt-4">
          Welcome!
        </h3>
        <div className="flex items-center gap-2 mt-3 bg-green-50 p-3 px-4 rounded-lg border border-green-200">
          <User size={20} className="text-brand-olive" />
          <p className="text-xl font-semibold text-gray-800">{guestName}</p>
        </div>
        <button
          onClick={onScanAgain} // Use the prop to reset the parent
          className="mt-8 w-full max-w-xs bg-brand-olive text-white font-sans py-3 px-8 rounded-full shadow-lg font-semibold text-lg transition-transform hover:scale-105 active:scale-95"
        >
          Scan Next Guest
        </button>
      </div>
    );
  }

  // 3. Error Message (Red / Coral)
  if (scanResult === "invalid") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] text-center">
        <XCircle size={80} className="text-brand-coral" />
        <h3 className="text-3xl font-serif font-bold text-brand-coral mt-4">
          Access Denied
        </h3>
        <p className="text-lg text-gray-700 mt-2">
          {error || "Invalid guest code."}
        </p>
        <button
          onClick={onScanAgain} // Use the prop to reset the parent
          className="mt-8 w-full max-w-xs bg-brand-coral text-white font-sans py-3 px-8 rounded-full shadow-lg font-semibold text-lg transition-transform hover:scale-105 active:scale-95"
        >
          Try Again
        </button>
      </div>
    );
  }

  // 4. Default state: The scanner itself
  return (
    <div className="w-full">
      {/* The div where the camera feed will be rendered */}
      <div id={QR_READER_ID} className="w-full"></div>
    </div>
  );
}
