import { NextResponse } from "next/server";

// --- THIS IS YOUR GUEST DATABASE ---
// In a real app, you'd pull this from a database, but a simple list is perfect.
// These are the "secret" codes from your barcodes.
const VALID_CODES = new Map([
  ["XTBBN325L", "Single Guest"],
  ["987654321", "Family of Four"],
  ["ABC111222", "Plus One Guest"],
  ["XYZ999888", "VIP Guest"],
  ["LMN555666", "Bride's Family"],
  ["QRS333444", "Groom's Family"],
  ["TUV777888", "Bride's Friends"],
  ["DEF444555", "Groom's Friends"],
]);

export async function POST(request: Request) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json(
        { success: false, message: "No code provided." },
        { status: 400 }
      );
    }

    if (VALID_CODES.has(code)) {
      const guestName = VALID_CODES.get(code);
      // Return guestName as data so the frontend can use it
      return NextResponse.json(
        {
          success: true,
          guestName: guestName,
          message: `Welcome, ${guestName}!`,
        },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { success: false, message: "Access Denied: Invalid Code" },
        { status: 404 }
      );
    }
  } catch {
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
