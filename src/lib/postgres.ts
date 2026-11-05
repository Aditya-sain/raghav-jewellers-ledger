import { Pool, PoolConfig } from "pg";
import fs from "fs";
import path from "path";
import {
  OrderRecord,
  PaymentEntry,
  DesignCatalogItem,
  DesignCategory,
} from "./db";

let pool: Pool | null = null;
let initPromise: Promise<boolean> | null = null;

export function getDatabaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL;
}

export function isPostgresConfigured(): boolean {
  const url = getDatabaseUrl();
  return Boolean(url && url.trim().length > 0);
}

function getPool(): Pool | null {
  const connectionString = getDatabaseUrl();
  if (!connectionString) return null;

  if (!pool) {
    const isCloud =
      connectionString.includes(".render.com") ||
      connectionString.includes("supabase.co") ||
      connectionString.includes("neon.tech") ||
      connectionString.includes("aws") ||
      connectionString.includes("sslmode=require");

    const config: PoolConfig = {
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      ssl: isCloud ? { rejectUnauthorized: false } : undefined,
    };

    pool = new Pool(config);

    pool.on("error", (err) => {
      console.error("Unexpected error on idle PostgreSQL client:", err);
    });
  }

  return pool;
}

/**
 * Initializes the PostgreSQL tables and auto-migrates existing JSON data if tables are empty.
 */
export async function initPostgresSchema(): Promise<boolean> {
  const p = getPool();
  if (!p) return false;

  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const client = await p.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS orders (
            id VARCHAR(255) PRIMARY KEY,
            order_no VARCHAR(100) NOT NULL,
            order_date VARCHAR(100) NOT NULL,
            customer_name VARCHAR(255) NOT NULL,
            phone VARCHAR(50) NOT NULL,
            whatsapp_no VARCHAR(50) DEFAULT '',
            details TEXT DEFAULT '',
            delivery_date VARCHAR(100),
            products JSONB NOT NULL DEFAULT '[]'::jsonb,
            design_attachments JSONB DEFAULT '[]'::jsonb,
            total_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
            discount_percent NUMERIC(8, 2) DEFAULT 0,
            discount_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
            total_after_discount NUMERIC(14, 2) NOT NULL DEFAULT 0,
            advance_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
            total_paid NUMERIC(14, 2) NOT NULL DEFAULT 0,
            balance_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
            payment_type VARCHAR(50) NOT NULL DEFAULT 'Cash',
            payments JSONB NOT NULL DEFAULT '[]'::jsonb,
            status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
            delivered_date VARCHAR(100),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );

          CREATE TABLE IF NOT EXISTS catalog_designs (
            id VARCHAR(255) PRIMARY KEY,
            category VARCHAR(100) NOT NULL,
            name VARCHAR(255) NOT NULL,
            image_url TEXT NOT NULL,
            weight_estimate VARCHAR(100) DEFAULT '',
            notes TEXT DEFAULT '',
            uploaded_at VARCHAR(100) NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );

          CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(phone);
          CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
          CREATE INDEX IF NOT EXISTS idx_catalog_category ON catalog_designs(category);
        `);

        // Check if database is brand new, if so, seed from data/database.json
        const checkRes = await client.query("SELECT COUNT(*) AS cnt FROM orders");
        const count = parseInt(checkRes.rows[0]?.cnt || "0", 10);
        if (count === 0) {
          const dbJsonPath = path.join(process.cwd(), "data", "database.json");
          if (fs.existsSync(dbJsonPath)) {
            try {
              const raw = fs.readFileSync(dbJsonPath, "utf-8");
              const parsed = JSON.parse(raw);
              if (Array.isArray(parsed.orders) && parsed.orders.length > 0) {
                for (const o of parsed.orders) {
                  await client.query(
                    `INSERT INTO orders (
                      id, order_no, order_date, customer_name, phone, whatsapp_no, details,
                      delivery_date, products, design_attachments, total_amount, discount_percent,
                      discount_amount, total_after_discount, advance_amount, total_paid,
                      balance_amount, payment_type, payments, status, delivered_date
                    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
                    ON CONFLICT (id) DO NOTHING`,
                    [
                      o.id,
                      o.orderNo,
                      o.date,
                      o.customerName,
                      o.phone,
                      o.whatsappNo || "",
                      o.details || "",
                      o.deliveryDate || null,
                      JSON.stringify(o.products || []),
                      JSON.stringify(o.designAttachments || []),
                      o.totalAmount || 0,
                      o.discountPercent || 0,
                      o.discountAmount || 0,
                      o.totalAfterDiscount || 0,
                      o.advanceAmount || 0,
                      o.totalPaid || 0,
                      o.balanceAmount || 0,
                      o.paymentType || "Cash",
                      JSON.stringify(o.payments || []),
                      o.status || "PENDING",
                      o.deliveredDate || null,
                    ]
                  );
                }
                console.log(`[PostgreSQL] Auto-migrated ${parsed.orders.length} orders from database.json`);
              }

              if (Array.isArray(parsed.catalogDesigns) && parsed.catalogDesigns.length > 0) {
                for (const d of parsed.catalogDesigns) {
                  await client.query(
                    `INSERT INTO catalog_designs (
                      id, category, name, image_url, weight_estimate, notes, uploaded_at
                    ) VALUES ($1,$2,$3,$4,$5,$6,$7)
                    ON CONFLICT (id) DO NOTHING`,
                    [
                      d.id,
                      d.category,
                      d.name,
                      d.imageUrl,
                      d.weightEstimate || "",
                      d.notes || "",
                      d.uploadedAt,
                    ]
                  );
                }
                console.log(`[PostgreSQL] Auto-migrated ${parsed.catalogDesigns.length} catalog designs`);
              }
            } catch (seedErr) {
              console.warn("[PostgreSQL] Seed warning:", seedErr);
            }
          }
        }

        return true;
      } finally {
        client.release();
      }
    } catch (err) {
      console.error("[PostgreSQL] Schema init failed:", err);
      return false;
    }
  })();

  return initPromise;
}

function rowToOrder(row: any): OrderRecord {
  return {
    id: row.id,
    orderNo: row.order_no,
    date: row.order_date,
    customerName: row.customer_name,
    phone: row.phone,
    whatsappNo: row.whatsapp_no || "",
    details: row.details || "",
    deliveryDate: row.delivery_date || undefined,
    products:
      typeof row.products === "string" ? JSON.parse(row.products) : row.products || [],
    designAttachments:
      typeof row.design_attachments === "string"
        ? JSON.parse(row.design_attachments)
        : row.design_attachments || [],
    totalAmount: Number(row.total_amount) || 0,
    discountPercent:
      row.discount_percent != null ? Number(row.discount_percent) : 0,
    discountAmount: Number(row.discount_amount) || 0,
    totalAfterDiscount: Number(row.total_after_discount) || 0,
    advanceAmount: Number(row.advance_amount) || 0,
    totalPaid: Number(row.total_paid) || 0,
    balanceAmount: Number(row.balance_amount) || 0,
    paymentType: row.payment_type || "Cash",
    payments:
      typeof row.payments === "string" ? JSON.parse(row.payments) : row.payments || [],
    status: row.status || "PENDING",
    deliveredDate: row.delivered_date || undefined,
  };
}

function rowToDesign(row: any): DesignCatalogItem {
  return {
    id: row.id,
    category: row.category as DesignCategory,
    name: row.name,
    imageUrl: row.image_url,
    weightEstimate: row.weight_estimate || "",
    notes: row.notes || "",
    uploadedAt: row.uploaded_at,
  };
}

export const postgresDb = {
  async getOrders(): Promise<OrderRecord[]> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query("SELECT * FROM orders ORDER BY created_at DESC, id DESC");
    const orders: OrderRecord[] = [];

    for (const row of res.rows) {
      const order = rowToOrder(row);
      // Auto-normalize if balance is 0
      if (order.balanceAmount <= 0 && order.status !== "DELIVERED") {
        order.balanceAmount = 0;
        order.status = "DELIVERED";
        order.deliveredDate = order.deliveredDate || order.date;
        await p.query(
          "UPDATE orders SET balance_amount = 0, status = 'DELIVERED', delivered_date = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2",
          [order.deliveredDate, order.id]
        );
      }
      orders.push(order);
    }

    return orders;
  },

  async getOrderById(id: string): Promise<OrderRecord | undefined> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query("SELECT * FROM orders WHERE id = $1", [id]);
    if (res.rows.length === 0) return undefined;
    return rowToOrder(res.rows[0]);
  },

  async saveOrder(order: OrderRecord): Promise<OrderRecord> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    if (order.balanceAmount <= 0) {
      order.status = "DELIVERED";
      order.balanceAmount = 0;
      if (!order.deliveredDate) order.deliveredDate = order.date;
    }

    await p.query(
      `INSERT INTO orders (
        id, order_no, order_date, customer_name, phone, whatsapp_no, details,
        delivery_date, products, design_attachments, total_amount, discount_percent,
        discount_amount, total_after_discount, advance_amount, total_paid,
        balance_amount, payment_type, payments, status, delivered_date, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21, CURRENT_TIMESTAMP)
      ON CONFLICT (id) DO UPDATE SET
        order_no = EXCLUDED.order_no,
        order_date = EXCLUDED.order_date,
        customer_name = EXCLUDED.customer_name,
        phone = EXCLUDED.phone,
        whatsapp_no = EXCLUDED.whatsapp_no,
        details = EXCLUDED.details,
        delivery_date = EXCLUDED.delivery_date,
        products = EXCLUDED.products,
        design_attachments = EXCLUDED.design_attachments,
        total_amount = EXCLUDED.total_amount,
        discount_percent = EXCLUDED.discount_percent,
        discount_amount = EXCLUDED.discount_amount,
        total_after_discount = EXCLUDED.total_after_discount,
        advance_amount = EXCLUDED.advance_amount,
        total_paid = EXCLUDED.total_paid,
        balance_amount = EXCLUDED.balance_amount,
        payment_type = EXCLUDED.payment_type,
        payments = EXCLUDED.payments,
        status = EXCLUDED.status,
        delivered_date = EXCLUDED.delivered_date,
        updated_at = CURRENT_TIMESTAMP`,
      [
        order.id,
        order.orderNo,
        order.date,
        order.customerName,
        order.phone,
        order.whatsappNo || "",
        order.details || "",
        order.deliveryDate || null,
        JSON.stringify(order.products || []),
        JSON.stringify(order.designAttachments || []),
        order.totalAmount || 0,
        order.discountPercent || 0,
        order.discountAmount || 0,
        order.totalAfterDiscount || 0,
        order.advanceAmount || 0,
        order.totalPaid || 0,
        order.balanceAmount || 0,
        order.paymentType || "Cash",
        JSON.stringify(order.payments || []),
        order.status || "PENDING",
        order.deliveredDate || null,
      ]
    );

    return order;
  },

  async addPayment(
    orderId: string,
    payment: Omit<PaymentEntry, "id" | "date">
  ): Promise<OrderRecord | null> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const order = await this.getOrderById(orderId);
    if (!order) return null;

    const paymentAmount = Number(payment.amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      throw new Error("Payment amount must be greater than 0");
    }

    if (order.balanceAmount <= 0) {
      throw new Error("This order is already 100% cleared and paid. Remaining balance is ₹0.");
    }

    if (paymentAmount > order.balanceAmount) {
      throw new Error(
        `Payment amount (₹${paymentAmount.toLocaleString("en-IN")}) cannot exceed the remaining balance of ₹${order.balanceAmount.toLocaleString("en-IN")}.`
      );
    }

    const now = new Date();
    const formattedDate =
      now.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) +
      ", " +
      now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

    const newPayment: PaymentEntry = {
      id: `pay-${Date.now()}`,
      date: formattedDate,
      amount: paymentAmount,
      paymentType: payment.paymentType,
      notes: payment.notes || "",
    };

    order.payments.push(newPayment);
    order.totalPaid = order.payments.reduce((sum, pay) => sum + pay.amount, 0);
    order.balanceAmount = Math.max(0, order.totalAfterDiscount - order.totalPaid);

    if (order.balanceAmount === 0) {
      order.status = "DELIVERED";
      if (!order.deliveredDate) order.deliveredDate = formattedDate;
    }

    await this.saveOrder(order);
    return order;
  },

  async deliverOrder(orderId: string): Promise<OrderRecord | null> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const order = await this.getOrderById(orderId);
    if (!order) return null;

    order.status = "DELIVERED";
    order.deliveredDate = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    await this.saveOrder(order);
    return order;
  },

  async deleteOrder(id: string): Promise<boolean> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query("DELETE FROM orders WHERE id = $1", [id]);
    return (res.rowCount || 0) > 0;
  },

  async getCatalogDesigns(): Promise<DesignCatalogItem[]> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query(
      "SELECT * FROM catalog_designs ORDER BY created_at DESC, id DESC"
    );
    return res.rows.map(rowToDesign);
  },

  async saveCatalogDesign(
    item: Omit<DesignCatalogItem, "id" | "uploadedAt">
  ): Promise<DesignCatalogItem> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const newItem: DesignCatalogItem = {
      ...item,
      id: `design-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      uploadedAt: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    await p.query(
      `INSERT INTO catalog_designs (
        id, category, name, image_url, weight_estimate, notes, uploaded_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        newItem.id,
        newItem.category,
        newItem.name,
        newItem.imageUrl,
        newItem.weightEstimate || "",
        newItem.notes || "",
        newItem.uploadedAt,
      ]
    );

    return newItem;
  },

  async deleteCatalogDesign(id: string): Promise<boolean> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query("DELETE FROM catalog_designs WHERE id = $1", [id]);
    return (res.rowCount || 0) > 0;
  },
};
