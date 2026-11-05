import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const designs = await db.getCatalogDesigns();
    return NextResponse.json({ success: true, designs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.imageUrl || !body.category) {
      return NextResponse.json(
        { success: false, error: "Image and category are required." },
        { status: 400 }
      );
    }
    const saved = await db.saveCatalogDesign({
      category: body.category,
      name: body.name || `${body.category} Design`,
      imageUrl: body.imageUrl,
      weightEstimate: body.weightEstimate || "",
      notes: body.notes || "",
    });
    return NextResponse.json({ success: true, design: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Design ID is required" }, { status: 400 });
    }
    const deleted = await db.deleteCatalogDesign(id);
    return NextResponse.json({ success: deleted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

