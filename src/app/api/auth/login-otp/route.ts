import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  generateSessionToken,
  sanitizeUser,
  extractClientIp,
} from "@/lib/auth";

const otpVerifyAttemptMap = new Map<string, { count: number; lockedUntil: number }>();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { identifier, otp } = body;

    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent") || "Unknown Device";

    if (!identifier || !otp) {
      return NextResponse.json(
        { success: false, error: "Phone/Email aur 6-digit OTP dono zaroori hain." },
        { status: 400 }
      );
    }

    const cleanId = String(identifier).trim();
    const cleanOtp = String(otp).trim();
    const rateKey = `${ip}_${cleanId.toLowerCase()}`;
    const now = Date.now();
    const attempts = otpVerifyAttemptMap.get(rateKey);

    if (attempts && attempts.lockedUntil > now) {
      const waitMins = Math.ceil((attempts.lockedUntil - now) / 60000);
      return NextResponse.json(
        {
          success: false,
          error: `Bahut baar galat OTP enter kiya gaya hai. ${waitMins} minute baad dobara koshish karein.`,
        },
        { status: 429 }
      );
    }

    const user = await db.getUserByEmailOrPhone(cleanId);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Is Phone ya Email se koi account nahi mila." },
        { status: 401 }
      );
    }

    if (user.status === "SUSPENDED") {
      return NextResponse.json(
        { success: false, error: "Aapka account suspend hai. Admin se contact karein." },
        { status: 403 }
      );
    }

    const resetRecord = await db.verifyPasswordReset(user.id, cleanOtp);
    if (!resetRecord) {
      const current = otpVerifyAttemptMap.get(rateKey) || { count: 0, lockedUntil: 0 };
      current.count += 1;
      if (current.count >= 5) {
        current.lockedUntil = now + 15 * 60 * 1000;
      }
      otpVerifyAttemptMap.set(rateKey, current);

      await db.createAuditLog({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userRole: user.role,
        action: "LOGIN_FAILED",
        entityType: "auth",
        details: `OTP Login fail: Invalid or expired OTP for ${user.name} (${user.email}) - Attempt ${current.count}/5`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json(
        {
          success: false,
          error:
            current.count >= 5
              ? "5 baar galat OTP enter kiya gaya! Account 15 minute ke liye block hai."
              : `Galat ya expired OTP! (${5 - current.count} koshish baaki hai).`,
        },
        { status: current.count >= 5 ? 429 : 401 }
      );
    }

    // Valid OTP: mark used and clear attempt limiter
    await db.markPasswordResetUsed(resetRecord.id);
    otpVerifyAttemptMap.delete(rateKey);

    const newSessionToken = generateSessionToken();
    await db.updateUserSession(user.id, newSessionToken, ip, userAgent);

    await db.createAuditLog({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
      action: "LOGIN_SUCCESS",
      entityType: "auth",
      details: `User logged in via OTP (Single-session active: ${newSessionToken.slice(0, 8)}...)`,
      ipAddress: ip,
      userAgent,
    });

    const updatedUser = await db.getUserById(user.id);
    const safeUser = updatedUser ? sanitizeUser(updatedUser) : sanitizeUser(user);

    return NextResponse.json({
      success: true,
      user: safeUser,
      sessionToken: newSessionToken,
      message: "OTP verification successful!",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "OTP login me samasya aayi." },
      { status: 500 }
    );
  }
}
