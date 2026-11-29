import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateResetCode, extractClientIp } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { identifier } = body;

    if (!identifier || !identifier.trim()) {
      return NextResponse.json(
        { success: false, error: "Kripya apna Phone Number ya Email ID enter karein." },
        { status: 400 }
      );
    }

    const user = await db.getUserByEmailOrPhone(identifier.trim());

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Is Phone Number ya Email ID se koi account nahi mila. Kripya check karein.",
        },
        { status: 404 }
      );
    }

    const resetCode = generateResetCode();
    // Valid for 15 minutes
    const expiresAt = Date.now() + 15 * 60 * 1000;

    await db.createPasswordReset(user.id, resetCode, expiresAt);

    await db.createAuditLog({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
      action: "PASSWORD_RESET_REQUESTED",
      entityType: "auth",
      details: `Password reset OTP generated for ${user.name} (${user.email})`,
      ipAddress: extractClientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json({
      success: true,
      message: "Password reset OTP safaltapoorvak generate ho gaya hai.",
      resetCode, // Displayed in the UI helper card for ease of testing
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userPhone: user.phone,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Password reset initiate fail ho gaya." },
      { status: 500 }
    );
  }
}
