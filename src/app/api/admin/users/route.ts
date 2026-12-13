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
    const { userId, action, status, role } = body;

    const targetUser = await db.getUserById(userId);
    if (!targetUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    // Prevent Admin from accidentally locking out or downgrading their own active session
    if (targetUser.id === admin.id) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Suraksha ke liye aap apne khud ke active Admin account ko suspend, downgrade ya force-logout nahi kar sakte.",
        },
        { status: 400 }
      );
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

export async function POST(req: Request) {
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
    const { name, email, phone, password, role } = body;

    if (!name || !email || !phone || !password) {
      return NextResponse.json(
        { success: false, error: "Name, Email, Phone aur Password sabhi fields zaroori hain." },
        { status: 400 }
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { success: false, error: "Password kam se kam 6 characters ka hona chahiye." },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPhone = String(phone).trim();

    const existingEmail = await db.getUserByEmailOrPhone(cleanEmail);
    if (existingEmail) {
      return NextResponse.json(
        { success: false, error: "Yeh Email ID pehle se registered hai." },
        { status: 400 }
      );
    }

    const existingPhone = await db.getUserByEmailOrPhone(cleanPhone);
    if (existingPhone) {
      return NextResponse.json(
        { success: false, error: "Yeh Phone Number pehle se registered hai." },
        { status: 400 }
      );
    }

    const { hash, salt } = hashPassword(String(password));
    const assignedRole: "admin" | "staff" | "customer" =
      role === "admin" ? "admin" : role === "customer" ? "customer" : "staff";

    const newUser = await db.createUser({
      name: String(name).trim(),
      email: cleanEmail,
      phone: cleanPhone,
      passwordHash: hash,
      salt,
      role: assignedRole,
      status: "ACTIVE",
      currentSessionToken: null,
      lastLoginAt: null,
      lastLoginIp: null,
      lastLoginDevice: null,
    });

    await db.createAuditLog({
      userId: admin.id,
      userName: admin.name,
      userEmail: admin.email,
      userRole: admin.role,
      action: "USER_CREATED" as any,
      entityType: "user",
      entityId: newUser.id,
      details: `Admin created new '${assignedRole}' account: ${newUser.name} (${newUser.email} / ${newUser.phone})`,
      ipAddress: extractClientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json({
      success: true,
      user: sanitizeUser(newUser),
      message: `Account '${newUser.name}' (${assignedRole.toUpperCase()}) safaltapoorvak ban gaya hai!`,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create user" },
      { status: 500 }
    );
  }
}
