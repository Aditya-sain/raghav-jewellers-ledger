import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionTokenFromRequest, extractClientIp } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await db.getOrderById(id);
    if (!order) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    body.id = id;

    const token = getSessionTokenFromRequest(req);
    const user = token ? await db.getUserBySessionToken(token) : null;
    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent");

    const previousOrder = await db.getOrderById(id);
    const updated = await db.saveOrder(body);

    await db.createAuditLog({
      userId: user?.id || null,
      userName: user?.name || "Counter User",
      userEmail: user?.email || null,
      userRole: user?.role || "staff",
      action: "ORDER_UPDATED",
      entityType: "order",
      entityId: updated.id,
      details: `Updated Order #${updated.orderNo} for '${updated.customerName}'. Total: ₹${updated.totalAfterDiscount.toLocaleString("en-IN")}, Paid: ₹${updated.totalPaid.toLocaleString("en-IN")}, Balance: ₹${updated.balanceAmount.toLocaleString("en-IN")}`,
      ipAddress: ip,
      userAgent,
    });

    return NextResponse.json({ success: true, order: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const token = getSessionTokenFromRequest(req);
    const user = token ? await db.getUserBySessionToken(token) : null;
    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent");

    // Fetch order details before deleting to store in permanent audit logs!
    const targetOrder = await db.getOrderById(id);

    const deleted = await db.deleteOrder(id, user?.name || "Counter User");

    if (deleted && targetOrder) {
      await db.createAuditLog({
        userId: user?.id || null,
        userName: user?.name || "Counter User",
        userEmail: user?.email || null,
        userRole: user?.role || "admin",
        action: "ORDER_DELETED",
        entityType: "order",
        entityId: id,
        details: `⚠️ Moved to Trash / Soft-Deleted Order #${targetOrder.orderNo} for '${targetOrder.customerName}' (${targetOrder.phone}). Final Total was ₹${targetOrder.totalAfterDiscount.toLocaleString("en-IN")}, Status was ${targetOrder.status}. (Can be restored from Admin Trash).`,
        ipAddress: ip,
        userAgent,
      });
    }

    return NextResponse.json({ success: deleted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
