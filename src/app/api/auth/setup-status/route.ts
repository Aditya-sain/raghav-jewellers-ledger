import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    await connection();
    const users = await db.getAllUsers();
    const adminExists = users.some((u) => u.role === "admin");
    const shopExists = users.some((u) => u.role === "staff");

    return NextResponse.json(
      {
        success: true,
        adminExists,
        shopExists,
        registrationOpen: !adminExists || !shopExists,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to check setup status" },
      { status: 500 }
    );
  }
}
