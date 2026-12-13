import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  hashPassword,
  generateSessionToken,
  sanitizeUser,
  extractClientIp,
  getSessionTokenFromRequest,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    // Public self-registration is disabled for private business security.
    const adminToken = getSessionTokenFromRequest(req);
    const adminUser = adminToken ? await db.getUserBySessionToken(adminToken) : null;
    if (!adminUser || adminUser.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          error: "Public signup band hai. Naya account sirf Admin dwara banaya ja sakta hai.",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { name, email, phone, password, role } = body;

    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent") || "Unknown Device";

    if (!name || !email || !phone || !password) {
      return NextResponse.json(
        { success: false, error: "Name, Email, Phone aur Password sabhi zaroori hain." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    // Check if email or phone already registered
    const existingByEmail = await db.getUserByEmailOrPhone(cleanEmail);
    if (existingByEmail) {
      return NextResponse.json(
        { success: false, error: "Yeh Email ID pehle se registered hai. Login karein." },
        { status: 400 }
      );
    }

    const existingByPhone = await db.getUserByEmailOrPhone(cleanPhone);
    if (existingByPhone) {
      return NextResponse.json(
        { success: false, error: "Yeh Phone Number pehle se registered hai. Login karein." },
        { status: 400 }
      );
    }

    const { hash, salt } = hashPassword(password);
    const sessionToken = generateSessionToken();

    // If it's the first non-admin user or specified role
    const assignedRole = role === "staff" ? "staff" : "customer";

    const newUser = await db.createUser({
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      passwordHash: hash,
      salt: salt,
      role: assignedRole,
      status: "ACTIVE",
      currentSessionToken: sessionToken,
      lastLoginAt: new Date().toLocaleDateString("en-IN"),
      lastLoginIp: ip,
      lastLoginDevice: userAgent,
    });

    await db.createAuditLog({
      userId: newUser.id,
      userName: newUser.name,
      userEmail: newUser.email,
      userRole: newUser.role,
      action: "SIGNUP",
      entityType: "auth",
      details: `New account created: ${newUser.name} (${newUser.email}, ${newUser.phone})`,
      ipAddress: ip,
      userAgent,
    });

    return NextResponse.json({
      success: true,
      user: sanitizeUser(newUser),
      sessionToken,
      message: "Sign up successful!",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Sign up fail ho gaya." },
      { status: 500 }
    );
  }
}
