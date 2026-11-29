import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionTokenFromRequest } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    const user = token ? await db.getUserBySessionToken(token) : null;

    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Only administrators can access Trash / Recycle Bin." },
        { status: 403 }
      );
    }

    const trashOrders = await db.getTrashOrders();
    return NextResponse.json({ success: true, trash: trashOrders });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
