import { Pool, PoolConfig } from "pg";
import fs from "fs";
import path from "path";
import {
  OrderRecord,
  PaymentEntry,
  DesignCatalogItem,
  DesignCategory,
} from "./db";
import {
  UserRecord,
  AuditLogRecord,
  PasswordResetRecord,
  hashPassword,
  getFormattedTimestamp,
} from "./auth";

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
 * Initializes the PostgreSQL tables and auto-migrates existing data if empty.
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

          CREATE TABLE IF NOT EXISTS users (
            id VARCHAR(255) PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            phone VARCHAR(50) UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            salt TEXT NOT NULL,
            role VARCHAR(50) NOT NULL DEFAULT 'customer',
            status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
            current_session_token TEXT,
            last_login_at VARCHAR(100),
            last_login_ip VARCHAR(100),
            last_login_device VARCHAR(255),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );

          CREATE TABLE IF NOT EXISTS audit_logs (
            id VARCHAR(255) PRIMARY KEY,
            timestamp VARCHAR(100) NOT NULL,
            user_id VARCHAR(255),
            user_name VARCHAR(255) NOT NULL,
            user_email VARCHAR(255),
            user_role VARCHAR(50),
            action VARCHAR(100) NOT NULL,
            entity_type VARCHAR(100) NOT NULL,
            entity_id VARCHAR(255),
            details TEXT NOT NULL,
            ip_address VARCHAR(100),
            user_agent TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );

          CREATE TABLE IF NOT EXISTS password_resets (
            id VARCHAR(255) PRIMARY KEY,
            user_id VARCHAR(255) NOT NULL,
            reset_code VARCHAR(20) NOT NULL,
            expires_at BIGINT NOT NULL,
            used BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
          );

          ALTER TABLE users ADD COLUMN IF NOT EXISTS current_session_token TEXT;
          ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at VARCHAR(100);
          ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_ip VARCHAR(100);
          ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_device VARCHAR(255);

          ALTER TABLE orders ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE;
          ALTER TABLE orders ADD COLUMN IF NOT EXISTS deleted_at VARCHAR(100);
          ALTER TABLE orders ADD COLUMN IF NOT EXISTS deleted_by VARCHAR(255);

          CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(phone);
          CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
          CREATE INDEX IF NOT EXISTS idx_orders_deleted ON orders(is_deleted);
          CREATE INDEX IF NOT EXISTS idx_catalog_category ON catalog_designs(category);
          CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
          CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
          CREATE INDEX IF NOT EXISTS idx_users_session ON users(current_session_token);
          CREATE INDEX IF NOT EXISTS idx_audit_created_at ON audit_logs(created_at DESC);
        `);

        // Create default developer admin user if no admin exists
        const adminCheck = await client.query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'");
        const adminCount = parseInt(adminCheck.rows[0]?.cnt || "0", 10);
        if (adminCount === 0) {
          const { hash, salt } = hashPassword("Admin@123");
          await client.query(
            `INSERT INTO users (
              id, name, email, phone, password_hash, salt, role, status
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
            ON CONFLICT (email) DO NOTHING`,
            [
              "user-admin-default",
              "Aditya (Developer Admin)",
              "admin@raghavjewellers.com",
              "9999900001",
              hash,
              salt,
              "admin",
              "ACTIVE",
            ]
          );
          console.log("[PostgreSQL] Default Developer Admin created: admin@raghavjewellers.com");
        }

        // Separate shop owner phone from default admin if migrating from legacy setup
        const staffCheck = await client.query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'staff'");
        const staffCount = parseInt(staffCheck.rows[0]?.cnt || "0", 10);
        if (staffCount === 0) {
          await client.query(
            `UPDATE users SET name = 'Aditya (Developer Admin)', phone = '9999900001'
             WHERE id = 'user-admin-default' AND phone = '9729121898'`
          );
          const { hash, salt } = hashPassword("Raghav@123");
          await client.query(
            `INSERT INTO users (
              id, name, email, phone, password_hash, salt, role, status
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
            ON CONFLICT (email) DO NOTHING`,
            [
              "user-raghav-shop",
              "Raghav Jewellers",
              "raghav@raghavjewellers.com",
              "9729121898",
              hash,
              salt,
              "staff",
              "ACTIVE",
            ]
          );
          console.log("[PostgreSQL] Default Raghav Jewellers shop account created: raghav@raghavjewellers.com / 9729121898");
        }

        // Check if database orders are brand new, if so seed from database.json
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
      initPromise = null;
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
    isDeleted: Boolean(row.is_deleted),
    deletedAt: row.deleted_at || undefined,
    deletedBy: row.deleted_by || undefined,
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

function rowToUser(row: any): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    passwordHash: row.password_hash,
    salt: row.salt,
    role: row.role as "admin" | "staff" | "customer",
    status: row.status as "ACTIVE" | "SUSPENDED",
    currentSessionToken: row.current_session_token || null,
    lastLoginAt: row.last_login_at || null,
    lastLoginIp: row.last_login_ip || null,
    lastLoginDevice: row.last_login_device || null,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
  };
}

function rowToAuditLog(row: any): AuditLogRecord {
  return {
    id: row.id,
    timestamp: row.timestamp,
    userId: row.user_id || null,
    userName: row.user_name,
    userEmail: row.user_email || null,
    userRole: row.user_role || null,
    action: row.action as any,
    entityType: row.entity_type as any,
    entityId: row.entity_id || null,
    details: row.details,
    ipAddress: row.ip_address || null,
    userAgent: row.user_agent || null,
  };
}

export const postgresDb = {
  // Orders
  async getOrders(): Promise<OrderRecord[]> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query(
      "SELECT * FROM orders WHERE is_deleted IS NOT TRUE ORDER BY created_at DESC, id DESC"
    );
    const orders: OrderRecord[] = [];

    for (const row of res.rows) {
      const order = rowToOrder(row);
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

    const formattedDate = getFormattedTimestamp();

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
    order.deliveredDate = getFormattedTimestamp();

    await this.saveOrder(order);
    return order;
  },

  async deleteOrder(id: string, deletedBy?: string): Promise<boolean> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const now = getFormattedTimestamp();
    const res = await p.query(
      "UPDATE orders SET is_deleted = TRUE, deleted_at = $1, deleted_by = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3",
      [now, deletedBy || "System User", id]
    );
    return (res.rowCount || 0) > 0;
  },

  async getTrashOrders(): Promise<OrderRecord[]> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query(
      "SELECT * FROM orders WHERE is_deleted = TRUE ORDER BY updated_at DESC"
    );
    return res.rows.map(rowToOrder);
  },

  async restoreOrder(id: string): Promise<boolean> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query(
      "UPDATE orders SET is_deleted = FALSE, deleted_at = NULL, deleted_by = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = $1",
      [id]
    );
    return (res.rowCount || 0) > 0;
  },

  // Catalog Designs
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
      uploadedAt: getFormattedTimestamp(),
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

  // Users & Authentication
  async getUserByEmailOrPhone(identifier: string): Promise<UserRecord | undefined> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const clean = identifier.trim().toLowerCase();
    const digits = identifier.replace(/[^0-9]/g, "");
    const last10 = digits.length >= 10 ? digits.slice(-10) : digits;

    const res = await p.query(
      `SELECT * FROM users
       WHERE LOWER(email) = $1
          OR phone = $2
          OR ($3 != '' AND (phone = $3 OR RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $4))
       LIMIT 1`,
      [clean, identifier.trim(), digits, last10]
    );

    if (res.rows.length === 0) return undefined;
    return rowToUser(res.rows[0]);
  },

  async getUserById(id: string): Promise<UserRecord | undefined> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query("SELECT * FROM users WHERE id = $1", [id]);
    if (res.rows.length === 0) return undefined;
    return rowToUser(res.rows[0]);
  },

  async getUserBySessionToken(token: string): Promise<UserRecord | undefined> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    if (!token || !token.trim()) return undefined;
    const res = await p.query("SELECT * FROM users WHERE current_session_token = $1::text", [token.trim()]);
    if (res.rows.length === 0) return undefined;
    return rowToUser(res.rows[0]);
  },

  async createUser(user: Omit<UserRecord, "id" | "createdAt" | "updatedAt">): Promise<UserRecord> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const id = `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const now = new Date().toISOString();

    await p.query(
      `INSERT INTO users (
        id, name, email, phone, password_hash, salt, role, status,
        current_session_token, last_login_at, last_login_ip, last_login_device
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        id,
        user.name,
        user.email.toLowerCase().trim(),
        user.phone.trim(),
        user.passwordHash,
        user.salt,
        user.role || "customer",
        user.status || "ACTIVE",
        user.currentSessionToken || null,
        user.lastLoginAt || null,
        user.lastLoginIp || null,
        user.lastLoginDevice || null,
      ]
    );

    return {
      ...user,
      id,
      createdAt: now,
      updatedAt: now,
    };
  },

  async updateUserSession(
    userId: string,
    sessionToken: string | null,
    ip?: string,
    device?: string
  ): Promise<void> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const now = getFormattedTimestamp();
    if (sessionToken && sessionToken.trim()) {
      await p.query(
        `UPDATE users SET
          current_session_token = $1::text,
          last_login_at = $2::text,
          last_login_ip = COALESCE($3::text, last_login_ip),
          last_login_device = COALESCE($4::text, last_login_device),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $5::text`,
        [sessionToken.trim(), now, ip ? ip.trim() : null, device ? device.trim() : null, userId.trim()]
      );
    } else {
      await p.query(
        `UPDATE users SET
          current_session_token = NULL,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $1::text`,
        [userId.trim()]
      );
    }
  },

  async updateUserPassword(userId: string, newHash: string, newSalt: string): Promise<void> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    await p.query(
      `UPDATE users SET password_hash = $1, salt = $2, current_session_token = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
      [newHash, newSalt, userId]
    );
  },

  async getAllUsers(): Promise<UserRecord[]> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query("SELECT * FROM users ORDER BY created_at DESC");
    return res.rows.map(rowToUser);
  },

  async updateUserStatus(userId: string, status: "ACTIVE" | "SUSPENDED"): Promise<UserRecord | null> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query(
      "UPDATE users SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *",
      [status, userId]
    );
    if (res.rows.length === 0) return null;
    return rowToUser(res.rows[0]);
  },

  async updateUserRole(userId: string, role: "admin" | "staff" | "customer"): Promise<UserRecord | null> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query(
      "UPDATE users SET role = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *",
      [role, userId]
    );
    if (res.rows.length === 0) return null;
    return rowToUser(res.rows[0]);
  },

  async updateUserCredentials(
    userId: string,
    updates: {
      name?: string;
      email?: string;
      phone?: string;
      passwordHash?: string;
      salt?: string;
    }
  ): Promise<UserRecord | null> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const res = await p.query(
      `UPDATE users SET
        name = COALESCE($1::text, name),
        email = COALESCE($2::text, email),
        phone = COALESCE($3::text, phone),
        password_hash = COALESCE($4::text, password_hash),
        salt = COALESCE($5::text, salt),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $6::text
      RETURNING *`,
      [
        updates.name ? updates.name.trim() : null,
        updates.email ? updates.email.trim().toLowerCase() : null,
        updates.phone ? updates.phone.trim() : null,
        updates.passwordHash || null,
        updates.salt || null,
        userId,
      ]
    );
    if (res.rows.length === 0) return null;
    return rowToUser(res.rows[0]);
  },

  // Password Resets
  async createPasswordReset(userId: string, code: string, expiresAt: number): Promise<PasswordResetRecord> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const id = `reset-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const now = new Date().toISOString();

    await p.query(
      `INSERT INTO password_resets (id, user_id, reset_code, expires_at, used) VALUES ($1,$2,$3,$4,FALSE)`,
      [id, userId, code, expiresAt]
    );

    return {
      id,
      userId,
      resetCode: code,
      expiresAt,
      used: false,
      createdAt: now,
    };
  },

  async verifyPasswordReset(userId: string, code: string): Promise<PasswordResetRecord | null> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const now = Date.now();
    const res = await p.query(
      `SELECT * FROM password_resets WHERE user_id = $1 AND reset_code = $2 AND used = FALSE AND expires_at > $3 ORDER BY created_at DESC LIMIT 1`,
      [userId, code, now]
    );

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      resetCode: row.reset_code,
      expiresAt: Number(row.expires_at),
      used: row.used,
      createdAt: row.created_at,
    };
  },

  async markPasswordResetUsed(id: string): Promise<void> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    await p.query("UPDATE password_resets SET used = TRUE WHERE id = $1", [id]);
  },

  // Audit Logs
  async createAuditLog(log: Omit<AuditLogRecord, "id" | "timestamp">): Promise<AuditLogRecord> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    const id = `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const timestamp = getFormattedTimestamp();

    console.log(`[AUDIT LOG] [${log.action}] User: ${log.userName} (${log.userRole || 'anonymous'}) | Details: ${log.details}`);

    await p.query(
      `INSERT INTO audit_logs (
        id, timestamp, user_id, user_name, user_email, user_role, action,
        entity_type, entity_id, details, ip_address, user_agent
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        id,
        timestamp,
        log.userId || null,
        log.userName,
        log.userEmail || null,
        log.userRole || null,
        log.action,
        log.entityType,
        log.entityId || null,
        log.details,
        log.ipAddress || null,
        log.userAgent || null,
      ]
    );

    return {
      ...log,
      id,
      timestamp,
    };
  },

  async getAuditLogs(limit: number = 200, filterAction?: string): Promise<AuditLogRecord[]> {
    await initPostgresSchema();
    const p = getPool();
    if (!p) throw new Error("PostgreSQL not configured");

    let query = "SELECT * FROM audit_logs";
    const params: any[] = [];

    if (filterAction && filterAction !== "ALL") {
      query += " WHERE action = $1";
      params.push(filterAction);
      query += ` ORDER BY created_at DESC LIMIT $2`;
      params.push(limit);
    } else {
      query += ` ORDER BY created_at DESC LIMIT $1`;
      params.push(limit);
    }

    const res = await p.query(query, params);
    return res.rows.map(rowToAuditLog);
  },
};
