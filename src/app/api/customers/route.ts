import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get("phone");
    const name = searchParams.get("name");
    const query = searchParams.get("query") || phone || name;

    if (query) {
      const history = await db.getCustomerHistory(query);
      return NextResponse.json({ success: true, history });
    }

    const customers = await db.getCustomersList();
    return NextResponse.json({ success: true, customers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

