import { NextResponse } from "next/server";
import { db } from "@/lib/db";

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

    const saved = await db.saveOrder(body);
    return NextResponse.json({ success: true, order: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

