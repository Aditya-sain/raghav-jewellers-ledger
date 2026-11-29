import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  verifyPassword,
  generateSessionToken,
  sanitizeUser,
  extractClientIp,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { identifier, password } = body;

    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent") || "Unknown Device";

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: "Phone/Email aur Password dono zaroori hain." },
        { status: 400 }
      );
    }

    const user = await db.getUserByEmailOrPhone(identifier);

    if (!user) {
      await db.createAuditLog({
        userName: identifier,
        action: "LOGIN_FAILED",
        entityType: "auth",
        details: `Login fail: Account not found for '${identifier}'`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json(
        { success: false, error: "Is Phone ya Email se koi account nahi mila." },
        { status: 401 }
      );
    }

    if (user.status === "SUSPENDED") {
      await db.createAuditLog({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userRole: user.role,
        action: "LOGIN_FAILED",
        entityType: "auth",
        details: `Login block: Account is suspended (${user.email})`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json(
        { success: false, error: "Aapka account deactivate/suspend hai. Admin se contact karein." },
        { status: 403 }
      );
    }

    const isValid = verifyPassword(password, user.passwordHash, user.salt);

    if (!isValid) {
      await db.createAuditLog({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userRole: user.role,
        action: "LOGIN_FAILED",
        entityType: "auth",
        details: `Login fail: Incorrect password for user ${user.name} (${user.email})`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json(
        { success: false, error: "Galat password! Dobara koshish karein ya reset karein." },
        { status: 401 }
      );
    }

    // Single-Session Enforcement:
    // Generate fresh session token. If the user was logged in elsewhere, that old token will now be invalid.
    const newSessionToken = generateSessionToken();
    await db.updateUserSession(user.id, newSessionToken, ip, userAgent);

    await db.createAuditLog({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
      action: "LOGIN_SUCCESS",
      entityType: "auth",
      details: `User logged in successfully (Single-session active: ${newSessionToken.slice(0, 8)}...)`,
      ipAddress: ip,
      userAgent,
    });

    const updatedUser = await db.getUserById(user.id);
    const safeUser = updatedUser ? sanitizeUser(updatedUser) : sanitizeUser(user);

    return NextResponse.json({
      success: true,
      user: safeUser,
      sessionToken: newSessionToken,
      message: "Login successful!",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Login me samasya aayi." },
      { status: 500 }
    );
  }
}
