import fs from "fs";
import path from "path";
import { isPostgresConfigured, postgresDb } from "./postgres";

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
}

interface DatabaseSchema {
  orders: OrderRecord[];
  catalogDesigns?: DesignCatalogItem[];
}

const dataDir = path.join(process.cwd(), "data");
const dbFilePath = path.join(dataDir, "database.json");

function ensureDbFile() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dbFilePath)) {
    const initialData: DatabaseSchema = { orders: [] };
    fs.writeFileSync(dbFilePath, JSON.stringify(initialData, null, 2), "utf-8");
  }
}

function readDb(): DatabaseSchema {
  ensureDbFile();
  try {
    const content = fs.readFileSync(dbFilePath, "utf-8");
    return JSON.parse(content);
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
      // If remaining balance is cleared (0 or less), order is fully paid and delivered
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
    return normalized.sort((a, b) => (b.id > a.id ? 1 : -1));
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

    // Recalculate total paid & balance
    order.totalPaid = order.payments.reduce((sum, p) => sum + p.amount, 0);
    order.balanceAmount = Math.max(0, order.totalAfterDiscount - order.totalPaid);

    // If fully paid, mark as DELIVERED so it immediately moves to Completed Bills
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
    order.deliveredDate = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    writeDb(data);
    return order;
  },

  async deleteOrder(id: string): Promise<boolean> {
    if (isPostgresConfigured()) {
      try {
        return await postgresDb.deleteOrder(id);
      } catch (err) {
        console.error("[PostgreSQL] Error in deleteOrder, falling back to local storage:", err);
      }
    }

    const data = readDb();
    const initialLen = data.orders.length;
    data.orders = data.orders.filter((o) => o.id !== id);
    if (data.orders.length !== initialLen) {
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
      uploadedAt: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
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
};
