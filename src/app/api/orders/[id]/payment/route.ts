import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionTokenFromRequest, extractClientIp } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const token = getSessionTokenFromRequest(req);
    const user = token ? await db.getUserBySessionToken(token) : null;
    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent");

    const updated = await db.addPayment(id, {
      amount: body.amount,
      paymentType: body.paymentType || "Cash",
      notes: body.notes || "",
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    await db.createAuditLog({
      userId: user?.id || null,
      userName: user?.name || "Counter User",
      userEmail: user?.email || null,
      userRole: user?.role || "staff",
      action: "PAYMENT_RECORDED",
      entityType: "payment",
      entityId: id,
      details: `Received installment payment of ₹${Number(body.amount).toLocaleString("en-IN")} (${body.paymentType || "Cash"}) for Order #${updated.orderNo} (${updated.customerName}). New Remaining Balance: ₹${updated.balanceAmount.toLocaleString("en-IN")}. Notes: "${body.notes || 'None'}"`,
      ipAddress: ip,
      userAgent,
    });

    return NextResponse.json({ success: true, order: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to record payment" },
      { status: 400 }
    );
  }
}
