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
    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent");

    const delivered = await db.deliverOrder(id);

    if (!delivered) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    await db.createAuditLog({
      userId: user?.id || null,
      userName: user?.name || "Counter User",
      userEmail: user?.email || null,
      userRole: user?.role || "staff",
      action: "ORDER_DELIVERED",
      entityType: "order",
      entityId: id,
      details: `Delivered Order #${delivered.orderNo} to customer '${delivered.customerName}' (${delivered.phone}). Delivery Date: ${delivered.deliveredDate}`,
      ipAddress: ip,
      userAgent,
    });

    return NextResponse.json({ success: true, order: delivered });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
