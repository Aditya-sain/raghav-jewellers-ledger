import fs from "fs";
import path from "path";
import { isPostgresConfigured, postgresDb } from "./postgres";
import {
  UserRecord,
  AuditLogRecord,
  PasswordResetRecord,
  hashPassword,
  getFormattedTimestamp,
} from "./auth";

export * from "./auth";

export interface PaymentEntry {
  id: string;
  date: string;
  amount: number;
  paymentType: "Cash" | "Online";
  notes?: string;
}

export interface ProductDetail {
  productName: string;
  size?: string;
  weight: number;
  quality: string;
  labourCost: number; // Labour percentage (%)
  labourGold?: number; // Labour gold in grams (Weight * LabourCost / 100)
  totalGold: number;
  rate: number;
  amount: number;
  designImage?: string; // URL path e.g. /api/uploads/xxx.jpg
  designType?: "image" | "pdf";
  designName?: string;
}

export interface DesignAttachment {
  id: string;
  url: string;
  name: string;
  type: "image" | "pdf";
  size?: number;
  uploadedAt?: string;
}

export type DesignCategory =
  | "Ring"
  | "Locket / Mangalsutra"
  | "Chain"
  | "Payal"
  | "Chutki"
  | "Tops"
  | "Kadda";

export interface DesignCatalogItem {
  id: string;
  category: DesignCategory;
  name: string;
  imageUrl: string;
  weightEstimate?: string;
  notes?: string;
  uploadedAt: string;
}

export interface OrderRecord {
  id: string;
  orderNo: string;
  date: string;
  // Customer Details
  customerName: string;
  phone: string;
  whatsappNo: string;
  details: string;
  deliveryDate?: string;
  // Products
  products: ProductDetail[];
  // Order Design / Reference Attachments (Kept permanently in database history)
  designAttachments?: DesignAttachment[];
  // Financials
  totalAmount: number;
  discountPercent?: number;
  discountAmount: number;
  totalAfterDiscount: number;
  advanceAmount: number;
  totalPaid: number;
  balanceAmount: number;
  paymentType: "Cash" | "Online";
  // Payments History (Advance + subsequent installments)
  payments: PaymentEntry[];
  // Order & Delivery Status
  status: "PENDING" | "CLEARED" | "DELIVERED";
  deliveredDate?: string;
  // Soft Delete / Trash Recovery
  isDeleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

interface DatabaseSchema {
  orders: OrderRecord[];
  catalogDesigns?: DesignCatalogItem[];
  users?: UserRecord[];
  auditLogs?: AuditLogRecord[];
  passwordResets?: PasswordResetRecord[];
}

const dataDir = path.join(process.cwd(), "data");
const dbFilePath = path.join(dataDir, "database.json");

function ensureDbFile() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dbFilePath)) {
    const { hash, salt } = hashPassword("Admin@123");
    const initialData: DatabaseSchema = {
      orders: [],
      catalogDesigns: [],
      users: [
        {
          id: "user-admin-default",
          name: "Raghav Jewellers Admin",
          email: "admin@raghavjewellers.com",
          phone: "9729121898",
          passwordHash: hash,
          salt: salt,
          role: "admin",
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      auditLogs: [],
      passwordResets: [],
    };
    fs.writeFileSync(dbFilePath, JSON.stringify(initialData, null, 2), "utf-8");
  }
}

function readDb(): DatabaseSchema {
  ensureDbFile();
  try {
    const content = fs.readFileSync(dbFilePath, "utf-8");
    const parsed: DatabaseSchema = JSON.parse(content);
    if (!parsed.users || parsed.users.length === 0) {
      const adminCreds = hashPassword("Admin@123");
      const shopCreds = hashPassword("Raghav@123");
      const nowIso = new Date().toISOString();
      parsed.users = [
        {
          id: "user-admin-default",
          name: "Aditya (Developer Admin)",
          email: "admin@raghavjewellers.com",
          phone: "9999900001",
          passwordHash: adminCreds.hash,
          salt: adminCreds.salt,
          role: "admin",
          status: "ACTIVE",
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: "user-raghav-shop",
          name: "Raghav Jewellers",
          email: "raghav@raghavjewellers.com",
          phone: "9729121898",
          passwordHash: shopCreds.hash,
          salt: shopCreds.salt,
          role: "staff",
          status: "ACTIVE",
          createdAt: nowIso,
          updatedAt: nowIso,
        },
      ];
      writeDb(parsed);
    } else {
      let modifiedUsers = false;
      const adminUser = parsed.users.find((u) => u.id === "user-admin-default");
      const hasShopUser = parsed.users.some(
        (u) => u.id === "user-raghav-shop" || u.role === "staff"
      );

      if (adminUser && adminUser.phone === "9729121898" && !hasShopUser) {
        adminUser.name = "Aditya (Developer Admin)";
        adminUser.phone = "9999900001";
        adminUser.updatedAt = new Date().toISOString();
        modifiedUsers = true;
      }

      if (!hasShopUser && !parsed.users.some((u) => u.email === "raghav@raghavjewellers.com")) {
        const shopCreds = hashPassword("Raghav@123");
        const nowIso = new Date().toISOString();
        parsed.users.push({
          id: "user-raghav-shop",
          name: "Raghav Jewellers",
          email: "raghav@raghavjewellers.com",
          phone: "9729121898",
          passwordHash: shopCreds.hash,
          salt: shopCreds.salt,
          role: "staff",
          status: "ACTIVE",
          createdAt: nowIso,
          updatedAt: nowIso,
        });
        modifiedUsers = true;
      }

      if (modifiedUsers) {
        writeDb(parsed);
      }
    }
    if (!parsed.auditLogs) parsed.auditLogs = [];
    if (!parsed.passwordResets) parsed.passwordResets = [];
    return parsed;
  } catch (err) {
    console.error("Error reading database, creating fresh:", err);
    return { orders: [] };
  }
}

function writeDb(data: DatabaseSchema) {
  ensureDbFile();
  fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2), "utf-8");
}

export const db = {
  // Orders
  async getOrders(): Promise<OrderRecord[]> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.getOrders();
      } catch (err) {
        console.error("[PostgreSQL] Error in getOrders, falling back to local storage:", err);
      }
    }

    const data = readDb();
    let hasChanges = false;
    const normalized = data.orders.map((o) => {
      if (o.balanceAmount <= 0 && o.status !== "DELIVERED") {
        hasChanges = true;
        return {
          ...o,
          balanceAmount: 0,
          status: "DELIVERED" as const,
          deliveredDate: o.deliveredDate || o.date,
        };
      }
      return o;
    });
    if (hasChanges) {
      data.orders = normalized;
      writeDb(data);
    }
    return normalized.filter((o) => !o.isDeleted).sort((a, b) => (b.id > a.id ? 1 : -1));
  },

  async getOrderById(id: string): Promise<OrderRecord | undefined> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.getOrderById(id);
      } catch (err) {
        console.error("[PostgreSQL] Error in getOrderById, falling back to local storage:", err);
      }
    }
    const orders = await this.getOrders();
    return orders.find((o) => o.id === id);
  },

  async saveOrder(order: OrderRecord): Promise<OrderRecord> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.saveOrder(order);
      } catch (err) {
        console.error("[PostgreSQL] Error in saveOrder, falling back to local storage:", err);
      }
    }

    const data = readDb();
    if (order.balanceAmount <= 0) {
      order.status = "DELIVERED";
      order.balanceAmount = 0;
      if (!order.deliveredDate) order.deliveredDate = order.date;
    }
    const index = data.orders.findIndex((o) => o.id === order.id);
    if (index >= 0) {
      data.orders[index] = order;
    } else {
      data.orders.unshift(order);
    }
    writeDb(data);
    return order;
  },

  async addPayment(
    orderId: string,
    payment: Omit<PaymentEntry, "id" | "date">
  ): Promise<OrderRecord | null> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.addPayment(orderId, payment);
      } catch (err) {
        console.error("[PostgreSQL] Error in addPayment, falling back to local storage:", err);
      }
    }

    const data = readDb();
    const order = data.orders.find((o) => o.id === orderId);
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

    // Recalculate total paid & balance
    order.totalPaid = order.payments.reduce((sum, p) => sum + p.amount, 0);
    order.balanceAmount = Math.max(0, order.totalAfterDiscount - order.totalPaid);

    if (order.balanceAmount === 0) {
      order.status = "DELIVERED";
      if (!order.deliveredDate) {
        order.deliveredDate = formattedDate;
      }
    }

    writeDb(data);
    return order;
  },

  async deliverOrder(orderId: string): Promise<OrderRecord | null> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.deliverOrder(orderId);
      } catch (err) {
        console.error("[PostgreSQL] Error in deliverOrder, falling back to local storage:", err);
      }
    }

    const data = readDb();
    const order = data.orders.find((o) => o.id === orderId);
    if (!order) return null;

    order.status = "DELIVERED";
    order.deliveredDate = getFormattedTimestamp();

    writeDb(data);
    return order;
  },

  async deleteOrder(id: string, deletedBy?: string): Promise<boolean> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.deleteOrder(id, deletedBy);
      } catch (err) {
        console.error("[PostgreSQL] Error in deleteOrder, falling back to local storage:", err);
      }
    }

    const data = readDb();
    const order = data.orders.find((o) => o.id === id);
    if (order) {
      order.isDeleted = true;
      order.deletedAt = getFormattedTimestamp();
      order.deletedBy = deletedBy || "System User";
      writeDb(data);
      return true;
    }
    return false;
  },

  async getTrashOrders(): Promise<OrderRecord[]> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.getTrashOrders();
      } catch (err) {
        console.error("[PostgreSQL] Error in getTrashOrders, falling back:", err);
      }
    }

    const data = readDb();
    return (data.orders || []).filter((o) => o.isDeleted);
  },

  async restoreOrder(id: string): Promise<boolean> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.restoreOrder(id);
      } catch (err) {
        console.error("[PostgreSQL] Error in restoreOrder, falling back:", err);
      }
    }

    const data = readDb();
    const order = (data.orders || []).find((o) => o.id === id);
    if (order) {
      order.isDeleted = false;
      delete order.deletedAt;
      delete order.deletedBy;
      writeDb(data);
      return true;
    }
    return false;
  },

  async getCustomerHistory(query: string): Promise<OrderRecord[]> {
    const cleanPhone = query.replace(/[^0-9]/g, "");
    const cleanName = query.trim().toLowerCase();
    if (!query || query.trim().length < 2) return [];

    const orders = await this.getOrders();
    return orders.filter((o) => {
      const orderPhone = o.phone.replace(/[^0-9]/g, "");
      const orderName = o.customerName.toLowerCase().trim();
      const matchPhone = cleanPhone.length >= 3 && orderPhone.includes(cleanPhone);
      const matchName =
        cleanName.length >= 2 &&
        (orderName === cleanName ||
          orderName.includes(cleanName) ||
          cleanName.includes(orderName));
      return matchPhone || matchName;
    });
  },

  async getCustomersList() {
    const orders = await this.getOrders();
    const map = new Map<
      string,
      {
        name: string;
        phone: string;
        whatsappNo: string;
        details: string;
        totalPurchases: number;
        totalSpent: number;
        lastVisit: string;
      }
    >();

    for (const o of orders) {
      const key = o.phone.replace(/[^0-9]/g, "") || o.customerName;
      if (!map.has(key)) {
        map.set(key, {
          name: o.customerName,
          phone: o.phone,
          whatsappNo: o.whatsappNo,
          details: o.details,
          totalPurchases: 1,
          totalSpent: o.totalAfterDiscount,
          lastVisit: o.date,
        });
      } else {
        const existing = map.get(key)!;
        existing.totalPurchases += 1;
        existing.totalSpent += o.totalAfterDiscount;
      }
    }

    return Array.from(map.values());
  },

  // Catalog Designs
  async getCatalogDesigns(): Promise<DesignCatalogItem[]> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.getCatalogDesigns();
      } catch (err) {
        console.error("[PostgreSQL] Error in getCatalogDesigns, falling back to local storage:", err);
      }
    }

    const data = readDb();
    return data.catalogDesigns || [];
  },

  async saveCatalogDesign(
    item: Omit<DesignCatalogItem, "id" | "uploadedAt">
  ): Promise<DesignCatalogItem> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.saveCatalogDesign(item);
      } catch (err) {
        console.error("[PostgreSQL] Error in saveCatalogDesign, falling back to local storage:", err);
      }
    }

    const data = readDb();
    if (!data.catalogDesigns) data.catalogDesigns = [];
    const newItem: DesignCatalogItem = {
      ...item,
      id: `design-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      uploadedAt: getFormattedTimestamp(),
    };
    data.catalogDesigns.unshift(newItem);
    writeDb(data);
    return newItem;
  },

  async deleteCatalogDesign(id: string): Promise<boolean> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.deleteCatalogDesign(id);
      } catch (err) {
        console.error("[PostgreSQL] Error in deleteCatalogDesign, falling back to local storage:", err);
      }
    }

    const data = readDb();
    if (!data.catalogDesigns) return false;
    const initialLen = data.catalogDesigns.length;
    data.catalogDesigns = data.catalogDesigns.filter((d) => d.id !== id);
    if (data.catalogDesigns.length !== initialLen) {
      writeDb(data);
      return true;
    }
    return false;
  },

  // Authentication & Users
  async getUserByEmailOrPhone(identifier: string): Promise<UserRecord | undefined> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.getUserByEmailOrPhone(identifier);
      } catch (err) {
        console.error("[PostgreSQL] Error in getUserByEmailOrPhone, falling back:", err);
      }
    }

    const data = readDb();
    const clean = identifier.trim().toLowerCase();
    const digits = identifier.replace(/[^0-9]/g, "");
    const last10 = digits.length >= 10 ? digits.slice(-10) : digits;

    return (data.users || []).find((u) => {
      const uDigits = u.phone.replace(/[^0-9]/g, "");
      const uLast10 = uDigits.length >= 10 ? uDigits.slice(-10) : uDigits;
      return (
        u.email.toLowerCase() === clean ||
        u.phone === identifier.trim() ||
        (digits.length >= 7 && (uDigits === digits || (last10.length === 10 && uLast10 === last10)))
      );
    });
  },

  async getUserById(id: string): Promise<UserRecord | undefined> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.getUserById(id);
      } catch (err) {
        console.error("[PostgreSQL] Error in getUserById, falling back:", err);
      }
    }

    const data = readDb();
    return (data.users || []).find((u) => u.id === id);
  },

  async getUserBySessionToken(token: string): Promise<UserRecord | undefined> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.getUserBySessionToken(token);
      } catch (err) {
        console.error("[PostgreSQL] Error in getUserBySessionToken, falling back:", err);
      }
    }

    const data = readDb();
    if (!token) return undefined;
    return (data.users || []).find((u) => u.currentSessionToken === token);
  },

  async createUser(user: Omit<UserRecord, "id" | "createdAt" | "updatedAt">): Promise<UserRecord> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.createUser(user);
      } catch (err) {
        console.error("[PostgreSQL] Error in createUser, falling back:", err);
      }
    }

    const data = readDb();
    if (!data.users) data.users = [];

    const now = new Date().toISOString();
    const newUser: UserRecord = {
      ...user,
      id: `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: now,
      updatedAt: now,
    };

    data.users.push(newUser);
    writeDb(data);
    return newUser;
  },

  async updateUserSession(
    userId: string,
    sessionToken: string | null,
    ip?: string,
    device?: string
  ): Promise<void> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.updateUserSession(userId, sessionToken, ip, device);
      } catch (err) {
        console.error("[PostgreSQL] Error in updateUserSession, falling back:", err);
      }
    }

    const data = readDb();
    const user = (data.users || []).find((u) => u.id === userId);
    if (user) {
      user.currentSessionToken = sessionToken;
      if (sessionToken) {
        user.lastLoginAt = getFormattedTimestamp();
        if (ip) user.lastLoginIp = ip;
        if (device) user.lastLoginDevice = device;
      }
      user.updatedAt = new Date().toISOString();
      writeDb(data);
    }
  },

  async updateUserPassword(userId: string, newHash: string, newSalt: string): Promise<void> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.updateUserPassword(userId, newHash, newSalt);
      } catch (err) {
        console.error("[PostgreSQL] Error in updateUserPassword, falling back:", err);
      }
    }

    const data = readDb();
    const user = (data.users || []).find((u) => u.id === userId);
    if (user) {
      user.passwordHash = newHash;
      user.salt = newSalt;
      user.currentSessionToken = null; // force logout of all devices
      user.updatedAt = new Date().toISOString();
      writeDb(data);
    }
  },

  async getAllUsers(): Promise<UserRecord[]> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.getAllUsers();
      } catch (err) {
        console.error("[PostgreSQL] Error in getAllUsers, falling back:", err);
      }
    }

    const data = readDb();
    return data.users || [];
  },

  async updateUserStatus(userId: string, status: "ACTIVE" | "SUSPENDED"): Promise<UserRecord | null> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.updateUserStatus(userId, status);
      } catch (err) {
        console.error("[PostgreSQL] Error in updateUserStatus, falling back:", err);
      }
    }

    const data = readDb();
    const user = (data.users || []).find((u) => u.id === userId);
    if (!user) return null;
    user.status = status;
    user.updatedAt = new Date().toISOString();
    writeDb(data);
    return user;
  },

  async updateUserRole(userId: string, role: "admin" | "staff" | "customer"): Promise<UserRecord | null> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.updateUserRole(userId, role);
      } catch (err) {
        console.error("[PostgreSQL] Error in updateUserRole, falling back:", err);
      }
    }

    const data = readDb();
    const user = (data.users || []).find((u) => u.id === userId);
    if (!user) return null;
    user.role = role;
    user.updatedAt = new Date().toISOString();
    writeDb(data);
    return user;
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
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.updateUserCredentials(userId, updates);
      } catch (err) {
        console.error("[PostgreSQL] Error in updateUserCredentials, falling back:", err);
      }
    }

    const data = readDb();
    const user = (data.users || []).find((u) => u.id === userId);
    if (!user) return null;
    if (updates.name) user.name = updates.name.trim();
    if (updates.email) user.email = updates.email.trim().toLowerCase();
    if (updates.phone) user.phone = updates.phone.trim();
    if (updates.passwordHash && updates.salt) {
      user.passwordHash = updates.passwordHash;
      user.salt = updates.salt;
    }
    user.updatedAt = new Date().toISOString();
    writeDb(data);
    return user;
  },

  // Password Reset Records
  async createPasswordReset(userId: string, code: string, expiresAt: number): Promise<PasswordResetRecord> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.createPasswordReset(userId, code, expiresAt);
      } catch (err) {
        console.error("[PostgreSQL] Error in createPasswordReset, falling back:", err);
      }
    }

    const data = readDb();
    if (!data.passwordResets) data.passwordResets = [];

    const record: PasswordResetRecord = {
      id: `reset-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId,
      resetCode: code,
      expiresAt,
      used: false,
      createdAt: new Date().toISOString(),
    };

    data.passwordResets.push(record);
    writeDb(data);
    return record;
  },

  async verifyPasswordReset(userId: string, code: string): Promise<PasswordResetRecord | null> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.verifyPasswordReset(userId, code);
      } catch (err) {
        console.error("[PostgreSQL] Error in verifyPasswordReset, falling back:", err);
      }
    }

    const data = readDb();
    const now = Date.now();
    const match = (data.passwordResets || []).find(
      (r) => r.userId === userId && r.resetCode === code && !r.used && r.expiresAt > now
    );
    return match || null;
  },

  async markPasswordResetUsed(id: string): Promise<void> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.markPasswordResetUsed(id);
      } catch (err) {
        console.error("[PostgreSQL] Error in markPasswordResetUsed, falling back:", err);
      }
    }

    const data = readDb();
    const item = (data.passwordResets || []).find((r) => r.id === id);
    if (item) {
      item.used = true;
      writeDb(data);
    }
  },

  // Audit Logs
  async createAuditLog(log: Omit<AuditLogRecord, "id" | "timestamp">): Promise<AuditLogRecord> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.createAuditLog(log);
      } catch (err) {
        console.error("[PostgreSQL] Error in createAuditLog, falling back:", err);
      }
    }

    const data = readDb();
    if (!data.auditLogs) data.auditLogs = [];

    const newLog: AuditLogRecord = {
      ...log,
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: getFormattedTimestamp(),
    };

    console.log(`[AUDIT LOG] [${newLog.action}] User: ${newLog.userName} | Details: ${newLog.details}`);

    data.auditLogs.unshift(newLog);
    // keep max 1000 in JSON mode
    if (data.auditLogs.length > 1000) data.auditLogs.length = 1000;

    writeDb(data);
    return newLog;
  },

  async getAuditLogs(limit: number = 200, filterAction?: string): Promise<AuditLogRecord[]> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.getAuditLogs(limit, filterAction);
      } catch (err) {
        console.error("[PostgreSQL] Error in getAuditLogs, falling back:", err);
      }
    }

    const data = readDb();
    let logs = data.auditLogs || [];
    if (filterAction && filterAction !== "ALL") {
      logs = logs.filter((l) => l.action === filterAction);
    }
    return logs.slice(0, limit);
  },
};
