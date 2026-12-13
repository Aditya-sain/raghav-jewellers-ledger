import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  verifyPassword,
  generateSessionToken,
  sanitizeUser,
  extractClientIp,
} from "@/lib/auth";

// In-memory failed attempt rate limiter: key -> { count: number, lockedUntil: number }
const loginAttemptMap = new Map<string, { count: number; lockedUntil: number }>();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { identifier, password, portal } = body;

    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent") || "Unknown Device";

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: "Phone/Email aur Password dono zaroori hain." },
        { status: 400 }
      );
    }

    const rateKey = `${ip}_${identifier.trim().toLowerCase()}`;
    const attempts = loginAttemptMap.get(rateKey);
    const nowMs = Date.now();

    if (attempts && attempts.lockedUntil > nowMs) {
      const waitMinutes = Math.ceil((attempts.lockedUntil - nowMs) / 60000);
      return NextResponse.json(
        {
          success: false,
          error: `Suraksha ke liye aapka account block hai. Kripya ${waitMinutes} minute baad dobara koshish karein ya 'Reset Key' use karein.`,
        },
        { status: 429 }
      );
    }

    const user = await db.getUserByEmailOrPhone(identifier);

    if (!user) {
      const current = loginAttemptMap.get(rateKey) || { count: 0, lockedUntil: 0 };
      current.count += 1;
      loginAttemptMap.set(rateKey, current);

      await db.createAuditLog({
        userName: identifier,
        action: "LOGIN_FAILED",
        entityType: "auth",
        details: `Login fail: Account not found for '${identifier}' (Attempt ${current.count}/5)`,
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
      const current = loginAttemptMap.get(rateKey) || { count: 0, lockedUntil: 0 };
      current.count += 1;

      if (current.count >= 5) {
        current.lockedUntil = nowMs + 15 * 60 * 1000; // 15 mins
        loginAttemptMap.set(rateKey, current);

        await db.createAuditLog({
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          userRole: user.role,
          action: "LOGIN_FAILED",
          entityType: "auth",
          details: `Security Lock: 5 failed password attempts reached for ${user.email}. Blocked for 15 mins.`,
          ipAddress: ip,
          userAgent,
        });

        return NextResponse.json(
          {
            success: false,
            error: "5 baar galat password enter kiya gaya! Suraksha ke liye login 15 minute ke liye block kar diya gaya hai. Aap 'Reset Key' se password badal sakte hain.",
          },
          { status: 429 }
        );
      }

      loginAttemptMap.set(rateKey, current);

      await db.createAuditLog({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userRole: user.role,
        action: "LOGIN_FAILED",
        entityType: "auth",
        details: `Login fail: Incorrect password for user ${user.name} (${user.email}) - Attempt ${current.count}/5`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json(
        { success: false, error: `Galat password! (${5 - current.count} koshish baaki hai). Dobara koshish karein ya 'Reset Key' karein.` },
        { status: 401 }
      );
    }

    // Success: clear rate limiter
    loginAttemptMap.delete(rateKey);

    // Enforce strict portal separation between Shop Login & Admin Login
    if (portal === "admin" && user.role !== "admin") {
      await db.createAuditLog({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userRole: user.role,
        action: "LOGIN_FAILED",
        entityType: "auth",
        details: `Portal mismatch: Non-admin user '${user.email}' tried signing into Developer Admin Portal.`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json(
        {
          success: false,
          error:
            "Yeh login sirf Developer Admin ke liye hai. Raghav Jewellers account ke liye 'Raghav Jewellers' mode select karein.",
        },
        { status: 403 }
      );
    }

    if (portal === "shop" && user.role === "admin") {
      await db.createAuditLog({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userRole: user.role,
        action: "LOGIN_FAILED",
        entityType: "auth",
        details: `Portal mismatch: Admin account '${user.email}' tried signing into Shop Counter Portal.`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json(
        {
          success: false,
          error:
            "Yeh Admin Master account hai! Kripya upar 'Admin Login' mode select karke sign in karein.",
        },
        { status: 403 }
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
