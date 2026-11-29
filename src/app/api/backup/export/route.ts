import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionTokenFromRequest, extractClientIp, getFormattedTimestamp } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const token = getSessionTokenFromRequest(req);
    const user = token ? await db.getUserBySessionToken(token) : null;

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const [allActiveOrders, trashOrders, designs, customers, logs] = await Promise.all([
      db.getOrders(),
      db.getTrashOrders(),
      db.getCatalogDesigns(),
      db.getCustomersList(),
      db.getAuditLogs(500),
    ]);

    const backupData = {
      system: "Raghav Jewellers Billing & Ledger System",
      version: "2.0.0",
      backupGeneratedAt: getFormattedTimestamp(),
      exportedBy: `${user.name} (${user.email || user.phone})`,
      statistics: {
        activeOrdersCount: allActiveOrders.length,
        trashOrdersCount: trashOrders.length,
        catalogDesignsCount: designs.length,
        customersCount: customers.length,
        auditLogsCount: logs.length,
      },
      orders: {
        active: allActiveOrders,
        trash: trashOrders,
      },
      catalogDesigns: designs,
      customers,
      auditLogs: logs,
    };

    await db.createAuditLog({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
      action: "BACKUP_EXPORTED" as any,
      entityType: "system" as any,
      details: `Full offline backup downloaded (${allActiveOrders.length} active orders, ${trashOrders.length} trash, ${designs.length} designs).`,
      ipAddress: extractClientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    const dateStr = new Date().toISOString().split("T")[0];
    const filename = `Raghav_Jewellers_Backup_${dateStr}.json`;

    return new NextResponse(JSON.stringify(backupData, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
