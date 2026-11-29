import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sanitizeUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    const headerToken = req.headers.get("x-session-token");

    let token = "";
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7).trim();
    } else if (headerToken) {
      token = headerToken.trim();
    }

    if (!token) {
      return NextResponse.json(
        { success: false, code: "UNAUTHENTICATED", error: "Please log in." },
        { status: 401 }
      );
    }

    const user = await db.getUserBySessionToken(token);

    if (!user) {
      // Token doesn't match current_session_token for any active user!
      // This means the user either logged out OR logged in on another device/browser!
      return NextResponse.json(
        {
          success: false,
          code: "SESSION_SUPERSEDED",
          error:
            "Aapka account kisi dusre system ya browser me login ho chuka hai. Yahan se automatic logout kar diya gaya hai.",
        },
        { status: 401 }
      );
    }

    if (user.status === "SUSPENDED") {
      return NextResponse.json(
        {
          success: false,
          code: "ACCOUNT_SUSPENDED",
          error: "Aapka account admin dwara suspend kiya gaya hai.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Auth check failed" },
      { status: 500 }
    );
  }
}
