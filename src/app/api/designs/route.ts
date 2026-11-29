import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionTokenFromRequest, extractClientIp } from "@/lib/auth";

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

    const token = getSessionTokenFromRequest(req);
    const user = token ? await db.getUserBySessionToken(token) : null;
    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent");

    const saved = await db.saveCatalogDesign({
      category: body.category,
      name: body.name || `${body.category} Design`,
      imageUrl: body.imageUrl,
      weightEstimate: body.weightEstimate || "",
      notes: body.notes || "",
    });

    await db.createAuditLog({
      userId: user?.id || null,
      userName: user?.name || "Counter User",
      userEmail: user?.email || null,
      userRole: user?.role || "staff",
      action: "DESIGN_UPLOADED",
      entityType: "design",
      entityId: saved.id,
      details: `Added new jewellery catalog design: '${saved.name}' in category '${saved.category}' (Est: ${saved.weightEstimate || 'N/A'})`,
      ipAddress: ip,
      userAgent,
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

    const token = getSessionTokenFromRequest(req);
    const user = token ? await db.getUserBySessionToken(token) : null;
    const ip = extractClientIp(req);
    const userAgent = req.headers.get("user-agent");

    // Fetch design before deleting
    const allDesigns = await db.getCatalogDesigns();
    const target = allDesigns.find((d) => d.id === id);

    const deleted = await db.deleteCatalogDesign(id);

    if (deleted && target) {
      await db.createAuditLog({
        userId: user?.id || null,
        userName: user?.name || "Counter User",
        userEmail: user?.email || null,
        userRole: user?.role || "admin",
        action: "DESIGN_DELETED",
        entityType: "design",
        entityId: id,
        details: `⚠️ DELETED catalog design: '${target.name}' from category '${target.category}'`,
        ipAddress: ip,
        userAgent,
      });
    }

    return NextResponse.json({ success: deleted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
