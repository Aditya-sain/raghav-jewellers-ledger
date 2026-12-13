import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionTokenFromRequest } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.getUserBySessionToken(token);
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Access denied. Admin access required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action") || "ALL";
    const limit = Math.min(1000, parseInt(searchParams.get("limit") || "500", 10));

    const logs = await db.getAuditLogs(limit, action);
    return NextResponse.json({ success: true, logs });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load audit logs" },
      { status: 500 }
    );
  }
}
