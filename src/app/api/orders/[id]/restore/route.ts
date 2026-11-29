import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionTokenFromRequest, extractClientIp } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = getSessionTokenFromRequest(req);
    const user = token ? await db.getUserBySessionToken(token) : null;

    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Only administrators can restore deleted orders." },
        { status: 403 }
      );
    }

    const targetOrder = await db.getOrderById(id);
    const restored = await db.restoreOrder(id);

    if (restored && targetOrder) {
      await db.createAuditLog({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userRole: user.role,
        action: "ORDER_RESTORED" as any,
        entityType: "order",
        entityId: id,
        details: `✅ RESTORED Order #${targetOrder.orderNo} for '${targetOrder.customerName}' back to active system from Trash.`,
        ipAddress: extractClientIp(req),
        userAgent: req.headers.get("user-agent"),
      });
    }

    return NextResponse.json({ success: restored, message: "Order restored successfully!" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
