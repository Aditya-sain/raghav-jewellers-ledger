import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateResetCode, extractClientIp } from "@/lib/auth";
import { sendSmsOtp } from "@/lib/sms";

const otpSendLimitMap = new Map<string, { count: number; resetAt: number }>();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { identifier, loginBy } = body;
    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent") || "Unknown Device";

    if (!identifier || !String(identifier).trim()) {
      return NextResponse.json(
        {
          success: false,
          error:
            loginBy === "email"
              ? "Kripya apna registered Email ID enter karein."
              : "Kripya apna registered Phone Number enter karein.",
        },
        { status: 400 }
      );
    }

    const cleanId = String(identifier).trim();
    const rateKey = `${ip}_${cleanId.toLowerCase()}`;
    const now = Date.now();
    const entry = otpSendLimitMap.get(rateKey);

    if (entry && entry.resetAt > now && entry.count >= 5) {
      const waitMins = Math.ceil((entry.resetAt - now) / 60000);
      return NextResponse.json(
        {
          success: false,
          error: `Bahut zyada OTP requests bheji gayi hain. Kripya ${waitMins} minute baad try karein.`,
        },
        { status: 429 }
      );
    }

    const user = await db.getUserByEmailOrPhone(cleanId);
    if (!user) {
      await db.createAuditLog({
        userName: cleanId,
        action: "LOGIN_FAILED",
        entityType: "auth",
        details: `OTP Login request failed: Account not found for '${cleanId}'`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json(
        {
          success: false,
          error:
            loginBy === "email"
              ? "Is Email ID se koi registered account nahi mila."
              : "Is Phone Number se koi registered account nahi mila.",
        },
        { status: 404 }
      );
    }

    if (user.status === "SUSPENDED") {
      return NextResponse.json(
        {
          success: false,
          error: "Aapka account suspend hai. Admin se contact karein.",
        },
        { status: 403 }
      );
    }

    // Track OTP send count
    if (!entry || entry.resetAt <= now) {
      otpSendLimitMap.set(rateKey, { count: 1, resetAt: now + 15 * 60 * 1000 });
    } else {
      entry.count += 1;
      otpSendLimitMap.set(rateKey, entry);
    }

    const otpCode = generateResetCode();
    const expiresAt = now + 10 * 60 * 1000; // 10 minutes
    await db.createPasswordReset(user.id, otpCode, expiresAt);

    const smsRes = await sendSmsOtp(user.phone, otpCode, "Login");

    await db.createAuditLog({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
      action: "LOGIN_OTP_SENT" as any,
      entityType: "auth",
      details: `Login OTP generated for ${user.name} (${smsRes.maskedPhone}) via ${smsRes.provider}`,
      ipAddress: ip,
      userAgent,
    });

    const isLocalDev =
      process.env.NODE_ENV !== "production" ||
      process.env.ALLOW_DEV_OTP_PREVIEW === "true";

    return NextResponse.json({
      success: true,
      smsDelivered: smsRes.delivered,
      provider: smsRes.provider,
      maskedPhone: smsRes.maskedPhone,
      // Only expose preview OTP in local dev mode when no real SMS key is configured
      devOtp: !smsRes.delivered && isLocalDev ? otpCode : undefined,
      message: smsRes.delivered
        ? `Aapke registered phone number (${smsRes.maskedPhone}) par 6-digit OTP SMS bhej diya gaya hai.`
        : `6-digit OTP generate ho gaya hai (${smsRes.maskedPhone}). Note: Live SMS Gateway abhi set nahi hai, Developer Server Console me OTP dekh sakte hain ya Password se login karein.`,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "OTP bhejne me samasya aayi." },
      { status: 500 }
    );
  }
}
