import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { extractClientIp } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    const headerToken = req.headers.get("x-session-token");

    let token = "";
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7).trim();
    } else if (headerToken) {
      token = headerToken.trim();
    }

    if (token) {
      const user = await db.getUserBySessionToken(token);
      if (user) {
        await db.updateUserSession(user.id, null);
        await db.createAuditLog({
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          userRole: user.role,
          action: "LOGOUT",
          entityType: "auth",
          details: `User manually logged out: ${user.name} (${user.email})`,
          ipAddress: extractClientIp(req),
          userAgent: req.headers.get("user-agent"),
        });
      }
    }

    return NextResponse.json({ success: true, message: "Logged out successfully" });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Logout failed" },
      { status: 500 }
    );
  }
}
