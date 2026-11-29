import crypto from "crypto";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  salt: string;
  role: "admin" | "staff" | "customer";
  status: "ACTIVE" | "SUSPENDED";
  currentSessionToken?: string | null;
  lastLoginAt?: string | null;
  lastLoginIp?: string | null;
  lastLoginDevice?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type SafeUser = Omit<UserRecord, "passwordHash" | "salt">;

export interface AuditLogRecord {
  id: string;
  timestamp: string;
  userId?: string | null;
  userName: string;
  userEmail?: string | null;
  userRole?: string | null;
  action:
    | "LOGIN_SUCCESS"
    | "LOGIN_FAILED"
    | "LOGOUT"
    | "SESSION_TERMINATED"
    | "SIGNUP"
    | "PASSWORD_RESET_REQUESTED"
    | "PASSWORD_RESET_COMPLETED"
    | "USER_UPDATED"
    | "USER_STATUS_CHANGED"
    | "ORDER_CREATED"
    | "ORDER_UPDATED"
    | "ORDER_DELIVERED"
    | "ORDER_DELETED"
    | "PAYMENT_RECORDED"
    | "DESIGN_UPLOADED"
    | "DESIGN_DELETED";
  entityType: "auth" | "user" | "order" | "payment" | "design" | "system";
  entityId?: string | null;
  details: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface PasswordResetRecord {
  id: string;
  userId: string;
  resetCode: string;
  expiresAt: number; // millisecond timestamp
  used: boolean;
  createdAt: string;
}

/**
 * Hashes password using pbkdf2 with salt
 */
export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const generatedSalt = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, generatedSalt, 10000, 64, "sha512")
    .toString("hex");
  return { hash, salt: generatedSalt };
}

/**
 * Verifies a plain password against stored hash & salt
 */
export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const result = hashPassword(password, salt);
  return crypto.timingSafeEqual(Buffer.from(result.hash, "hex"), Buffer.from(hash, "hex"));
}

/**
 * Generates a 64-character cryptographically secure session token
 */
export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Generates a 6-digit numeric reset code
 */
export function generateResetCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Strips password hash and salt from user object for client response
 */
export function sanitizeUser(user: UserRecord): SafeUser {
  const { passwordHash, salt, ...safe } = user;
  return safe;
}

/**
 * Extracts client IP from Request headers
 */
export function extractClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export function getSessionTokenFromRequest(req: Request): string {
  const authHeader = req.headers.get("authorization");
  const headerToken = req.headers.get("x-session-token");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7).trim();
  }
  if (headerToken) {
    return headerToken.trim();
  }
  return "";
}

export function extractDeviceInfo(req: Request): string {
  const ua = req.headers.get("user-agent") || "";
  if (/mobile/i.test(ua)) return "Mobile Device";
  if (/tablet/i.test(ua)) return "Tablet";
  if (/windows/i.test(ua)) return "Windows PC";
  if (/macintosh|mac os x/i.test(ua)) return "Mac Desktop";
  if (/linux/i.test(ua)) return "Linux PC";
  return "Desktop / Web Browser";
}

/**
 * Formats a clean Indian Standard Time date string
 */
export function getFormattedTimestamp(): string {
  const now = new Date();
  return (
    now.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }) +
    ", " +
    now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    })
  );
}
