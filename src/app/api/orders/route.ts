import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionTokenFromRequest, extractClientIp } from "@/lib/auth";

export async function GET() {
  try {
    const orders = await db.getOrders();
    return NextResponse.json({ success: true, orders });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const advance = Number(body.advanceAmount) || 0;
    const total = Number(body.totalAfterDiscount) || 0;

    if (advance > total) {
      return NextResponse.json(
        {
          success: false,
          error: `Advance amount (₹${advance.toLocaleString("en-IN")}) cannot exceed the total bill amount (₹${total.toLocaleString("en-IN")}).`,
        },
        { status: 400 }
      );
    }

    const token = getSessionTokenFromRequest(req);
    const user = token ? await db.getUserBySessionToken(token) : null;
    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent");

    const saved = await db.saveOrder(body);

    const productNames = (saved.products || []).map((p) => p.productName).join(", ") || "No items";

    await db.createAuditLog({
      userId: user?.id || null,
      userName: user?.name || saved.customerName || "Counter Staff",
      userEmail: user?.email || null,
      userRole: user?.role || "staff",
      action: "ORDER_CREATED",
      entityType: "order",
      entityId: saved.id,
      details: `Created new booking #${saved.orderNo} for '${saved.customerName}' (${saved.phone}). Items: [${productNames}]. Total: ₹${saved.totalAfterDiscount.toLocaleString("en-IN")}, Advance: ₹${saved.advanceAmount.toLocaleString("en-IN")}, Balance: ₹${saved.balanceAmount.toLocaleString("en-IN")}`,
      ipAddress: ip,
      userAgent,
    });

    return NextResponse.json({ success: true, order: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
