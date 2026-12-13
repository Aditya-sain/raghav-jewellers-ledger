import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  hashPassword,
  sanitizeUser,
  extractClientIp,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { accountType, name, email, phone, password } = body;

    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent") || "Unknown Device";

    if (accountType !== "admin" && accountType !== "shop") {
      return NextResponse.json(
        { success: false, error: "Kripya account type select karein (Admin ya Raghav Jewellers)." },
        { status: 400 }
      );
    }

    if (!name || !email || !phone || !password) {
      return NextResponse.json(
        { success: false, error: "Name, Phone Number, Email ID aur Password sabhi zaroori hain." },
        { status: 400 }
      );
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPhone = String(phone).trim();
    const phoneDigits = cleanPhone.replace(/[^0-9]/g, "");

    if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      return NextResponse.json(
        { success: false, error: "Kripya valid Email ID enter karein." },
        { status: 400 }
      );
    }

    if (phoneDigits.length < 10) {
      return NextResponse.json(
        { success: false, error: "Kripya valid 10-digit Mobile Number enter karein." },
        { status: 400 }
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { success: false, error: "Password kam se kam 6 characters ka hona chahiye." },
        { status: 400 }
      );
    }

    // Strict 1-Admin + 1-Raghav-Shop slot enforcement
    const existingUsers = await db.getAllUsers();
    const targetRole: "admin" | "staff" = accountType === "admin" ? "admin" : "staff";

    if (targetRole === "admin" && existingUsers.some((u) => u.role === "admin")) {
      return NextResponse.json(
        {
          success: false,
          error: "Admin account pehle se register ho chuka hai! System me sirf 1 Admin allowed hai.",
        },
        { status: 403 }
      );
    }

    if (targetRole === "staff" && existingUsers.some((u) => u.role === "staff")) {
      return NextResponse.json(
        {
          success: false,
          error: "Raghav Jewellers account pehle se register ho chuka hai! System me sirf 1 Shop account allowed hai.",
        },
        { status: 403 }
      );
    }

    // Ensure unique Phone & Email across the 2 accounts
    const dupEmail = await db.getUserByEmailOrPhone(cleanEmail);
    if (dupEmail) {
      return NextResponse.json(
        {
          success: false,
          error: "Yeh Email ID pehle se dusre account me registered hai. Alag Email ID use karein.",
        },
        { status: 400 }
      );
    }

    const dupPhone = await db.getUserByEmailOrPhone(cleanPhone);
    if (dupPhone) {
      return NextResponse.json(
        {
          success: false,
          error: "Yeh Phone Number pehle se dusre account me registered hai. Alag Phone Number use karein.",
        },
        { status: 400 }
      );
    }

    const { hash, salt } = hashPassword(String(password));

    const newUser = await db.createUser({
      name: cleanName,
      email: cleanEmail,
      phone: phoneDigits.length === 10 ? phoneDigits : cleanPhone,
      passwordHash: hash,
      salt,
      role: targetRole,
      status: "ACTIVE",
      currentSessionToken: null,
      lastLoginAt: null,
      lastLoginIp: null,
      lastLoginDevice: null,
    });

    await db.createAuditLog({
      userId: newUser.id,
      userName: newUser.name,
      userEmail: newUser.email,
      userRole: newUser.role,
      action: "SIGNUP",
      entityType: "auth",
      details: `Registered ${targetRole === "admin" ? "Admin (Developer)" : "Raghav Jewellers (Shop)"} account: ${newUser.name} (${newUser.phone} / ${newUser.email})`,
      ipAddress: ip,
      userAgent,
    });

    return NextResponse.json({
      success: true,
      user: sanitizeUser(newUser),
      message: `${
        targetRole === "admin" ? "Admin Account" : "Raghav Jewellers Account"
      } safaltapoorvak create ho gaya hai! Ab apni ID aur Password/OTP se login karein.`,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Registration fail ho gaya." },
      { status: 500 }
    );
  }
}
