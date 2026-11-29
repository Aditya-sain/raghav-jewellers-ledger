import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  getSessionTokenFromRequest,
  sanitizeUser,
  extractClientIp,
} from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const admin = await db.getUserBySessionToken(token);
    if (!admin || admin.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Access denied. Admin privileges required." },
        { status: 403 }
      );
    }

    const allUsers = await db.getAllUsers();
    const safeUsers = allUsers.map((u) => ({
      ...sanitizeUser(u),
      isActiveSession: Boolean(u.currentSessionToken),
    }));

    return NextResponse.json({ success: true, users: safeUsers });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch users" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const admin = await db.getUserBySessionToken(token);
    if (!admin || admin.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Access denied. Admin privileges required." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { userId, action, status, role } = body;

    const targetUser = await db.getUserById(userId);
    if (!targetUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent");

    if (action === "TOGGLE_STATUS") {
      const newStatus = status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE";
      const updated = await db.updateUserStatus(userId, newStatus);
      if (newStatus === "SUSPENDED") {
        // Clear active session immediately
        await db.updateUserSession(userId, null);
      }

      await db.createAuditLog({
        userId: admin.id,
        userName: admin.name,
        userEmail: admin.email,
        userRole: admin.role,
        action: "USER_STATUS_CHANGED",
        entityType: "user",
        entityId: userId,
        details: `Admin changed user status of '${targetUser.name}' (${targetUser.email}) to ${newStatus}`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json({ success: true, user: updated ? sanitizeUser(updated) : null });
    }

    if (action === "CHANGE_ROLE") {
      const newRole = role === "admin" ? "admin" : role === "staff" ? "staff" : "customer";
      const updated = await db.updateUserRole(userId, newRole);

      await db.createAuditLog({
        userId: admin.id,
        userName: admin.name,
        userEmail: admin.email,
        userRole: admin.role,
        action: "USER_UPDATED",
        entityType: "user",
        entityId: userId,
        details: `Admin changed role of '${targetUser.name}' (${targetUser.email}) to '${newRole}'`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json({ success: true, user: updated ? sanitizeUser(updated) : null });
    }

    if (action === "FORCE_LOGOUT") {
      await db.updateUserSession(userId, null);

      await db.createAuditLog({
        userId: admin.id,
        userName: admin.name,
        userEmail: admin.email,
        userRole: admin.role,
        action: "SESSION_TERMINATED",
        entityType: "auth",
        entityId: userId,
        details: `Admin forcefully terminated active session for user '${targetUser.name}' (${targetUser.email})`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json({
        success: true,
        message: `User '${targetUser.name}' has been forcefully logged out.`,
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update user" },
      { status: 500 }
    );
  }
}
