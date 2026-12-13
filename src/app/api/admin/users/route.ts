import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  getSessionTokenFromRequest,
  sanitizeUser,
  extractClientIp,
  hashPassword,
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
    const { userId, action, status, name, email, phone, password } = body;

    const targetUser = await db.getUserById(userId);
    if (!targetUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent");

    if (action === "UPDATE_CREDENTIALS") {
      const cleanEmail = email ? String(email).trim().toLowerCase() : undefined;
      const cleanPhone = phone ? String(phone).trim() : undefined;

      if (cleanEmail) {
        const existingEmailUser = await db.getUserByEmailOrPhone(cleanEmail);
        if (existingEmailUser && existingEmailUser.id !== userId) {
          return NextResponse.json(
            { success: false, error: "Yeh Email ID dusre account ke saath registered hai." },
            { status: 400 }
          );
        }
      }

      if (cleanPhone) {
        const existingPhoneUser = await db.getUserByEmailOrPhone(cleanPhone);
        if (existingPhoneUser && existingPhoneUser.id !== userId) {
          return NextResponse.json(
            { success: false, error: "Yeh Phone Number dusre account ke saath registered hai." },
            { status: 400 }
          );
        }
      }

      let passwordHash: string | undefined;
      let salt: string | undefined;
      if (password && String(password).trim().length > 0) {
        if (String(password).trim().length < 6) {
          return NextResponse.json(
            { success: false, error: "Password kam se kam 6 characters ka hona chahiye." },
            { status: 400 }
          );
        }
        const hashed = hashPassword(String(password).trim());
        passwordHash = hashed.hash;
        salt = hashed.salt;
      }

      const updated = await db.updateUserCredentials(userId, {
        name: name ? String(name).trim() : undefined,
        email: cleanEmail,
        phone: cleanPhone,
        passwordHash,
        salt,
      });

      await db.createAuditLog({
        userId: admin.id,
        userName: admin.name,
        userEmail: admin.email,
        userRole: admin.role,
        action: "USER_UPDATED",
        entityType: "user",
        entityId: userId,
        details: `Admin updated credentials for '${targetUser.name}' (${cleanEmail || targetUser.email} / ${cleanPhone || targetUser.phone})${passwordHash ? " [Password updated]" : ""}`,
        ipAddress: ip,
        userAgent,
      });

      return NextResponse.json({
        success: true,
        user: updated ? sanitizeUser(updated) : null,
        message: `✅ '${updated?.name || targetUser.name}' ki details update ho gayi hain!`,
      });
    }

    // Prevent Admin from accidentally locking out their own active session
    if (targetUser.id === admin.id) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Suraksha ke liye aap apne khud ke active Admin account ko suspend ya force-logout nahi kar sakte.",
        },
        { status: 400 }
      );
    }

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
