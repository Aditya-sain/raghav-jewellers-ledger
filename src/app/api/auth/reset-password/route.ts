import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, extractClientIp } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, resetCode, newPassword } = body;

    if (!userId || !resetCode || !newPassword) {
      return NextResponse.json(
        { success: false, error: "UserId, Reset OTP aur New Password sabhi zaroori hain." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: "Password kam se kam 6 characters ka hona chahiye." },
        { status: 400 }
      );
    }

    const resetRecord = await db.verifyPasswordReset(userId, resetCode.trim());

    if (!resetRecord) {
      return NextResponse.json(
        {
          success: false,
          error: "Reset Code galat hai ya 15 minute ka time expire ho chuka hai.",
        },
        { status: 400 }
      );
    }

    const user = await db.getUserById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User account nahi mila." },
        { status: 404 }
      );
    }

    const { hash, salt } = hashPassword(newPassword);
    await db.updateUserPassword(userId, hash, salt);
    await db.markPasswordResetUsed(resetRecord.id);

    await db.createAuditLog({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
      action: "PASSWORD_RESET_COMPLETED",
      entityType: "auth",
      details: `Password reset successfully completed for ${user.name} (${user.email}). All previous sessions logged out.`,
      ipAddress: extractClientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json({
      success: true,
      message: "Password kamyabi se badal diya gaya hai! Ab naye password se login karein.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Password reset fail ho gaya." },
      { status: 500 }
    );
  }
}
