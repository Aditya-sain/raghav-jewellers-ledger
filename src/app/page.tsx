"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  User,
  Gem,
  CreditCard,
  Printer,
  RotateCcw,
  History,
  Trash2,
  Menu,
  X,
  Plus,
  Share2,
  CheckCircle2,
  Clock,
  PackageCheck,
  Search,
  ExternalLink,
  AlertCircle,
  Download,
  ArrowLeft,
  FileText,
  Loader2,
  Camera,
  Upload,
  Eye,
  Image as ImageIcon,
  ZoomIn,
  Bell,
  Home,
  Layers,
  BarChart3,
  Phone,
  MessageSquare,
  Sparkles,
  Tag,
  Receipt,
  Scale,
  Calendar,
  MapPin,
  Pencil,
  ChevronDown,
  ShoppingBag,
  Shield,
  LogOut,
} from "lucide-react";
import { OrderRecord, PaymentEntry, DesignAttachment, DesignCatalogItem, DesignCategory } from "@/lib/db";
import { createOrderPdfBlob, generateLuxuryElementPdf } from "@/lib/pdfGenerator";
import AuthScreen from "@/components/AuthScreen";
import AdminPanel from "@/components/AdminPanel";
import { SafeUser } from "@/lib/auth";

interface ProductFormItem {
  id: string;
  productName: string;
  size?: string;
  weight: number | "";
  quality: string;
  labourCost: number | "";
  rate: number | "";
  designImage?: string;
  designType?: "image" | "pdf";
  designName?: string;
  isUploading?: boolean;
}

// ==========================================
// LUXURY JEWELLERY RINGS SVG ARTWORK
// ==========================================
function JewelleryRingsArtwork({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {/* Gold Gradients */}
        <linearGradient id="goldBandGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fad981" />
          <stop offset="25%" stopColor="#dfa742" />
          <stop offset="50%" stopColor="#fff3bf" />
          <stop offset="75%" stopColor="#ba7c21" />
          <stop offset="100%" stopColor="#efc464" />
        </linearGradient>
        <linearGradient id="goldBandGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fff2be" />
          <stop offset="30%" stopColor="#d99f36" />
          <stop offset="60%" stopColor="#8a560f" />
          <stop offset="85%" stopColor="#eec361" />
          <stop offset="100%" stopColor="#b5791c" />
        </linearGradient>
        <radialGradient id="diamondShine" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="40%" stopColor="#e0f2fe" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="facetGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
        <linearGradient id="facetGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f0f9ff" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
        {/* Soft Shadow Filter */}
        <filter id="ringShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="8" stdDeviation="6" floodColor="#78450a" floodOpacity="0.25" />
        </filter>
      </defs>

      {/* Background Sparkle Dots */}
      <circle cx="95" cy="50" r="3" fill="#dfa742" fillOpacity="0.4" />
      <circle cx="230" cy="40" r="3" fill="#dfa742" fillOpacity="0.4" />

      {/* Ring 1: Classic Polished Plain Gold Wedding Band (Left) */}
      <g filter="url(#ringShadow)">
        <ellipse
          cx="125"
          cy="100"
          rx="52"
          ry="32"
          stroke="url(#goldBandGrad1)"
          strokeWidth="11"
          fill="none"
          transform="rotate(-15 125 100)"
        />
        {/* Inner shadow/reflection rim */}
        <ellipse
          cx="125"
          cy="100"
          rx="47"
          ry="27"
          stroke="#7a4708"
          strokeWidth="1.5"
          strokeOpacity="0.4"
          fill="none"
          transform="rotate(-15 125 100)"
        />
        {/* Top glossy gold highlight */}
        <ellipse
          cx="123"
          cy="97"
          rx="52"
          ry="32"
          stroke="#ffffff"
          strokeWidth="2"
          strokeOpacity="0.6"
          strokeDasharray="20 70"
          fill="none"
          transform="rotate(-15 125 100)"
        />
      </g>

      {/* Ring 2: Diamond Solitaire Engagement Ring (Right Interlocking) */}
      <g filter="url(#ringShadow)">
        <ellipse
          cx="185"
          cy="105"
          rx="54"
          ry="33"
          stroke="url(#goldBandGrad2)"
          strokeWidth="10"
          fill="none"
          transform="rotate(18 185 105)"
        />
        <ellipse
          cx="185"
          cy="105"
          rx="49"
          ry="28"
          stroke="#7a4708"
          strokeWidth="1.5"
          strokeOpacity="0.4"
          fill="none"
          transform="rotate(18 185 105)"
        />
        <ellipse
          cx="183"
          cy="102"
          rx="54"
          ry="33"
          stroke="#ffffff"
          strokeWidth="2"
          strokeOpacity="0.7"
          strokeDasharray="25 65"
          fill="none"
          transform="rotate(18 185 105)"
        />

        {/* Crown Setting Prongs for Solitaire */}
        <path d="M 180 50 L 183 62 L 187 62 L 190 50 Z" fill="url(#goldBandGrad1)" />
        <path d="M 172 52 L 178 63 L 182 63 Z" fill="url(#goldBandGrad2)" />
        <path d="M 198 52 L 192 63 L 188 63 Z" fill="url(#goldBandGrad2)" />

        {/* Diamond Solitaire Gemstone */}
        <polygon points="172,50 198,50 205,58 185,73 165,58" fill="url(#facetGrad1)" stroke="#0284c7" strokeWidth="0.5" />
        <polygon points="172,50 198,50 185,58" fill="#ffffff" />
        <polygon points="172,50 185,58 165,58" fill="url(#facetGrad2)" />
        <polygon points="198,50 205,58 185,58" fill="url(#facetGrad1)" />
        <polygon points="165,58 185,58 185,73" fill="url(#facetGrad2)" />
        <polygon points="185,58 205,58 185,73" fill="#ffffff" />

        {/* Diamond Center Shine Star */}
        <circle cx="185" cy="57" r="14" fill="url(#diamondShine)" />
        <path d="M 185 45 L 186.5 55 L 197 57 L 186.5 59 L 185 69 L 183.5 59 L 173 57 L 183.5 55 Z" fill="#ffffff" />
        <circle cx="185" cy="57" r="2.5" fill="#ffffff" />
      </g>

      {/* Little sparkle star on the gold band */}
      <g transform="translate(100, 85) scale(0.6)">
        <path d="M 0 -12 L 2 -2 L 12 0 L 2 2 L 0 12 L -2 2 L -12 0 L -2 -2 Z" fill="#ffffff" opacity="0.9" />
        <circle cx="0" cy="0" r="2" fill="#fff3bf" />
      </g>
      <g transform="translate(225, 120) scale(0.5)">
        <path d="M 0 -10 L 1.5 -2 L 10 0 L 1.5 2 L 0 10 L -1.5 2 L -10 0 L -1.5 -2 Z" fill="#ffffff" opacity="0.8" />
      </g>
    </svg>
  );
}

// ==========================================
// LUXURY EMBLEM LOGO (FOR SIDEBAR & HEADER)
// ==========================================
function LuxuryEmblemLogo() {
  return (
    <div className="flex items-center gap-3">
      <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#1b150e] via-[#2d2216] to-[#120e09] border border-[#d4af37]/60 flex items-center justify-center shadow-md shadow-[#9c6a1e]/15 shrink-0">
        <span className="font-serif font-black text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-br from-[#ffe89e] via-[#dfa742] to-[#b3792b]">
          RJ
        </span>
      </div>
      <div>
        <h1 className="font-serif font-black text-sm tracking-wider text-[#1a140e] uppercase leading-none">
          Raghav
        </h1>
        <p className="font-serif text-[10px] tracking-widest text-[#a86c23] uppercase font-bold mt-0.5">
          Jewellers
        </p>
      </div>
    </div>
  );
}

export default function Page() {
  // Authentication & Single-Session State
  const [currentUser, setCurrentUser] = useState<SafeUser | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [supersededMessage, setSupersededMessage] = useState<string | null>(null);

  // Navigation State
  const [activeTab, setActiveTab] = useState<
    "billing" | "active_orders" | "completed_bills" | "customers" | "designs" | "dashboard" | "reports" | "admin"
  >("billing");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");

  const authFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const token = sessionToken || (typeof window !== "undefined" ? localStorage.getItem("rj_session_token") : null);
    const headers = new Headers(init?.headers);
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    const res = await fetch(input, { ...init, headers });
    if (res.status === 401) {
      try {
        const cloned = res.clone();
        const data = await cloned.json();
        if (data.code === "SESSION_SUPERSEDED") {
          localStorage.removeItem("rj_session_token");
          localStorage.removeItem("rj_user");
          setCurrentUser(null);
          setSessionToken(null);
          setSupersededMessage(
            "Aapka account kisi dusre system ya browser par login ho gaya hai. Yahan se automatic logout kiya gaya hai."
          );
        }
      } catch (e) {}
    }
    return res;
  };

  const handleLogout = async () => {
    const token = sessionToken || (typeof window !== "undefined" ? localStorage.getItem("rj_session_token") : null);
    if (token) {
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (e) {}
    }
    localStorage.removeItem("rj_session_token");
    localStorage.removeItem("rj_user");
    setCurrentUser(null);
    setSessionToken(null);
    setSupersededMessage(null);
    setActiveTab("billing");
  };

  const [isExportingBackup, setIsExportingBackup] = useState(false);

  const handleDownloadBackup = async () => {
    setIsExportingBackup(true);
    try {
      const token = sessionToken || (typeof window !== "undefined" ? localStorage.getItem("rj_session_token") : null);
      const res = await fetch("/api/backup/export", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Backup download failed");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const dateStr = new Date().toISOString().split("T")[0];
      a.download = `Raghav_Jewellers_Backup_${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      alert("✅ Hisaab ka complete offline backup file aapke computer me download ho gaya!");
    } catch (err: any) {
      alert("❌ Backup download fail ho gaya: " + err.message);
    } finally {
      setIsExportingBackup(false);
    }
  };

  // Check stored auth on initial mount
  useEffect(() => {
    const storedToken = localStorage.getItem("rj_session_token");
    if (!storedToken) {
      setAuthLoading(false);
      return;
    }

    const verifyAuth = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${storedToken}` },
        });
        const data = await res.json();
        if (data.success && data.user) {
          setCurrentUser(data.user);
          setSessionToken(storedToken);
        } else {
          localStorage.removeItem("rj_session_token");
          localStorage.removeItem("rj_user");
          if (data.code === "SESSION_SUPERSEDED") {
            setSupersededMessage(
              "Aapka account kisi dusre system par login ho chuka hai. Yahan se automatic logout kar diya gaya hai."
            );
          }
        }
      } catch (err) {
        console.error("Auth check failed:", err);
      } finally {
        setAuthLoading(false);
      }
    };

    verifyAuth();
  }, []);

  // Heartbeat pulse for instant single-session enforcement across devices
  useEffect(() => {
    if (!sessionToken) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${sessionToken}` },
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          if (data.code === "SESSION_SUPERSEDED") {
            localStorage.removeItem("rj_session_token");
            localStorage.removeItem("rj_user");
            setCurrentUser(null);
            setSessionToken(null);
            setSupersededMessage(
              "Aapka account kisi dusre system par login ho chuka hai. Yahan se automatic logout kar diya gaya hai."
            );
          }
        }
      } catch (e) {
        // network glitch, ignore
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [sessionToken]);

  // WhatsApp Share Modal State
  const [whatsappModalOrder, setWhatsappModalOrder] = useState<{
    bill: OrderRecord;
    isFinal: boolean;
  } | null>(null);
  const [customSharePhone, setCustomSharePhone] = useState("");

  // Helper for Date & Time (e.g. "31 Oct 2026, 05:15 PM")
  const getFormattedDateTime = (d = new Date()) => {
    const dateStr = d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const timeStr = d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return `${dateStr}, ${timeStr}`;
  };

  // Customer Form State
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappNo, setWhatsappNo] = useState("");
  const [details, setDetails] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");

  // Returning Customer History State
  const [pastCustomerOrders, setPastCustomerOrders] = useState<OrderRecord[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedCustomerHistory, setSelectedCustomerHistory] = useState<{
    name: string;
    phone: string;
    orders: OrderRecord[];
  } | null>(null);

  // Products State (Blank Form by default for fresh billing)
  const [products, setProducts] = useState<ProductFormItem[]>([
    {
      id: "prod-1",
      productName: "",
      size: "",
      weight: "",
      quality: "22K (916 BIS)",
      labourCost: "",
      rate: "",
    },
  ]);

  // Payment State (Direct Rupee Discount & Blank by default)
  const [discountAmount, setDiscountAmount] = useState<number | "">("");
  const [advanceAmount, setAdvanceAmount] = useState<number | "">("");
  const [paymentType, setPaymentType] = useState<"Cash" | "Online">("Cash");

  // Orders State (loaded from Database)
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Designs Catalog State (7 Categories)
  const [catalogDesigns, setCatalogDesigns] = useState<DesignCatalogItem[]>([]);
  const [selectedDesignCategory, setSelectedDesignCategory] = useState<string>("All");
  const [designSearchQuery, setDesignSearchQuery] = useState("");
  const [isUploadDesignModalOpen, setIsUploadDesignModalOpen] = useState(false);
  const [uploadCategory, setUploadCategory] = useState<DesignCategory>("Ring");
  const [uploadDesignName, setUploadDesignName] = useState("");
  const [uploadWeightEstimate, setUploadWeightEstimate] = useState("");
  const [uploadNotes, setUploadNotes] = useState("");
  const [uploadDesignFile, setUploadDesignFile] = useState<File | null>(null);
  const [uploadDesignPreviewUrl, setUploadDesignPreviewUrl] = useState<string>("");
  const [isSubmittingDesign, setIsSubmittingDesign] = useState(false);

  // Modal States
  const [currentPrintBill, setCurrentPrintBill] = useState<OrderRecord | null>(null);
  const [printType, setPrintType] = useState<"BOOKING_SLIP" | "FINAL_INVOICE">("FINAL_INVOICE");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Order Details Modal State (Open & view active/completed bookings)
  const [viewingOrderDetails, setViewingOrderDetails] = useState<OrderRecord | null>(null);
  const [isAttachingToExistingOrder, setIsAttachingToExistingOrder] = useState(false);

  // Design Viewer / Lightbox Modal State
  const [previewingDesign, setPreviewingDesign] = useState<{
    url: string;
    name: string;
    type: "image" | "pdf";
    productName?: string;
    customerName?: string;
    orderNo?: string;
  } | null>(null);

  // Order-level extra design attachments
  const [orderAttachments, setOrderAttachments] = useState<DesignAttachment[]>([]);
  const [isUploadingOrderFile, setIsUploadingOrderFile] = useState(false);

  // Installment Payment Modal State
  const [paymentModalOrder, setPaymentModalOrder] = useState<OrderRecord | null>(null);
  const [newPaymentAmount, setNewPaymentAmount] = useState<number | "">("");
  const [newPaymentType, setNewPaymentType] = useState<"Cash" | "Online">("Cash");
  const [newPaymentNotes, setNewPaymentNotes] = useState("");
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);

  // Customer Directory Search
  const [customerSearchQuery, setCustomerSearchQuery] = useState("");

  // Hidden File Input Refs for bottom attachment bar
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  // Atomic state updaters for products
  const handleUpdateProduct = (index: number, field: keyof ProductFormItem, val: any) => {
    setProducts((prev) => {
      const updated = [...prev];
      if (updated[index]) {
        updated[index] = { ...updated[index], [field]: val };
      }
      return updated;
    });
  };

  const handleUpdateProductFields = (index: number, fields: Partial<ProductFormItem>) => {
    setProducts((prev) => {
      const updated = [...prev];
      if (updated[index]) {
        updated[index] = { ...updated[index], ...fields };
      }
      return updated;
    });
  };

  // Helper to compress image on client for fast upload on mobile & laptop
  const compressImageForUpload = async (file: File): Promise<Blob> => {
    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
      return file;
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            let width = img.width;
            let height = img.height;
            const maxDim = 1600;
            if (width > maxDim || height > maxDim) {
              if (width > height) {
                height = Math.round((height * maxDim) / width);
                width = maxDim;
              } else {
                width = Math.round((width * maxDim) / height);
                height = maxDim;
              }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.drawImage(img, 0, 0, width, height);
              canvas.toBlob((blob) => resolve(blob || file), "image/jpeg", 0.85);
              return;
            }
          } catch (err) {
            console.warn("Canvas compression fallback:", err);
          }
          resolve(file);
        };
        img.onerror = () => resolve(file);
        img.src = e.target?.result as string;
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  };

  // Upload file helper
  const uploadFileToServer = async (file: File) => {
    const processedBlob = await compressImageForUpload(file);
    const formData = new FormData();
    formData.append("file", processedBlob, file.name);

    const res = await authFetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (!data.success) {
      throw new Error(data.error || "File upload failed");
    }
    return data as { url: string; originalName: string; type: "image" | "pdf"; size: number };
  };

  // Handle uploading product design photo / PDF
  const handleProductFileUpload = async (productIndex: number, file: File) => {
    try {
      handleUpdateProductFields(productIndex, { isUploading: true });
      const uploaded = await uploadFileToServer(file);

      handleUpdateProductFields(productIndex, {
        designImage: uploaded.url,
        designType: uploaded.type,
        designName: uploaded.originalName,
        isUploading: false,
      });
    } catch (err: any) {
      handleUpdateProductFields(productIndex, { isUploading: false });
      alert("Error uploading design: " + (err.message || "Please try again"));
    }
  };

  // Handle attaching photo/document from bottom bar
  const handleBottomAttachmentUpload = async (file: File) => {
    try {
      setIsUploadingOrderFile(true);
      const uploaded = await uploadFileToServer(file);

      const newAtt: DesignAttachment = {
        id: `att-${Date.now()}`,
        url: uploaded.url,
        name: uploaded.originalName,
        type: uploaded.type,
        size: uploaded.size,
        uploadedAt: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      };

      setOrderAttachments((prev) => [newAtt, ...prev]);

      // If first product doesn't have a design photo, link it
      if (products.length > 0 && !products[0].designImage) {
        handleUpdateProductFields(0, {
          designImage: uploaded.url,
          designName: uploaded.originalName,
          designType: uploaded.type,
        });
      }
    } catch (err: any) {
      alert("Error attaching file: " + (err?.message || "Please try again"));
    } finally {
      setIsUploadingOrderFile(false);
    }
  };

  // Attach design photo to existing order
  const handleAttachDesignToExistingOrder = async (orderId: string, file: File) => {
    try {
      setIsAttachingToExistingOrder(true);
      const uploaded = await uploadFileToServer(file);

      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder) return;

      const newAttachment: DesignAttachment = {
        id: `att-${Date.now()}`,
        url: uploaded.url,
        name: uploaded.originalName,
        type: uploaded.type,
        size: uploaded.size,
        uploadedAt: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      };

      const updatedProducts = targetOrder.products.map((p, idx) => {
        if (idx === 0 && !p.designImage) {
          return {
            ...p,
            designImage: uploaded.url,
            designType: uploaded.type,
            designName: uploaded.originalName,
          };
        }
        return p;
      });

      const updatedOrder: OrderRecord = {
        ...targetOrder,
        products: updatedProducts,
        designAttachments: [newAttachment, ...(targetOrder.designAttachments || [])],
      };

      const res = await authFetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedOrder),
      });

      const data = await res.json();
      if (data.success) {
        await loadOrders();
        setViewingOrderDetails(updatedOrder);
        alert("Design photo successfully attached to this order!");
      } else {
        alert("Failed to attach design: " + (data.error || "Unknown error"));
      }
    } catch (err: any) {
      console.error("Attach design error:", err);
      alert("Error attaching design: " + (err.message || "Please try again."));
    } finally {
      setIsAttachingToExistingOrder(false);
    }
  };

  // Fetch all orders on load
  const loadOrders = async () => {
    try {
      const res = await authFetch("/api/orders");
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error("Error loading orders:", err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const loadCatalogDesigns = async () => {
    try {
      const res = await authFetch("/api/designs");
      const data = await res.json();
      if (data.success && data.designs) {
        setCatalogDesigns(data.designs);
      }
    } catch (err) {
      console.error("Error loading catalog designs:", err);
    }
  };

  useEffect(() => {
    loadOrders();
    loadCatalogDesigns();
  }, []);

  // Customer lookup for returning customer
  useEffect(() => {
    const cleanPhone = phone.replace(/\D/g, "");
    const cleanName = customerName.trim().toLowerCase();

    if (cleanPhone.length === 10) {
      const matching = orders.filter((o) => o.phone.replace(/\D/g, "") === cleanPhone);
      if (matching.length > 0) {
        setPastCustomerOrders(matching);
        const latest = matching[0];
        if (!customerName) setCustomerName(latest.customerName);
        if (!whatsappNo && latest.whatsappNo) setWhatsappNo(latest.whatsappNo.replace(/\D/g, "").slice(0, 10));
        if (!details && latest.details) setDetails(latest.details);
        return;
      }
    }

    if (cleanName.length >= 2) {
      const nameMatches = orders.filter((o) => {
        const oName = o.customerName.toLowerCase().trim();
        return oName === cleanName || oName.includes(cleanName) || cleanName.includes(oName);
      });
      if (nameMatches.length > 0) {
        setPastCustomerOrders(nameMatches);
        if (!phone) {
          const uniquePhones = Array.from(new Set(nameMatches.map((o) => o.phone.replace(/\D/g, "")).filter(Boolean)));
          if (uniquePhones.length === 1) {
            setPhone(uniquePhones[0].slice(0, 10));
          }
        }
        return;
      }
    }

    setPastCustomerOrders([]);
  }, [phone, customerName, orders]);

  // Product items handlers
  const handleAddProduct = () => {
    setProducts([
      ...products,
      {
        id: `prod-${Date.now()}`,
        productName: "",
        size: "",
        weight: "",
        quality: "22K (916 BIS)",
        labourCost: "",
        rate: "",
      },
    ]);
  };

  const handleRemoveProduct = (id: string) => {
    if (products.length === 1) return;
    setProducts(products.filter((p) => p.id !== id));
  };

  // Product row calculation:
  // Labour Gold = Weight × (Labour Cost % / 100)
  // Total Gold = Weight + Labour Gold
  // Total Amount = Total Gold × Gold Rate
  const getProductCalculations = (p: ProductFormItem) => {
    const w = Number(p.weight) || 0;
    const l = Number(p.labourCost) || 0; // Labour percentage (%)
    const r = Number(p.rate) || 0;

    const labourGold = Math.round(w * (l / 100) * 1000) / 1000;
    const totalGold = Math.round((w + labourGold) * 1000) / 1000;
    const amount = Math.round(totalGold * r);
    return { labourGold, totalGold, amount };
  };

  // Grand Totals Calculation (Direct Rupee Discount)
  const totalAmount = products.reduce((sum, p) => sum + getProductCalculations(p).amount, 0);
  const numDiscount = Math.max(0, Number(discountAmount) || 0);
  const totalAfterDiscount = Math.max(0, totalAmount - numDiscount);

  const numAdvance = Math.max(0, Number(advanceAmount) || 0);
  const billAmount = Math.max(0, totalAfterDiscount - numAdvance);

  // Reset form to completely empty state
  const handleResetForm = () => {
    setCustomerName("");
    setPhone("");
    setWhatsappNo("");
    setDetails("");
    setDeliveryDate("");
    setPastCustomerOrders([]);
    setProducts([
      {
        id: `prod-${Date.now()}`,
        productName: "",
        size: "",
        weight: "",
        quality: "22K (916 BIS)",
        labourCost: "",
        rate: "",
      },
    ]);
    setDiscountAmount("");
    setAdvanceAmount("");
    setPaymentType("Cash");
    setOrderAttachments([]);
  };

  // Save Booking / Bill to Database
  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim()) {
      alert("Please enter Customer Name.");
      return;
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      alert(`Invalid Phone Number: Phone number must be exactly 10 digits (${cleanPhone.length} digits entered).`);
      return;
    }

    const cleanWhatsapp = whatsappNo.replace(/\D/g, "");
    if (cleanWhatsapp.length > 0 && cleanWhatsapp.length !== 10) {
      alert(`Invalid WhatsApp Number: WhatsApp number must be 10 digits if provided (${cleanWhatsapp.length} digits entered).`);
      return;
    }

    const hasInvalidProduct = products.some((p) => !p.productName.trim() || !Number(p.weight) || !Number(p.rate));
    if (hasInvalidProduct) {
      alert("Please enter Product Name, Weight and Rate for all items.");
      return;
    }

    if (totalAfterDiscount <= 0) {
      alert("Please add at least one jewellery item with valid weight and rate.");
      return;
    }

    // STRICT OVERPAYMENT VALIDATION
    if (numAdvance > totalAfterDiscount) {
      alert(
        `Payment Error: Amount received (₹${numAdvance.toLocaleString(
          "en-IN"
        )}) cannot exceed the total bill amount of ₹${totalAfterDiscount.toLocaleString(
          "en-IN"
        )}.\n\nPlease correct the received amount.`
      );
      return;
    }

    const calculatedProducts = products.map((p) => {
      const calc = getProductCalculations(p);
      return {
        productName: p.productName.trim(),
        size: p.size?.trim() || undefined,
        weight: Number(p.weight) || 0,
        quality: p.quality,
        labourCost: Number(p.labourCost) || 0,
        labourGold: calc.labourGold,
        totalGold: calc.totalGold,
        rate: Number(p.rate) || 0,
        amount: calc.amount,
        designImage: p.designImage,
        designType: p.designType,
        designName: p.designName,
      };
    });

    const allAttachments: DesignAttachment[] = [...orderAttachments];
    calculatedProducts.forEach((p, idx) => {
      if (p.designImage && !allAttachments.some((a) => a.url === p.designImage)) {
        allAttachments.unshift({
          id: `att-prod-${Date.now()}-${idx}`,
          url: p.designImage,
          name: p.designName || `${p.productName} Design`,
          type: p.designType || "image",
        });
      }
    });

    const isFullyPaidNow = billAmount === 0;
    const payments: PaymentEntry[] = [];

    const currentDateTime = getFormattedDateTime();
    if (numAdvance > 0) {
      payments.push({
        id: `pay-${Date.now()}`,
        date: currentDateTime,
        amount: numAdvance,
        paymentType,
        notes: isFullyPaidNow ? "Full payment on purchase" : "Initial Advance Booking Payment",
      });
    }

    const newOrder: OrderRecord = {
      id: `RJ-${Date.now()}`,
      orderNo: `RJ-${Math.floor(100000 + Math.random() * 900000)}`,
      date: currentDateTime,
      customerName: customerName.trim(),
      phone: cleanPhone,
      whatsappNo: cleanWhatsapp || cleanPhone,
      details: details.trim(),
      deliveryDate: deliveryDate ? deliveryDate.trim() : undefined,
      products: calculatedProducts,
      designAttachments: allAttachments,
      totalAmount,
      discountPercent: totalAmount > 0 ? Math.round((numDiscount / totalAmount) * 100) : 0,
      discountAmount: numDiscount,
      totalAfterDiscount,
      advanceAmount: numAdvance,
      totalPaid: numAdvance,
      balanceAmount: billAmount,
      paymentType,
      payments,
      status: isFullyPaidNow ? "DELIVERED" : "PENDING",
      deliveredDate: isFullyPaidNow ? currentDateTime : undefined,
    };

    try {
      const res = await authFetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOrder),
      });

      const data = await res.json();
      if (data.success) {
        await loadOrders();
        setPrintType(isFullyPaidNow ? "FINAL_INVOICE" : "BOOKING_SLIP");
        setCurrentPrintBill(data.order || newOrder);
      } else {
        alert("Failed to save: " + data.error);
      }
    } catch (err: any) {
      alert("Error saving to database: " + err.message);
    }
  };

  // Add Partial Payment (Installment)
  const handleAddPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!paymentModalOrder) return;
    if (isSubmittingPayment) return;

    const payAmount = Number(newPaymentAmount);
    if (!payAmount || payAmount <= 0) {
      alert("Please enter a valid payment amount greater than ₹0.");
      return;
    }

    if (payAmount > paymentModalOrder.balanceAmount) {
      alert(
        `Payment Error: You entered ₹${payAmount.toLocaleString(
          "en-IN"
        )}, but the remaining balance is only ₹${paymentModalOrder.balanceAmount.toLocaleString(
          "en-IN"
        )}.\n\nPayment cannot exceed the remaining balance.`
      );
      return;
    }

    try {
      setIsSubmittingPayment(true);
      const res = await authFetch(`/api/orders/${paymentModalOrder.id}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: payAmount,
          paymentType: newPaymentType,
          notes: newPaymentNotes.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        await loadOrders();
        const updatedOrder = data.order as OrderRecord;
        setPaymentModalOrder(null);
        setNewPaymentAmount("");
        setNewPaymentNotes("");

        setPrintType(updatedOrder.status === "DELIVERED" ? "FINAL_INVOICE" : "BOOKING_SLIP");
        setCurrentPrintBill(updatedOrder);
      } else {
        alert("Failed to record payment: " + (data.error || "Unknown error"));
      }
    } catch (err: any) {
      alert("Error recording payment: " + (err?.message || "Please try again."));
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  // Deliver Order & Final Bill
  const handleDeliverOrder = async (orderId: string) => {
    if (!confirm("Are you sure you want to mark this order as Delivered and generate the Final Invoice?")) return;

    try {
      const res = await authFetch(`/api/orders/${orderId}/deliver`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        await loadOrders();
        const updatedOrder = data.order as OrderRecord;
        setPrintType("FINAL_INVOICE");
        setCurrentPrintBill(updatedOrder);
      } else {
        alert("Failed to deliver order: " + data.error);
      }
    } catch (err: any) {
      alert("Error updating order: " + err.message);
    }
  };

  // Delete Order
  const handleDeleteOrder = async (id: string) => {
    if (!confirm("Are you sure you want to delete this order?")) return;
    try {
      const res = await authFetch(`/api/orders/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        await loadOrders();
      } else {
        alert("Failed to delete order: " + data.error);
      }
    } catch (err: any) {
      alert("Error deleting order: " + err.message);
    }
  };

  // Catalog Design Handlers
  const handleSaveNewCatalogDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadDesignFile && !uploadDesignPreviewUrl) {
      alert("Please select or capture a photo of the design.");
      return;
    }
    try {
      setIsSubmittingDesign(true);
      let imageUrl = uploadDesignPreviewUrl;
      if (uploadDesignFile) {
        const uploaded = await uploadFileToServer(uploadDesignFile);
        imageUrl = uploaded.url;
      }

      const payload = {
        category: uploadCategory,
        name: uploadDesignName.trim() || `${uploadCategory} Design`,
        imageUrl,
        weightEstimate: uploadWeightEstimate.trim(),
        notes: uploadNotes.trim(),
      };

      const res = await authFetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setCatalogDesigns((prev) => [data.design, ...prev]);
        setIsUploadDesignModalOpen(false);
        setUploadDesignName("");
        setUploadWeightEstimate("");
        setUploadNotes("");
        setUploadDesignFile(null);
        setUploadDesignPreviewUrl("");
        alert(`${uploadCategory} design successfully added to catalog!`);
      } else {
        alert("Failed to save design: " + (data.error || "Unknown error"));
      }
    } catch (err: any) {
      console.error("Design save error:", err);
      alert("Error saving design: " + (err.message || "Please try again"));
    } finally {
      setIsSubmittingDesign(false);
    }
  };

  const handleDeleteCatalogDesign = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove "${name}" from designs catalog?`)) {
      return;
    }
    try {
      const res = await authFetch(`/api/designs?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setCatalogDesigns((prev) => prev.filter((d) => d.id !== id));
      } else {
        alert("Failed to delete design: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Network error deleting design.");
    }
  };

  const handleUseDesignInBill = (design: DesignCatalogItem) => {
    setProducts((prev) => {
      if (prev.length === 1 && !prev[0].productName && !prev[0].weight) {
        return [
          {
            id: prev[0].id,
            productName: design.name || design.category,
            size: "",
            weight: "",
            quality: "22K (916 BIS)",
            labourCost: "",
            rate: "",
            designImage: design.imageUrl,
            designName: design.name,
            designType: "image",
          },
        ];
      }
      return [
        ...prev,
        {
          id: `prod-${Date.now()}`,
          productName: design.name || design.category,
          size: "",
          weight: "",
          quality: "22K (916 BIS)",
          labourCost: "",
          rate: "",
          designImage: design.imageUrl,
          designName: design.name,
          designType: "image",
        },
      ];
    });
    setActiveTab("billing");
  };

  // PDF Generator helper - captures luxury DOM element when visible, or high-fidelity vector PDF
  const generatePdfBlob = async (bill: OrderRecord, isFinal: boolean): Promise<File | null> => {
    try {
      setIsGeneratingPdf(true);
      const filename = `Raghav_Jewellers_${isFinal ? "Invoice" : "Booking"}_${bill.orderNo}.pdf`;

      // 1. If printable-bill element is in DOM and corresponds to this bill, capture luxury UI!
      const printEl = document.getElementById("printable-bill");
      if (printEl && currentPrintBill?.id === bill.id) {
        try {
          const domFile = await generateLuxuryElementPdf(printEl, filename);
          if (domFile) return domFile;
        } catch (domErr) {
          console.warn("DOM canvas capture failed, using vector PDF fallback:", domErr);
        }
      }

      // 2. High-fidelity Royal Navy & Gold vector PDF
      return await createOrderPdfBlob(bill, isFinal);
    } catch (err: any) {
      console.error("PDF generation failed:", err);
      return null;
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDownloadPdf = async (bill: OrderRecord, isFinal: boolean) => {
    try {
      const pdfFile = await generatePdfBlob(bill, isFinal);
      if (!pdfFile) {
        alert("Could not generate PDF. Please try again.");
        return;
      }
      const url = URL.createObjectURL(pdfFile);
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfFile.name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1000);
    } catch (err: any) {
      console.error("Download PDF failed:", err);
      alert("Error downloading PDF: " + (err?.message || "Please try again."));
    }
  };

  // Open WhatsApp Share Dialog with options (shopkeeper selects recipient number)
  const handleOpenWhatsAppModal = (bill: OrderRecord, isFinal: boolean) => {
    setWhatsappModalOrder({ bill, isFinal });
    setCustomSharePhone(bill.whatsappNo || bill.phone || "");
  };

  // Execute WhatsApp Share (either native file share or direct chat link + download)
  const handleExecuteWhatsAppShare = async (
    bill: OrderRecord,
    isFinal: boolean,
    targetPhone: string,
    mode: "share_file" | "direct_chat"
  ) => {
    try {
      const pdfFile = await generatePdfBlob(bill, isFinal);
      if (!pdfFile) {
        alert("Could not generate PDF. Please try again.");
        return;
      }

      // If user chose native file share and the browser supports it (mobile phones)
      if (mode === "share_file" && typeof navigator !== "undefined" && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        try {
          await navigator.share({
            files: [pdfFile],
            title: `Raghav Jewellers Bill - ${bill.orderNo}`,
            text: `Raghav Jewellers ${isFinal ? "Final Retail Invoice" : "Order Booking Slip"} #${bill.orderNo} for ${bill.customerName}. Total: ₹${bill.totalAfterDiscount.toLocaleString("en-IN")}, Balance: ₹${bill.balanceAmount.toLocaleString("en-IN")}.`,
          });
          setWhatsappModalOrder(null);
          return;
        } catch (err: any) {
          if (err.name === "AbortError") return;
          console.warn("Native file share aborted/failed:", err);
        }
      }

      // Auto-download the high-res luxury PDF
      const url = URL.createObjectURL(pdfFile);
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfFile.name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1000);

      // Open WhatsApp chat with the selected number
      const cleanPhone = targetPhone.replace(/\D/g, "");
      const fullPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

      const msg = `*RAGHAV JEWELLERS*\nVillage Kurar, Panipat | +91 86077 77477\n\nDear *${bill.customerName}*,\nYour official ${
        isFinal ? "Final Retail Invoice" : "Order Booking Slip"
      } (*${bill.orderNo}*) has been generated.\n\n• *Total Amount:* ₹${bill.totalAfterDiscount.toLocaleString(
        "en-IN"
      )}\n• *Total Paid:* ₹${bill.totalPaid.toLocaleString("en-IN")}\n• *Remaining Balance:* ₹${bill.balanceAmount.toLocaleString(
        "en-IN"
      )}\n\n📄 The luxury PDF document (*${pdfFile.name}*) has been saved to your downloads and attached for your records.\n\nThank you for choosing Raghav Jewellers!`;

      if (fullPhone) {
        window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(msg)}`, "_blank");
      } else {
        window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
      }

      setWhatsappModalOrder(null);
    } catch (err: any) {
      console.error("WhatsApp share failed:", err);
      alert("Error sharing PDF: " + (err?.message || "Please try again."));
    }
  };

  // WhatsApp text summary share
  const handleWhatsAppShare = (bill: OrderRecord, isFinal: boolean) => {
    const rawPhone = bill.whatsappNo.replace(/[^0-9]/g, "");
    const fullPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
    const itemsSummary = bill.products
      .map((p, idx) => `${idx + 1}. ${p.productName} (${p.quality}) - ${p.weight}g @ ₹${p.rate}/g`)
      .join("\n");

    const paymentsList = bill.payments
      .map((p) => `  • ${p.date}: ₹${p.amount.toLocaleString("en-IN")} (${p.paymentType})`)
      .join("\n");

    const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
    const designLinks = bill.products
      .filter((p) => p.designImage)
      .map((p) => `  • ${p.productName} Design: ${baseUrl}${p.designImage}`)
      .join("\n");

    const designSection = designLinks ? `\n*Selected Product Design Reference:*\n${designLinks}\n` : "";

    const message = isFinal
      ? `Hello ${bill.customerName},\n\nThank you for shopping at Raghav Jewellers!\n\n*FINAL RETAIL INVOICE*\n*Invoice No:* ${bill.orderNo}\n*Date:* ${bill.date}\n*Status:* DELIVERED & FULLY PAID ✓\n\n*Items Purchased:*\n${itemsSummary}\n${designSection}\n*Total Amount:* ₹${bill.totalAfterDiscount.toLocaleString("en-IN")}\n*Total Paid:* ₹${bill.totalPaid.toLocaleString("en-IN")}\n*Balance Due:* ₹0\n\nRaghav Jewellers\nVillage Kurar, Panipat\nPhone: +91 86077 77477`
      : `Hello ${bill.customerName},\n\nPayment Update from Raghav Jewellers:\n\n*ORDER BOOKING SLIP*\n*Order No:* ${bill.orderNo}\n*Date:* ${bill.date}\n\n*Items Booked:*\n${itemsSummary}\n${designSection}\n*Total Order Amount:* ₹${bill.totalAfterDiscount.toLocaleString("en-IN")}\n*Total Paid So Far:* ₹${bill.totalPaid.toLocaleString("en-IN")}\n*Payments Recorded:*\n${paymentsList}\n\n*Remaining Balance to Clear:* ₹${bill.balanceAmount.toLocaleString("en-IN")}\n\n_Note: Jewellery delivery will be handed over upon 100% payment clearance._\n\nRaghav Jewellers\nVillage Kurar, Panipat\nPhone: +91 86077 77477`;

    window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`, "_blank");
  };

  // Filtered views
  // Active Bookings: Only orders where payment balance is still pending (> 0) and not delivered
  const activeOrders = orders.filter((o) => o.balanceAmount > 0 && o.status !== "DELIVERED");
  // Completed Bills: Orders where payment is 100% cleared (balance <= 0) or marked DELIVERED
  const completedBills = orders.filter((o) => o.balanceAmount <= 0 || o.status === "DELIVERED");

  // Distinct customers directory
  const customersDirectory = React.useMemo(() => {
    const map = new Map<string, {
      name: string;
      phone: string;
      whatsappNo: string;
      details: string;
      orderCount: number;
      totalSpent: number;
      lastDate: string;
      allOrders: OrderRecord[];
    }>();

    for (const o of orders) {
      const key = o.phone.replace(/[^0-9]/g, "") || o.customerName;
      if (!map.has(key)) {
        map.set(key, {
          name: o.customerName,
          phone: o.phone,
          whatsappNo: o.whatsappNo,
          details: o.details,
          orderCount: 1,
          totalSpent: o.totalAfterDiscount,
          lastDate: o.date,
          allOrders: [o],
        });
      } else {
        const item = map.get(key)!;
        item.orderCount += 1;
        item.totalSpent += o.totalAfterDiscount;
        item.allOrders.push(o);
      }
    }

    let arr = Array.from(map.values());
    if (customerSearchQuery.trim()) {
      const q = customerSearchQuery.toLowerCase();
      arr = arr.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q));
    }
    return arr;
  }, [orders, customerSearchQuery]);

  // Overall Financial Totals for Reports
  const grandSalesTotal = orders.reduce((s, o) => s + o.totalAfterDiscount, 0);
  const grandCollectedTotal = orders.reduce((s, o) => s + o.totalPaid, 0);
  const grandOutstandingTotal = orders.reduce((s, o) => s + o.balanceAmount, 0);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#071328] flex flex-col items-center justify-center text-amber-300 gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-amber-400" />
        <p className="text-sm font-serif tracking-widest text-amber-200">RAGHAV JEWELLERS</p>
      </div>
    );
  }

  if (!currentUser || !sessionToken) {
    return (
      <AuthScreen
        supersededMessage={supersededMessage}
        onLoginSuccess={(user, token) => {
          setCurrentUser(user);
          setSessionToken(token);
          setSupersededMessage(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfaf7] text-slate-800 font-sans flex flex-col md:flex-row antialiased selection:bg-[#dfa742]/20">
      {/* Hidden File Pickers for Bottom Attachment Bar */}
      <input
        type="file"
        ref={cameraInputRef}
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleBottomAttachmentUpload(f);
          e.target.value = "";
        }}
      />
      <input
        type="file"
        ref={galleryInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleBottomAttachmentUpload(f);
          e.target.value = "";
        }}
      />
      <input
        type="file"
        ref={pdfInputRef}
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleBottomAttachmentUpload(f);
          e.target.value = "";
        }}
      />

      {/* ======================================================== */}
      {/* LEFT SIDEBAR (EXACT MATCH TO IMAGE 1)                     */}
      {/* ======================================================== */}
      <aside className="no-print w-full md:w-64 bg-[#fffdfa] border-r border-[#ebdcc9] shrink-0 flex flex-col justify-between shadow-sm z-30">
        <div>
          {/* Logo & Mobile Menu Header */}
          <div className="p-4 sm:p-5 border-b border-[#ebdcc9] flex items-center justify-between">
            <LuxuryEmblemLogo />
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:bg-[#fbf4ea] rounded-xl transition"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className={`p-3 space-y-1 ${isMobileMenuOpen ? "block" : "hidden md:block"}`}>
            {/* 1. Dashboard */}
            <button
              onClick={() => {
                setActiveTab("dashboard");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition text-left cursor-pointer ${
                activeTab === "dashboard"
                  ? "bg-gradient-to-r from-[#9b631d] to-[#b87c2b] text-white shadow-sm"
                  : "text-slate-600 hover:bg-[#faf4ea] hover:text-[#845214]"
              }`}
            >
              <Home className="h-4 w-4" />
              <span>Dashboard</span>
            </button>

            {/* 2. Customer Billing (Main Form) */}
            <button
              onClick={() => {
                setActiveTab("billing");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition text-left cursor-pointer ${
                activeTab === "billing"
                  ? "bg-gradient-to-r from-[#9b631d] to-[#b87c2b] text-white shadow-sm"
                  : "text-slate-600 hover:bg-[#faf4ea] hover:text-[#845214]"
              }`}
            >
              <CreditCard className="h-4 w-4" />
              <span>Customer Billing</span>
            </button>

            {/* 3. Active Bookings */}
            <button
              onClick={() => {
                setActiveTab("active_orders");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition text-left cursor-pointer ${
                activeTab === "active_orders"
                  ? "bg-gradient-to-r from-[#9b631d] to-[#b87c2b] text-white shadow-sm"
                  : "text-slate-600 hover:bg-[#faf4ea] hover:text-[#845214]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4" />
                <span>Active Bookings</span>
              </div>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                  activeTab === "active_orders"
                    ? "bg-white text-[#845214]"
                    : "bg-[#f5e7d3] text-[#7d4e16]"
                }`}
              >
                {activeOrders.length}
              </span>
            </button>

            {/* 4. Completed Bills */}
            <button
              onClick={() => {
                setActiveTab("completed_bills");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition text-left cursor-pointer ${
                activeTab === "completed_bills"
                  ? "bg-gradient-to-r from-[#9b631d] to-[#b87c2b] text-white shadow-sm"
                  : "text-slate-600 hover:bg-[#faf4ea] hover:text-[#845214]"
              }`}
            >
              <div className="flex items-center gap-3">
                <PackageCheck className="h-4 w-4" />
                <span>Completed Bills</span>
              </div>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                  activeTab === "completed_bills"
                    ? "bg-white text-[#845214]"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {completedBills.length}
              </span>
            </button>

            {/* 5. Customer History */}
            <button
              onClick={() => {
                setActiveTab("customers");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition text-left cursor-pointer ${
                activeTab === "customers"
                  ? "bg-gradient-to-r from-[#9b631d] to-[#b87c2b] text-white shadow-sm"
                  : "text-slate-600 hover:bg-[#faf4ea] hover:text-[#845214]"
              }`}
            >
              <User className="h-4 w-4" />
              <span>Customer History</span>
            </button>

            {/* 6. Designs Catalog (7 Categories) */}
            <button
              onClick={() => {
                setActiveTab("designs");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition text-left cursor-pointer ${
                activeTab === "designs"
                  ? "bg-gradient-to-r from-[#9b631d] to-[#b87c2b] text-white shadow-sm"
                  : "text-slate-600 hover:bg-[#faf4ea] hover:text-[#845214]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Sparkles className="h-4 w-4" />
                <span>Designs</span>
              </div>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                  activeTab === "designs"
                    ? "bg-white text-[#845214]"
                    : "bg-[#faedd8] text-[#9b631d]"
                }`}
              >
                {catalogDesigns.length}
              </span>
            </button>

            {/* 7. Reports */}
            <button
              onClick={() => {
                setActiveTab("reports");
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition text-left cursor-pointer ${
                activeTab === "reports"
                  ? "bg-gradient-to-r from-[#9b631d] to-[#b87c2b] text-white shadow-sm"
                  : "text-slate-600 hover:bg-[#faf4ea] hover:text-[#845214]"
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span>Reports</span>
            </button>

            {/* 8. Admin Master Control (Only for Admin) */}
            {currentUser?.role === "admin" && (
              <button
                onClick={() => {
                  setActiveTab("admin");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition text-left cursor-pointer ${
                  activeTab === "admin"
                    ? "bg-gradient-to-r from-[#0d1e3d] to-[#1c3563] text-amber-300 shadow-md border border-amber-500/40"
                    : "text-slate-700 hover:bg-[#faf4ea] hover:text-[#845214]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Shield className="h-4 w-4 text-amber-500" />
                  <span>Admin Control</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-amber-500/20 text-[#845214] border border-amber-500/30">
                  MASTER
                </span>
              </button>
            )}

            {/* 9. 1-Click Offline Backup Export */}
            <button
              onClick={handleDownloadBackup}
              disabled={isExportingBackup}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition text-left cursor-pointer text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 border border-dashed border-[#e6d5bf] mt-2 group"
              title="Download complete offline backup file to your computer"
            >
              <div className="flex items-center gap-3">
                <Download className="h-4 w-4 text-emerald-600 group-hover:animate-bounce" />
                <span className="font-semibold text-emerald-900">Backup Download</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800 border border-emerald-300/40">
                1-CLICK
              </span>
            </button>
          </nav>
        </div>

        {/* Sidebar Bottom Decorative Ring Illustration (From Image 1) */}
        <div className="hidden md:block p-3">
          <div className="relative rounded-2xl overflow-hidden p-3 bg-gradient-to-b from-[#fbf5eb]/60 to-[#fdf8f0] border border-[#f0e3d2]">
            <JewelleryRingsArtwork className="w-full h-24 object-contain opacity-90 drop-shadow-sm" />
            <div className="text-center mt-1">
              <p className="text-[10px] font-serif font-black text-[#875518] uppercase tracking-wider">
                Raghav Jewellers
              </p>
              <p className="text-[9px] text-slate-500 font-medium">Panipat • Hallmark Gold 916</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* MAIN WRAPPER                                             */}
      {/* ======================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* ======================================================== */}
        {/* TOP APP BAR (EXACT MATCH TO IMAGE 1)                     */}
        {/* ======================================================== */}
        <header className="no-print sticky top-0 z-20 bg-[#fffdfa]/95 backdrop-blur-sm border-b border-[#ebdcc9] px-4 sm:px-8 py-3 flex items-center justify-between gap-4 shadow-2xs">
          {/* Left Title with Gold Icon Badge */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#faedd8] border border-[#f3d7af] text-[#9b631d] flex items-center justify-center shrink-0 shadow-2xs">
              {activeTab === "designs" ? (
                <Sparkles className="h-5 w-5" />
              ) : activeTab === "admin" ? (
                <Shield className="h-5 w-5 text-amber-800" />
              ) : (
                <CreditCard className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight text-slate-900 leading-none">
                {activeTab === "billing" && "Customer Billing"}
                {activeTab === "active_orders" && "Active Bookings"}
                {activeTab === "completed_bills" && "Completed Bills"}
                {activeTab === "customers" && "Customer History Directory"}
                {activeTab === "designs" && "Jewellery Designs Catalog"}
                {activeTab === "dashboard" && "Dashboard & Overview"}
                {activeTab === "reports" && "Financial Reports"}
                {activeTab === "admin" && "Admin Master Control & Audit Logs"}
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5 hidden xs:block">
                {activeTab === "admin"
                  ? "Real-time user sessions, single-device access tracking & permanent deletion audit trail."
                  : activeTab === "designs"
                  ? "Browse and showcase jewellery designs across 7 categories or upload new styles."
                  : "Create a new jewellery order, manage items, payments and generate bill."}
              </p>
            </div>
          </div>

          {/* Right Section: Search Bar, Notifications, User Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Bar (From Image 1) */}
            <div className="relative w-44 sm:w-64 hidden sm:block">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  setCustomerSearchQuery(e.target.value);
                }}
                placeholder="Search customer, booking no. ..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#e2d5c3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b] placeholder:text-slate-400 shadow-2xs"
              />
            </div>

            {/* Notification Bell */}
            <button
              type="button"
              onClick={() => setActiveTab("active_orders")}
              className="relative p-2 rounded-xl bg-white border border-[#e2d5c3] text-slate-600 hover:bg-[#faf4ea] transition shadow-2xs cursor-pointer"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
            </button>

            {/* User Profile Pill & Logout Button */}
            {currentUser && (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#fbf5eb] border border-[#e8d7c2] rounded-xl text-xs shadow-2xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-bold text-slate-800 max-w-[120px] truncate">{currentUser.name}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      currentUser.role === "admin"
                        ? "bg-indigo-600 text-white"
                        : "bg-amber-500/20 text-[#8b5516]"
                    }`}
                  >
                    {currentUser.role === "admin"
                      ? "MASTER ADMIN"
                      : currentUser.role === "staff"
                      ? "SHOP OWNER"
                      : currentUser.role}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition text-xs font-semibold shadow-2xs cursor-pointer"
                  title="Sign Out of this device"
                >
                  <LogOut className="h-3.5 w-3.5 text-rose-600" />
                  <span className="hidden xs:inline">Logout</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* ======================================================== */}
        {/* MAIN BODY AREA                                           */}
        {/* ======================================================== */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto">
          {/* ======================================================== */}
          {/* TAB 1: CUSTOMER BILLING (IMAGE 1 LAYOUT)                 */}
          {/* ======================================================== */}
          {activeTab === "billing" && (
            <form onSubmit={handleSaveOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* ================= LEFT / CENTER COLUMN (8 COLS) ================= */}
              <div className="lg:col-span-8 space-y-5">
                {/* 1. CUSTOMER DETAILS CARD */}
                <div className="bg-[#fffdfa] border border-[#ebdcc9] rounded-2xl p-4 sm:p-5 shadow-xs">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#f0e3d2]">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-[#faedd8] text-[#9b631d] flex items-center justify-center font-bold text-xs">
                        <User className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 tracking-wide">
                        Customer Details
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[#ded0bf] text-xs font-semibold text-slate-600 hover:bg-[#faf4ea] transition cursor-pointer shadow-2xs"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Clear Form</span>
                    </button>
                  </div>

                  {/* Returning Customer Notification */}
                  {pastCustomerOrders.length > 0 && (
                    <div className="mb-3 p-2 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                      <span className="text-emerald-800 font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>Returning Customer ({pastCustomerOrders.length} Past Purchases Found)</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowHistoryModal(true)}
                        className="text-emerald-800 hover:text-emerald-950 font-bold underline cursor-pointer"
                      >
                        View History →
                      </button>
                    </div>
                  )}

                  {/* 5 Inputs in 1 Row (Responsive Grid with Delivery Date) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                    {/* Phone No */}
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-bold text-slate-700">
                          Phone No. <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[10px] font-mono text-slate-400">
                          {phone.length}/10 digits
                        </span>
                      </div>
                      <div className="relative">
                        <Phone className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="tel"
                          value={phone}
                          maxLength={10}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                          placeholder="Enter phone number"
                          className="w-full pl-8 pr-3 py-2 text-xs font-medium bg-white border border-[#e2d5c3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                          required
                        />
                      </div>
                    </div>

                    {/* Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Enter customer name"
                          className="w-full pl-8 pr-3 py-2 text-xs font-medium bg-white border border-[#e2d5c3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                          required
                        />
                      </div>
                    </div>

                    {/* WhatsApp No */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        WhatsApp No.
                      </label>
                      <div className="relative">
                        <MessageSquare className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="tel"
                          value={whatsappNo}
                          maxLength={10}
                          onChange={(e) => setWhatsappNo(e.target.value.replace(/\D/g, "").slice(0, 10))}
                          placeholder="Enter WhatsApp no."
                          className="w-full pl-8 pr-3 py-2 text-xs font-medium bg-white border border-[#e2d5c3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                        />
                      </div>
                    </div>

                    {/* Delivery Date */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Delivery Date
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="date"
                          value={deliveryDate}
                          onChange={(e) => setDeliveryDate(e.target.value)}
                          className="w-full pl-8 pr-2 py-2 text-xs font-medium bg-white border border-[#e2d5c3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                        />
                      </div>
                    </div>

                    {/* Details */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Details
                      </label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={details}
                          onChange={(e) => setDetails(e.target.value)}
                          placeholder="Add remarks / details"
                          className="w-full pl-8 pr-3 py-2 text-xs font-medium bg-white border border-[#e2d5c3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. PRODUCT DETAILS CARD (TABLE & ATTACHMENTS - IMAGE 1) */}
                <div className="bg-[#fffdfa] border border-[#ebdcc9] rounded-2xl p-4 sm:p-5 shadow-xs">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#f0e3d2]">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-[#faedd8] text-[#9b631d] flex items-center justify-center font-bold text-xs">
                        <Gem className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 tracking-wide">
                        Product Details
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddProduct}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#b3792b] hover:bg-[#9a641f] text-white rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Product</span>
                    </button>
                  </div>

                  {/* Responsive Table Layout Matching Image 1 */}
                  <div className="w-full overflow-x-auto rounded-xl border border-[#ebdcc9] bg-white">
                    <table className="w-full min-w-[720px] text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#fcf7ee] text-slate-700 border-b border-[#ebdcc9] font-bold">
                          <th className="p-2.5 text-center w-8">#</th>
                          <th className="p-2.5 text-left">Product Name <span className="text-rose-500">*</span></th>
                          <th className="p-2.5 text-center w-20">Weight *</th>
                          <th className="p-2.5 text-center w-20">Size</th>
                          <th className="p-2.5 text-center w-36">Quality</th>
                          <th className="p-2.5 text-center w-24">Labour (%)</th>
                          <th className="p-2.5 text-center w-24">Total Gold</th>
                          <th className="p-2.5 text-center w-28">Rate *</th>
                          <th className="p-2.5 text-center w-28">Total Amount</th>
                          <th className="p-2.5 text-center w-16">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ebdcc9]/60">
                        {products.map((item, idx) => {
                          const calc = getProductCalculations(item);
                          return (
                            <tr key={item.id} className="hover:bg-[#fbf7f0]/50 transition">
                              {/* Row # */}
                              <td className="p-2 text-center font-bold text-slate-500">
                                {idx + 1}
                              </td>

                              {/* Product Name */}
                              <td className="p-2">
                                <input
                                  type="text"
                                  value={item.productName}
                                  onChange={(e) => handleUpdateProduct(idx, "productName", e.target.value)}
                                  placeholder="e.g. Ring, Chain"
                                  className="w-full px-2.5 py-1.5 bg-slate-50/70 border border-[#ded0bf] rounded-lg text-xs font-semibold focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#ba7c2b]"
                                  required
                                />
                              </td>

                              {/* Net Weight */}
                              <td className="p-2">
                                <input
                                  type="number"
                                  step="any"
                                  value={item.weight}
                                  onChange={(e) =>
                                    handleUpdateProduct(idx, "weight", e.target.value === "" ? "" : Number(e.target.value))
                                  }
                                  placeholder="0.00"
                                  className="w-full px-2 py-1.5 text-center font-mono font-bold bg-slate-50/70 border border-[#ded0bf] rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#ba7c2b]"
                                  required
                                />
                              </td>

                              {/* Size */}
                              <td className="p-2">
                                <input
                                  type="text"
                                  value={item.size || ""}
                                  onChange={(e) => handleUpdateProduct(idx, "size", e.target.value)}
                                  placeholder="Size"
                                  className="w-full px-2 py-1.5 text-center font-semibold bg-slate-50/70 border border-[#ded0bf] rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#ba7c2b]"
                                />
                              </td>

                              {/* Quality / Purity Dropdown */}
                              <td className="p-2">
                                <select
                                  value={item.quality}
                                  onChange={(e) => handleUpdateProduct(idx, "quality", e.target.value)}
                                  className="w-full px-2 py-1.5 text-xs font-semibold bg-slate-50/70 border border-[#ded0bf] rounded-lg focus:bg-white focus:outline-none"
                                >
                                  <option value="22K (916 BIS)">22K (916 BIS)</option>
                                  <option value="24K (999 Purity)">24K (999 Purity)</option>
                                  <option value="18K (750 BIS)">18K (750 BIS)</option>
                                  <option value="14K (585 BIS)">14K (585 BIS)</option>
                                  <option value="Silver (925)">Silver (925)</option>
                                </select>
                              </td>

                              {/* Labour Cost (%) */}
                              <td className="p-2">
                                <input
                                  type="number"
                                  step="any"
                                  value={item.labourCost}
                                  onChange={(e) =>
                                    handleUpdateProduct(idx, "labourCost", e.target.value === "" ? "" : Number(e.target.value))
                                  }
                                  placeholder="0 %"
                                  className="w-full px-2 py-1.5 text-center font-mono bg-slate-50/70 border border-[#ded0bf] rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#ba7c2b]"
                                />
                              </td>

                              {/* Total Gold (Highlighted Soft Yellow Pill) */}
                              <td className="p-2 text-center">
                                <span className="inline-block w-full px-2 py-1.5 bg-[#fef7e7] border border-[#fae5b9] rounded-lg text-[#784f18] font-mono font-black text-xs">
                                  {calc.totalGold > 0 ? calc.totalGold.toFixed(3) : "0.000"}
                                </span>
                                {calc.labourGold > 0 && (
                                  <span className="block text-[10px] text-[#9b631d] font-semibold mt-0.5">
                                    +{calc.labourGold.toFixed(3)}g
                                  </span>
                                )}
                              </td>

                              {/* Rate */}
                              <td className="p-2">
                                <input
                                  type="number"
                                  value={item.rate}
                                  onChange={(e) =>
                                    handleUpdateProduct(idx, "rate", e.target.value === "" ? "" : Number(e.target.value))
                                  }
                                  placeholder="Rate ₹"
                                  className="w-full px-2 py-1.5 text-center font-mono font-bold bg-slate-50/70 border border-[#ded0bf] rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#ba7c2b]"
                                  required
                                />
                              </td>

                              {/* Total Amount (Highlighted Soft Yellow Pill) */}
                              <td className="p-2 text-right">
                                <span className="inline-block w-full px-2 py-1.5 bg-[#fef7e7] border border-[#fae5b9] rounded-lg text-[#784f18] font-mono font-black text-xs text-right">
                                  ₹ {calc.amount.toLocaleString("en-IN")}
                                </span>
                              </td>

                              {/* Actions: View Design Photo / Delete */}
                              <td className="p-2 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  {item.designImage ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewingDesign({
                                          url: item.designImage!,
                                          name: item.designName || `${item.productName} Design`,
                                          type: item.designType || "image",
                                          productName: item.productName,
                                        })
                                      }
                                      className="p-1 text-amber-700 hover:text-amber-900 hover:bg-amber-100 rounded-lg transition cursor-pointer"
                                      title="View Attached Design"
                                    >
                                      <Eye className="h-4 w-4" />
                                    </button>
                                  ) : null}

                                  {products.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveProduct(item.id)}
                                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                      title="Remove Item"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Attachment Bar Directly Below Table (From Image 1) */}
                  <div className="mt-3.5 p-3 rounded-xl bg-[#fcf8f1] border border-[#ebdcc9] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#845214] flex items-center gap-1.5">
                        <Plus className="h-3.5 w-3.5 text-[#9b631d]" />
                        <span>Add Attachments:</span>
                      </span>

                      {/* 1. Camera Capture Button */}
                      <button
                        type="button"
                        onClick={() => cameraInputRef.current?.click()}
                        disabled={isUploadingOrderFile}
                        className="px-3 py-1.5 bg-white hover:bg-[#faedd8] border border-[#ded0bf] text-slate-800 rounded-xl font-bold flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
                      >
                        <Camera className="h-3.5 w-3.5 text-amber-700" />
                        <span>Capture Photo</span>
                      </button>

                      {/* 2. Gallery Button */}
                      <button
                        type="button"
                        onClick={() => galleryInputRef.current?.click()}
                        disabled={isUploadingOrderFile}
                        className="px-3 py-1.5 bg-white hover:bg-[#faedd8] border border-[#ded0bf] text-slate-800 rounded-xl font-bold flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
                      >
                        <ImageIcon className="h-3.5 w-3.5 text-amber-700" />
                        <span>Gallery</span>
                      </button>

                      {/* 3. PDF Button */}
                      <button
                        type="button"
                        onClick={() => pdfInputRef.current?.click()}
                        disabled={isUploadingOrderFile}
                        className="px-3 py-1.5 bg-white hover:bg-[#faedd8] border border-[#ded0bf] text-slate-800 rounded-xl font-bold flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5 text-rose-600" />
                        <span>PDF</span>
                      </button>

                      <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
                        + Add Design / Sketch / Document
                      </span>
                    </div>

                    {isUploadingOrderFile && (
                      <div className="flex items-center gap-1.5 text-amber-800 font-bold text-xs animate-pulse">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Uploading...</span>
                      </div>
                    )}
                  </div>

                  {/* Attached Design Badges Preview */}
                  {orderAttachments.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {orderAttachments.map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center gap-2 bg-emerald-50 border border-emerald-300 rounded-lg px-2.5 py-1 text-xs text-emerald-900"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="font-bold truncate max-w-[140px]">{att.name}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewingDesign({
                                url: att.url,
                                name: att.name,
                                type: att.type,
                              })
                            }
                            className="text-emerald-800 underline font-bold cursor-pointer text-[11px]"
                          >
                            View
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3. PAYMENT DETAILS CARD (EXACT MATCH TO IMAGE 1) */}
                <div className="bg-[#fffdfa] border border-[#ebdcc9] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#f0e3d2]">
                    <div className="h-7 w-7 rounded-lg bg-[#faedd8] text-[#9b631d] flex items-center justify-center font-bold text-xs">
                      <CreditCard className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 tracking-wide">
                      Payment Details
                    </h3>
                  </div>

                  {/* Row 1: Total Amount | Discount (%) | Total Amount After Discount */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    {/* Total Amount Card */}
                    <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-2 text-slate-500 text-xs font-bold mb-1">
                        <Layers className="h-3.5 w-3.5 text-slate-400" />
                        <span>Total Amount</span>
                      </div>
                      <span className="text-base sm:text-lg font-black text-slate-900 font-mono">
                        ₹ {totalAmount.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* Discount Input (In Direct Rupees) */}
                    <div>
                      <div className="flex items-center gap-1.5 text-slate-700 text-xs font-bold mb-1">
                        <Tag className="h-3.5 w-3.5 text-amber-600" />
                        <label>Discount (₹)</label>
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-sm font-bold text-slate-400">₹</span>
                        <input
                          type="number"
                          min="0"
                          max={totalAmount || undefined}
                          value={discountAmount}
                          onChange={(e) => {
                            const val = e.target.value === "" ? "" : Number(e.target.value);
                            if (typeof val === "number" && totalAmount > 0 && val > totalAmount) {
                              alert(`Discount cannot exceed Total Amount of ₹${totalAmount.toLocaleString("en-IN")}.`);
                              setDiscountAmount(totalAmount);
                              return;
                            }
                            setDiscountAmount(val);
                          }}
                          placeholder="0"
                          className="w-full pl-7 pr-3 py-2 text-sm font-bold bg-white border border-[#ded0bf] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                        />
                      </div>
                    </div>

                    {/* Total Amount After Discount (Soft Green Card) */}
                    <div className="bg-[#edf9f2] p-3 rounded-xl border border-[#c6ecd6]">
                      <div className="flex items-center gap-1.5 text-[#1b7a43] text-xs font-bold mb-1">
                        <Layers className="h-3.5 w-3.5 text-[#1b7a43]" />
                        <span>Total Amount After Discount</span>
                      </div>
                      <span className="text-base sm:text-lg font-black text-[#1b7a43] font-mono">
                        ₹ {totalAfterDiscount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  {/* Row 2: Advance Amount | Remaining Balance | Payment Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    {/* Advance Amount Input */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                          <span className="font-mono text-amber-700 font-bold">₹</span>
                          <span>Advance Amount</span>
                        </label>
                        {totalAfterDiscount > 0 && (
                          <button
                            type="button"
                            onClick={() => setAdvanceAmount(totalAfterDiscount)}
                            className="text-[10px] text-amber-800 hover:text-amber-950 font-bold underline cursor-pointer"
                          >
                            Fill Full
                          </button>
                        )}
                      </div>
                      <input
                        type="number"
                        value={advanceAmount}
                        max={totalAfterDiscount || undefined}
                        onChange={(e) => {
                          const val = e.target.value === "" ? "" : Number(e.target.value);
                          if (typeof val === "number" && totalAfterDiscount > 0 && val > totalAfterDiscount) {
                            alert(
                              `Payment Error: Amount received (₹${val.toLocaleString(
                                "en-IN"
                              )}) cannot exceed Total Bill Amount of ₹${totalAfterDiscount.toLocaleString(
                                "en-IN"
                              )}.\n\nAmount has been adjusted to full bill total.`
                            );
                            setAdvanceAmount(totalAfterDiscount);
                            return;
                          }
                          setAdvanceAmount(val);
                        }}
                        placeholder="0"
                        className="w-full px-3 py-2 text-sm font-bold bg-white border border-[#ded0bf] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                      />
                    </div>

                    {/* Remaining Balance (Soft Red Highlight Card from Image 1) */}
                    <div className="bg-[#fff2f0] p-3 rounded-xl border border-[#ffdcd6]">
                      <div className="flex items-center gap-1.5 text-[#cf382b] text-xs font-bold mb-1">
                        <Clock className="h-3.5 w-3.5 text-[#cf382b]" />
                        <span>Remaining Balance</span>
                      </div>
                      <span className="text-base sm:text-lg font-black text-[#cf382b] font-mono">
                        ₹ {billAmount.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* Payment Type */}
                    <div>
                      <div className="flex items-center gap-1.5 text-slate-700 text-xs font-bold mb-1">
                        <CreditCard className="h-3.5 w-3.5 text-slate-500" />
                        <label>Payment Type</label>
                      </div>
                      <select
                        value={paymentType}
                        onChange={(e) => setPaymentType(e.target.value as "Cash" | "Online")}
                        className="w-full px-3 py-2 text-xs sm:text-sm font-bold bg-white border border-[#ded0bf] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                      >
                        <option value="Cash">Cash</option>
                        <option value="Online">Online (UPI / Bank)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* ================= RIGHT COLUMN: ORDER SUMMARY SIDEBAR (4 COLS) ================= */}
              <div className="lg:col-span-4 space-y-4 sticky top-20">
                {/* Order Summary Luxury Card (From Image 1) */}
                <div className="bg-[#fffdfa] border border-[#ebdcc9] rounded-2xl p-5 shadow-xs space-y-4">
                  {/* Top Wedding Rings Luxury Header */}
                  <div className="relative rounded-xl overflow-hidden pb-3 border-b border-[#ebdcc9] text-center">
                    <JewelleryRingsArtwork className="w-full h-28 object-contain" />
                    <h4 className="font-serif font-black text-sm tracking-widest text-[#1b150e] uppercase mt-1">
                      Raghav Jewellers
                    </h4>
                    <div className="flex items-center justify-center gap-2 mt-1">
                      <div className="h-px w-10 bg-[#dfa742]/40" />
                      <Sparkles className="h-3 w-3 text-[#dfa742]" />
                      <div className="h-px w-10 bg-[#dfa742]/40" />
                    </div>
                  </div>

                  {/* Order Summary Title with Scales Icon */}
                  <div className="flex items-center gap-2 pb-1">
                    <Scale className="h-4 w-4 text-[#9b631d]" />
                    <h3 className="text-sm font-bold text-slate-900 tracking-wide">
                      Order Summary
                    </h3>
                  </div>

                  {/* Summary Breakdown Rows */}
                  <div className="space-y-2.5 text-xs">
                    {/* Total Amount */}
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <ShoppingBag className="h-3.5 w-3.5 text-slate-400" />
                        <span>Total Amount</span>
                      </span>
                      <span className="font-mono font-bold text-slate-800">
                        ₹ {totalAmount.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* Discount */}
                    <div className="flex items-center justify-between text-emerald-700">
                      <span className="flex items-center gap-1.5">
                        <Tag className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Discount (₹)</span>
                      </span>
                      <span className="font-mono font-bold">
                        - ₹ {numDiscount.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* Amount After Discount */}
                    <div className="flex items-center justify-between text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <Receipt className="h-3.5 w-3.5 text-slate-400" />
                        <span>Amount After Discount</span>
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        ₹ {totalAfterDiscount.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* Total Paid So Far */}
                    <div className="flex items-center justify-between text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                        <span>Total Paid So Far</span>
                      </span>
                      <span className="font-mono font-bold text-emerald-800">
                        ₹ {numAdvance.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* Remaining Balance to Pay (Gold Highlighted Box from Image 1) */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#fdf5e3] border border-[#f5dcaf] font-bold text-slate-900">
                      <span className="flex items-center gap-1.5 text-xs text-[#7d4e16]">
                        <Scale className="h-4 w-4 text-[#9b631d]" />
                        <span>Remaining Balance to Pay</span>
                      </span>
                      <span className="font-mono text-sm font-black text-[#7d4e16]">
                        ₹ {billAmount.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-slate-500 font-medium">Status</span>
                      {billAmount === 0 ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                          Delivered & Paid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                          <span className="h-2 w-2 rounded-full bg-blue-600" />
                          Payment in Progress
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Terms & Conditions Box (From Image 1) */}
                  <div className="pt-3 border-t border-[#ebdcc9] space-y-1.5 text-[11px] text-slate-600">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <FileText className="h-3.5 w-3.5 text-[#9b631d]" />
                      <span>Terms & Conditions</span>
                    </div>
                    <ul className="list-disc list-inside space-y-1 pl-1 text-[11px] text-slate-500">
                      <li>Jewellery items will only be delivered upon 100% payment clearance.</li>
                      <li>Hallmark certified purity guaranteed.</li>
                    </ul>
                    <div className="flex items-center justify-center gap-2 pt-1 opacity-40">
                      <div className="h-px w-8 bg-[#dfa742]" />
                      <Sparkles className="h-2.5 w-2.5 text-[#dfa742]" />
                      <div className="h-px w-8 bg-[#dfa742]" />
                    </div>
                  </div>

                  {/* Big Primary Action Button (From Image 1) */}
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-[#945f1d] via-[#a87028] to-[#b88034] hover:from-[#845214] hover:to-[#a76f25] active:scale-98 transition shadow-lg shadow-[#a87028]/25 cursor-pointer"
                  >
                    {billAmount === 0 ? (
                      <>
                        <Printer className="h-4 w-4" />
                        <span>Deliver Jewellery & Print Final Bill</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-4 w-4" />
                        <span>Book Order & Print Advance Slip</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* ======================================================== */}
          {/* TAB 2: ACTIVE BOOKINGS                                   */}
          {/* ======================================================== */}
          {activeTab === "active_orders" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Active Bookings</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Orders currently in progress. Collect installments and deliver once 100% cleared.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("billing")}
                  className="bg-[#b3792b] hover:bg-[#9a641f] text-white px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  + New Booking
                </button>
              </div>

              {activeOrders.length === 0 ? (
                <div className="bg-white border border-[#ebdcc9] rounded-2xl p-12 text-center text-slate-400">
                  <Clock className="h-12 w-12 mx-auto mb-2 opacity-50 text-amber-600" />
                  <p className="text-base font-bold text-slate-700">No active bookings right now</p>
                  <p className="text-xs text-slate-400 mt-1">All orders are cleared and delivered!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5">
                  {activeOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-[#fffdfa] border border-[#ebdcc9] rounded-2xl p-4 sm:p-5 shadow-xs hover:border-[#dfa742] transition"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-slate-900 text-sm sm:text-base">
                              {ord.customerName}
                            </span>
                            <span className="text-xs text-slate-500">({ord.phone})</span>
                            <span className="font-mono text-xs font-bold bg-[#fcf5e8] text-[#875518] px-2.5 py-0.5 rounded-lg border border-[#f5dcaf]">
                              {ord.orderNo}
                            </span>
                            <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              ● Payment In Progress
                            </span>
                          </div>

                          <p className="text-xs text-slate-600 font-medium mt-1">
                            Items:{" "}
                            <strong>
                              {ord.products.map((p) => `${p.productName} (${p.weight}g)`).join(", ")}
                            </strong>{" "}
                            • Booked: {ord.date}
                          </p>

                          <div className="flex items-center gap-3 text-xs mt-1.5 flex-wrap">
                            <span className="text-slate-500">
                              Total: <strong>₹{ord.totalAfterDiscount.toLocaleString("en-IN")}</strong>
                            </span>
                            <span className="text-emerald-700 font-bold">
                              Paid: ₹{ord.totalPaid.toLocaleString("en-IN")}
                            </span>
                            <span className="text-[#cf382b] font-black font-mono">
                              Remaining: ₹{ord.balanceAmount.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setViewingOrderDetails(ord)}
                            className="bg-[#a87028] hover:bg-[#8c5a1a] text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Open Order</span>
                          </button>

                          {ord.balanceAmount > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setPaymentModalOrder(ord);
                                setNewPaymentAmount("");
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-xs cursor-pointer"
                            >
                              + Add Payment
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setPrintType("BOOKING_SLIP");
                              setCurrentPrintBill(ord);
                            }}
                            className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                          >
                            Slip
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenWhatsAppModal(ord, false)}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 p-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                            title="Share on WhatsApp"
                          >
                            <Share2 className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(ord.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: COMPLETED BILLS                                   */}
          {/* ======================================================== */}
          {activeTab === "completed_bills" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Completed Bills</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Orders delivered & 100% cleared. Full invoices and customer designs archived permanently.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("billing")}
                  className="bg-[#b3792b] hover:bg-[#9a641f] text-white px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  + New Billing
                </button>
              </div>

              {completedBills.length === 0 ? (
                <div className="bg-white border border-[#ebdcc9] rounded-2xl p-12 text-center text-slate-400">
                  <PackageCheck className="h-12 w-12 mx-auto mb-2 opacity-50 text-emerald-600" />
                  <p className="text-base font-bold text-slate-700">No completed bills yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5">
                  {completedBills.map((b) => (
                    <div
                      key={b.id}
                      className="bg-[#fffdfa] border border-[#ebdcc9] rounded-2xl p-4 sm:p-5 shadow-xs hover:border-[#dfa742] transition"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-slate-900 text-sm sm:text-base">
                              {b.customerName}
                            </span>
                            <span className="text-xs text-slate-500">({b.phone})</span>
                            <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded-lg border border-slate-200">
                              {b.orderNo}
                            </span>
                            <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              ✓ Delivered & Fully Paid
                            </span>
                          </div>

                          <p className="text-xs text-slate-600 font-medium mt-1">
                            Items:{" "}
                            <strong>
                              {b.products.map((p) => `${p.productName} (${p.weight}g)`).join(", ")}
                            </strong>{" "}
                            • Delivered: {b.deliveredDate || b.date}
                          </p>

                          <div className="flex items-center gap-3 text-xs mt-1.5">
                            <span className="text-slate-500">
                              Invoice Total: <strong>₹{b.totalAfterDiscount.toLocaleString("en-IN")}</strong>
                            </span>
                            <span className="text-emerald-700 font-bold">
                              Paid: ₹{b.totalPaid.toLocaleString("en-IN")} (100% Cleared)
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setViewingOrderDetails(b)}
                            className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-2xs cursor-pointer flex items-center gap-1"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Open Bill</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setPrintType("FINAL_INVOICE");
                              setCurrentPrintBill(b);
                            }}
                            className="bg-[#b3792b] hover:bg-[#9a641f] text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1"
                          >
                            <Printer className="h-3.5 w-3.5" />
                            <span>Print Bill</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenWhatsAppModal(b, true)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                            <span>WhatsApp</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(b.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 4: CUSTOMER HISTORY                                  */}
          {/* ======================================================== */}
          {activeTab === "customers" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Customer History</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Complete customer purchase history, past designs, and repeat purchase records.
                  </p>
                </div>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={customerSearchQuery}
                    onChange={(e) => setCustomerSearchQuery(e.target.value)}
                    placeholder="Search name or phone..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#e2d5c3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                  />
                </div>
              </div>

              {customersDirectory.length === 0 ? (
                <div className="bg-white border border-[#ebdcc9] rounded-2xl p-12 text-center text-slate-400">
                  <User className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p className="text-base font-bold text-slate-700">No customers found</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {customersDirectory.map((c, idx) => (
                    <div
                      key={idx}
                      className="bg-[#fffdfa] border border-[#ebdcc9] rounded-2xl p-4 shadow-xs hover:border-[#dfa742] transition flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <strong className="text-base font-extrabold text-slate-900">{c.name}</strong>
                          <span className="text-[10px] bg-[#fbf5eb] text-[#875518] border border-[#f5dcaf] font-bold px-2 py-0.5 rounded-full">
                            {c.orderCount} Orders
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 font-mono">📞 {c.phone}</p>
                        {c.details && <p className="text-xs text-slate-500 italic">Notes: {c.details}</p>}
                        <div className="pt-2 border-t border-[#ebdcc9] flex justify-between text-xs">
                          <span className="text-slate-500">Lifetime Purchases:</span>
                          <span className="font-mono font-bold text-emerald-800">
                            ₹{c.totalSpent.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedCustomerHistory({
                            name: c.name,
                            phone: c.phone,
                            orders: c.allOrders,
                          })
                        }
                        className="mt-3 w-full py-1.5 bg-[#faedd8] hover:bg-[#f3dcb8] text-[#875518] rounded-xl text-xs font-bold transition cursor-pointer"
                      >
                        View Full History ({c.allOrders.length})
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 5: DASHBOARD                                         */}
          {/* ======================================================== */}
          {activeTab === "dashboard" && (
            <div className="space-y-5">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Dashboard Overview</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#fffdfa] border border-[#ebdcc9] p-4 rounded-2xl shadow-xs">
                  <span className="text-xs text-slate-500 font-bold block uppercase">Total Lifetime Sales</span>
                  <span className="text-xl font-black text-slate-900 font-mono mt-1 block">
                    ₹ {grandSalesTotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="bg-[#edf9f2] border border-[#c6ecd6] p-4 rounded-2xl shadow-xs">
                  <span className="text-xs text-emerald-800 font-bold block uppercase">Total Cash Collected</span>
                  <span className="text-xl font-black text-emerald-900 font-mono mt-1 block">
                    ₹ {grandCollectedTotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="bg-[#fff2f0] border border-[#ffdcd6] p-4 rounded-2xl shadow-xs">
                  <span className="text-xs text-rose-700 font-bold block uppercase">Pending Balance</span>
                  <span className="text-xl font-black text-rose-800 font-mono mt-1 block">
                    ₹ {grandOutstandingTotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="bg-[#fef9ee] border border-[#fae5b9] p-4 rounded-2xl shadow-xs">
                  <span className="text-xs text-[#875518] font-bold block uppercase">Active Bookings</span>
                  <span className="text-xl font-black text-[#875518] font-mono mt-1 block">
                    {activeOrders.length} Orders
                  </span>
                </div>
              </div>

              <div className="p-6 bg-white border border-[#ebdcc9] rounded-2xl flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Ready to create a new jewellery order?</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Quickly create booking, attach customer selected design and generate slip.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("billing")}
                  className="bg-gradient-to-r from-[#945f1d] to-[#b88034] text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-md cursor-pointer"
                >
                  Go to Billing Form →
                </button>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 6: DESIGNS CATALOG (7 CATEGORIES + UPLOAD)           */}
          {/* ======================================================== */}
          {activeTab === "designs" && (
            <div className="space-y-5">
              {/* Top Header Card */}
              <div className="bg-[#fffdfa] border border-[#ebdcc9] rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-xl bg-[#faedd8] border border-[#f3d7af] text-[#9b631d] flex items-center justify-center font-bold text-sm">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      Jewellery Designs Catalog
                    </h2>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#fdf2df] text-[#875518] font-bold border border-[#f5dcaf]">
                      {catalogDesigns.length} Designs
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Explore curated jewellery collections across 7 categories or upload new designs to showcase to customers.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setUploadCategory("Ring");
                      setIsUploadDesignModalOpen(true);
                    }}
                    className="flex items-center gap-2 bg-gradient-to-r from-[#945f1d] via-[#a87028] to-[#b88034] hover:from-[#845214] hover:to-[#a76f25] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-md shadow-[#a87028]/20 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>+ Upload New Design</span>
                  </button>
                </div>
              </div>

              {/* 7 Categories Filter Tabs + All */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {[
                  "All",
                  "Ring",
                  "Locket / Mangalsutra",
                  "Chain",
                  "Payal",
                  "Chutki",
                  "Tops",
                  "Kadda",
                ].map((cat) => {
                  const count =
                    cat === "All"
                      ? catalogDesigns.length
                      : catalogDesigns.filter((d) => d.category === cat).length;
                  const isSelected = selectedDesignCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedDesignCategory(cat)}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer shadow-2xs ${
                        isSelected
                          ? "bg-gradient-to-r from-[#9b631d] to-[#b87c2b] text-white shadow-sm"
                          : "bg-white border border-[#ebdcc9] text-slate-700 hover:bg-[#faf4ea] hover:text-[#845214]"
                      }`}
                    >
                      <span>{cat}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                          isSelected
                            ? "bg-white/25 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Design Cards Grid */}
              {(() => {
                const filtered = catalogDesigns.filter((d) => {
                  const matchesCategory =
                    selectedDesignCategory === "All" || d.category === selectedDesignCategory;
                  const matchesSearch =
                    !designSearchQuery ||
                    d.name.toLowerCase().includes(designSearchQuery.toLowerCase()) ||
                    d.category.toLowerCase().includes(designSearchQuery.toLowerCase()) ||
                    (d.notes && d.notes.toLowerCase().includes(designSearchQuery.toLowerCase()));
                  return matchesCategory && matchesSearch;
                });

                if (filtered.length === 0) {
                  return (
                    <div className="bg-white border-2 border-dashed border-[#ebdcc9] rounded-2xl p-12 text-center text-slate-400 space-y-3">
                      <div className="h-16 w-16 mx-auto rounded-full bg-[#fef7e7] border border-[#fae5b9] flex items-center justify-center text-[#9b631d]">
                        <Sparkles className="h-8 w-8" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-slate-800">
                          No designs in {selectedDesignCategory === "All" ? "catalog" : selectedDesignCategory} yet
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Upload custom jewellery photos or catalogue designs to showcase to customers.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedDesignCategory !== "All") {
                            setUploadCategory(selectedDesignCategory as DesignCategory);
                          }
                          setIsUploadDesignModalOpen(true);
                        }}
                        className="inline-flex items-center gap-2 bg-[#b3792b] hover:bg-[#9a641f] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer mt-2"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Upload {selectedDesignCategory === "All" ? "First" : selectedDesignCategory} Design</span>
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                    {filtered.map((design) => (
                      <div
                        key={design.id}
                        className="group bg-[#fffdfa] border border-[#ebdcc9] rounded-2xl overflow-hidden shadow-xs hover:border-[#dfa742] hover:shadow-md transition flex flex-col"
                      >
                        {/* Image Preview Box */}
                        <div
                          onClick={() =>
                            setPreviewingDesign({
                              url: design.imageUrl,
                              name: design.name,
                              type: "image",
                              productName: design.category,
                            })
                          }
                          className="relative aspect-4/3 bg-slate-100 overflow-hidden cursor-pointer"
                        >
                          <img
                            src={design.imageUrl}
                            alt={design.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 text-white text-xs font-bold">
                            <ZoomIn className="h-5 w-5" />
                            <span>Click to Zoom</span>
                          </div>
                          {/* Category Pill Tag */}
                          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-[#ffe7a3] font-bold text-[10px] tracking-wide border border-white/20">
                            {design.category}
                          </span>
                        </div>

                        {/* Card Body */}
                        <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                          <div>
                            <h4 className="font-extrabold text-sm text-slate-900 group-hover:text-[#9b631d] transition">
                              {design.name}
                            </h4>
                            {design.weightEstimate && (
                              <p className="text-[11px] font-mono font-bold text-amber-800 mt-0.5">
                                Est. Weight: {design.weightEstimate}
                              </p>
                            )}
                            {design.notes && (
                              <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">
                                {design.notes}
                              </p>
                            )}
                            <span className="text-[10px] text-slate-400 block mt-1">
                              Uploaded: {design.uploadedAt}
                            </span>
                          </div>

                          {/* Card Actions */}
                          <div className="pt-2 border-t border-[#f0e3d2] flex items-center justify-between gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleUseDesignInBill(design)}
                              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-[#faedd8] hover:bg-[#f3dcb8] text-[#875518] text-[11px] font-bold transition cursor-pointer"
                              title="Add this item directly into Customer Billing"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Use in Bill</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteCatalogDesign(design.id, design.name)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                              title="Remove from Catalog"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 7: REPORTS                                           */}
          {/* ======================================================== */}
          {activeTab === "reports" && (
            <div className="space-y-4">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Financial Reports & Summary</h2>
              <div className="bg-white border border-[#ebdcc9] p-6 rounded-2xl shadow-xs space-y-3">
                <div className="flex justify-between py-2 border-b border-slate-100 text-sm">
                  <span className="text-slate-600 font-medium">Total Orders Recorded:</span>
                  <strong className="font-mono">{orders.length}</strong>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100 text-sm">
                  <span className="text-slate-600 font-medium">Delivered / Completed Bills:</span>
                  <strong className="font-mono text-emerald-700">{completedBills.length}</strong>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100 text-sm">
                  <span className="text-slate-600 font-medium">Orders in Progress:</span>
                  <strong className="font-mono text-amber-700">{activeOrders.length}</strong>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100 text-sm">
                  <span className="text-slate-600 font-medium">Total Invoiced Amount:</span>
                  <strong className="font-mono text-base font-black">₹ {grandSalesTotal.toLocaleString("en-IN")}</strong>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100 text-sm">
                  <span className="text-slate-600 font-medium">Total Collections Received:</span>
                  <strong className="font-mono text-base font-black text-emerald-800">₹ {grandCollectedTotal.toLocaleString("en-IN")}</strong>
                </div>
                <div className="flex justify-between py-2 text-sm font-bold text-rose-800">
                  <span>Outstanding Customer Balance:</span>
                  <strong className="font-mono text-base font-black">₹ {grandOutstandingTotal.toLocaleString("en-IN")}</strong>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 8: ADMIN CONTROL & MASTER AUDIT LOGS                  */}
          {/* ======================================================== */}
          {activeTab === "admin" && currentUser?.role === "admin" && (
            <AdminPanel sessionToken={sessionToken || ""} currentUserId={currentUser?.id} />
          )}
        </main>
      </div>

      {/* ======================================================== */}
      {/* ORDER BOOKING SLIP / INVOICE MODAL (EXACT MATCH IMAGE 2) */}
      {/* ======================================================== */}
      {currentPrintBill && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/75 backdrop-blur-xs p-1.5 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-2 sm:p-4 shadow-2xl space-y-3 my-2 sm:my-6 border-2 sm:border-4 border-[#cfa257]">
            {/* Sticky Action Controls Header (Hidden in Print) */}
            <div className="no-print sticky top-0 z-20 bg-white/95 backdrop-blur-sm -mx-2 sm:-mx-4 -mt-2 sm:-mt-4 p-3 border-b border-[#ebdcc9] rounded-t-2xl flex flex-wrap items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPrintBill(null)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
                <span className="text-xs sm:text-sm font-extrabold text-slate-900 hidden xs:inline">
                  {printType === "FINAL_INVOICE" ? "Retail Invoice" : "Order Booking Slip"}
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                {/* View Design Photo Button */}
                {((currentPrintBill.designAttachments && currentPrintBill.designAttachments.length > 0) ||
                  currentPrintBill.products.some((p) => p.designImage)) && (
                  <button
                    type="button"
                    onClick={() => {
                      const prodWithDesign = currentPrintBill.products.find((p) => p.designImage);
                      if (prodWithDesign) {
                        setPreviewingDesign({
                          url: prodWithDesign.designImage!,
                          name: prodWithDesign.designName || `${currentPrintBill.customerName} - ${prodWithDesign.productName}`,
                          type: prodWithDesign.designType || "image",
                          productName: prodWithDesign.productName,
                          customerName: currentPrintBill.customerName,
                          orderNo: currentPrintBill.orderNo,
                        });
                      } else if (currentPrintBill.designAttachments && currentPrintBill.designAttachments.length > 0) {
                        const first = currentPrintBill.designAttachments[0];
                        setPreviewingDesign({
                          url: first.url,
                          name: first.name,
                          type: first.type,
                          customerName: currentPrintBill.customerName,
                          orderNo: currentPrintBill.orderNo,
                        });
                      }
                    }}
                    className="flex items-center gap-1 bg-[#faedd8] hover:bg-[#f3dcb8] text-[#875518] border border-[#f5dcaf] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold shadow-2xs transition cursor-pointer"
                    title="View Customer Design Reference"
                  >
                    <Camera className="h-3.5 w-3.5 text-amber-800" />
                    <span>View Design</span>
                  </button>
                )}

                {/* Save PDF */}
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(currentPrintBill, printType === "FINAL_INVOICE")}
                  disabled={isGeneratingPdf}
                  className="flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  {isGeneratingPdf ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                  <span>Save PDF</span>
                </button>

                {/* WhatsApp PDF */}
                <button
                  type="button"
                  onClick={() => handleOpenWhatsAppModal(currentPrintBill, printType === "FINAL_INVOICE")}
                  disabled={isGeneratingPdf}
                  className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  {isGeneratingPdf ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Share2 className="h-3.5 w-3.5" />}
                  <span>WhatsApp PDF</span>
                </button>

                {/* Print Now */}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1 bg-[#ba7c2b] hover:bg-[#9a641f] text-white px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print</span>
                </button>

                {/* Close */}
                <button
                  type="button"
                  onClick={() => setCurrentPrintBill(null)}
                  className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* ==================================================== */}
            {/* LUXURY ORDER BOOKING SLIP SHEET (MATCHING IMAGE 2)    */}
            {/* ==================================================== */}
            <div
              id="printable-bill"
              className="print-container relative overflow-hidden bg-white text-black p-3 sm:p-5 rounded-2xl font-sans text-xs border border-slate-200"
            >
              {/* 1. TOP ROYAL NAVY & GOLD HEADER (IMAGE 2) */}
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#07192b] via-[#0b2542] to-[#12365c] text-white p-4 sm:p-5 shadow-sm border border-[#dfa742]/40">
                {/* Subtle gold rings decoration tucked cleanly in corner without overlapping text */}
                <div className="absolute right-0 top-0 bottom-0 w-32 sm:w-44 pointer-events-none opacity-20 overflow-hidden flex items-center justify-end pr-2">
                  <JewelleryRingsArtwork className="w-full h-auto object-contain transform translate-x-4 scale-90" />
                </div>

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  {/* Brand Monogram & Name */}
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#120e0a] to-[#241a0d] border border-[#dfa742] flex items-center justify-center shrink-0 shadow-md">
                      <span className="font-serif font-black text-xl text-transparent bg-clip-text bg-gradient-to-br from-[#fff2be] via-[#dfa742] to-[#b3792b]">
                        RJ
                      </span>
                    </div>
                    <div>
                      <h1 className="font-serif font-black text-base sm:text-xl tracking-wider uppercase text-white leading-tight">
                        Raghav Jewellers
                      </h1>
                      <p className="text-[10px] sm:text-xs tracking-wider text-[#dfa742] font-semibold mt-0.5">
                        Gold ◆ Diamond ◆ Silver ◆ Custom Jewellery
                      </p>
                    </div>
                  </div>

                  {/* Top Right Slip Title & Order Info Badge (Clear, High Contrast, Clean Stacking) */}
                  <div className="flex flex-col items-start sm:items-end justify-center shrink-0 bg-[#051322]/85 sm:bg-transparent p-2 sm:p-0 rounded-xl border border-white/10 sm:border-0">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-gradient-to-r from-[#fae5b9] via-[#dfa742] to-[#b3792b] text-[#4a2b05] font-serif font-black text-[11px] sm:text-xs tracking-wider shadow-sm">
                      {printType === "FINAL_INVOICE" ? "FINAL RETAIL INVOICE" : "ORDER BOOKING SLIP"}
                    </span>
                    <div className="mt-1.5 space-y-0.5 text-[11px] sm:text-xs">
                      <p className="font-mono font-bold text-white flex items-center gap-1.5 sm:justify-end">
                        <Calendar className="h-3.5 w-3.5 text-[#dfa742]" />
                        <span>No: {currentPrintBill.orderNo}</span>
                      </p>
                      <p className="text-slate-200 flex items-center gap-1.5 sm:justify-end text-[10px] sm:text-[11px] font-mono">
                        <Clock className="h-3.5 w-3.5 text-[#dfa742]" />
                        <span>Date: {currentPrintBill.date}</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Address Subheader */}
                <div className="relative z-10 mt-3 pt-2.5 border-t border-white/15 flex items-center gap-3 text-[10px] sm:text-[11px] text-slate-300 flex-wrap">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#dfa742]" />
                    <span>Village Kurar, Panipat</span>
                  </span>
                  <span className="text-[#dfa742]">|</span>
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#dfa742]" />
                    <span>+91 86077 77477</span>
                  </span>
                </div>
              </div>

              {/* 2. CUSTOMER DETAILS BOX (IMAGE 2) */}
              <div className="mt-3 bg-[#fffbf5] border border-[#ebdcc9] rounded-2xl p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[#faedd8] border border-[#f3d7af] text-[#9b631d] flex items-center justify-center shrink-0">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase block">Customer Name:</span>
                    <strong className="text-sm sm:text-base font-extrabold text-slate-900 block leading-tight">
                      {currentPrintBill.customerName}
                    </strong>
                    {currentPrintBill.deliveryDate && (
                      <span className="text-[10px] text-amber-800 font-bold block mt-0.5">
                        Expected Delivery: {currentPrintBill.deliveryDate}
                      </span>
                    )}
                    {currentPrintBill.details && (
                      <span className="text-[10px] text-slate-500 block">{currentPrintBill.details}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:justify-end sm:border-l sm:border-[#ebdcc9] sm:pl-4">
                  <div className="h-9 w-9 rounded-xl bg-[#faedd8] border border-[#f3d7af] text-[#9b631d] flex items-center justify-center shrink-0">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase block">Contact No:</span>
                    <strong className="text-sm sm:text-base font-extrabold text-slate-900 font-mono block leading-tight">
                      {currentPrintBill.phone}
                    </strong>
                    {currentPrintBill.whatsappNo && currentPrintBill.whatsappNo !== currentPrintBill.phone && (
                      <span className="text-[10px] text-slate-500 block">WA: {currentPrintBill.whatsappNo}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. ITEMS TABLE (DEEP NAVY BLUE HEADER - IMAGE 2) */}
              <div className="mt-3 w-full overflow-x-auto rounded-xl border border-slate-300">
                <table className="w-full min-w-[500px] border-collapse text-[11px] sm:text-xs">
                  <thead>
                    <tr className="bg-[#0c2338] text-white font-bold text-center">
                      <th className="p-2 text-left">Item Description</th>
                      <th className="p-2">Size</th>
                      <th className="p-2">Quality</th>
                      <th className="p-2">Weight</th>
                      <th className="p-2">Labour (%)</th>
                      <th className="p-2">Total Gold</th>
                      <th className="p-2">Rate</th>
                      <th className="p-2 no-print-column">Product</th>
                      <th className="p-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {currentPrintBill.products.map((p, idx) => (
                      <tr key={idx} className="hover:bg-amber-50/20 text-slate-800">
                        <td className="p-2 font-bold text-left">{p.productName}</td>
                        <td className="p-2 text-center font-medium whitespace-nowrap">{p.size || "-"}</td>
                        <td className="p-2 text-center font-medium whitespace-nowrap">{p.quality}</td>
                        <td className="p-2 text-center font-mono">{p.weight}g</td>
                        <td className="p-2 text-center font-mono">{p.labourCost || 0}%</td>
                        <td className="p-2 text-center font-mono font-bold text-amber-950">{Number(p.totalGold).toFixed(3)}g</td>
                        <td className="p-2 text-center font-mono whitespace-nowrap">₹ {p.rate.toLocaleString("en-IN")}</td>
                        {/* Product Column with Eye View Button (Hidden in Print Mode) */}
                        <td className="p-2 text-center no-print-column">
                          {p.designImage ? (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewingDesign({
                                  url: p.designImage!,
                                  name: p.designName || `${p.productName} Design`,
                                  type: p.designType || "image",
                                  productName: p.productName,
                                  customerName: currentPrintBill.customerName,
                                  orderNo: currentPrintBill.orderNo,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#fef7e7] hover:bg-[#faedd8] text-[#845214] border border-[#f5dcaf] rounded-lg text-[10px] font-bold cursor-pointer transition shadow-2xs"
                              title="Click to view product design"
                            >
                              <Eye className="h-3 w-3 text-[#9b631d]" />
                              <span>View</span>
                            </button>
                          ) : (
                            <span className="text-slate-400 font-bold">-</span>
                          )}
                        </td>
                        <td className="p-2 text-right font-mono font-black whitespace-nowrap">
                          ₹ {p.amount.toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 4. PAYMENTS RECORDED & SUMMARY (IMAGE 2) */}
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                {/* Left: Payments Recorded Table */}
                <div className="sm:col-span-7 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-1">
                    <CreditCard className="h-3.5 w-3.5 text-[#9b631d]" />
                    <span>Payments Recorded:</span>
                  </div>
                  <div className="w-full overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-[10px] sm:text-[11px] border-collapse">
                      <thead>
                        <tr className="bg-slate-100/90 text-slate-700 font-bold">
                          <th className="p-1.5 text-left">Date & Time</th>
                          <th className="p-1.5 text-left">Mode</th>
                          <th className="p-1.5 text-left">Notes</th>
                          <th className="p-1.5 text-right">Amount Received</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {currentPrintBill.payments.map((pay) => (
                          <tr key={pay.id}>
                            <td className="p-1.5 text-slate-600 whitespace-nowrap">{pay.date}</td>
                            <td className="p-1.5 font-medium">{pay.paymentType}</td>
                            <td className="p-1.5 text-slate-500 truncate max-w-[120px]">{pay.notes || "-"}</td>
                            <td className="p-1.5 text-right font-mono font-bold text-emerald-800 whitespace-nowrap">
                              ₹ {pay.amount.toLocaleString("en-IN")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Right: Financial Breakdown (From Image 2) */}
                <div className="sm:col-span-5 space-y-1.5 text-xs">
                  <div className="flex justify-between py-0.5 border-b border-slate-200 text-slate-600">
                    <span>Total Amount:</span>
                    <strong className="font-mono text-slate-900">
                      ₹ {currentPrintBill.totalAmount.toLocaleString("en-IN")}
                    </strong>
                  </div>
                  {currentPrintBill.discountAmount > 0 && (
                    <div className="flex justify-between py-0.5 border-b border-slate-200 text-emerald-700 font-bold">
                      <span>Discount (₹):</span>
                      <strong className="font-mono">- ₹ {currentPrintBill.discountAmount.toLocaleString("en-IN")}</strong>
                    </div>
                  )}
                  <div className="flex justify-between py-0.5 border-b border-slate-200 text-slate-700">
                    <span>Total After Discount:</span>
                    <strong className="font-mono font-bold text-slate-900">
                      ₹ {currentPrintBill.totalAfterDiscount.toLocaleString("en-IN")}
                    </strong>
                  </div>
                  <div className="flex justify-between py-0.5 border-b border-slate-200 text-slate-700">
                    <span>Total Paid So Far:</span>
                    <strong className="font-mono font-bold text-emerald-800">
                      ₹ {currentPrintBill.totalPaid.toLocaleString("en-IN")}
                    </strong>
                  </div>
                  {/* Remaining Balance (Yellow Pill Box from Image 2) */}
                  <div className="flex justify-between items-center p-2 rounded-xl bg-[#fdf5e3] border border-[#f5dcaf] font-bold text-[#7d4e16]">
                    <span className="text-xs">Remaining Balance to Pay:</span>
                    <span className="font-mono text-sm font-black">
                      ₹ {currentPrintBill.balanceAmount.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-1">
                    <span className="text-slate-500 text-[11px]">Status:</span>
                    {currentPrintBill.status === "DELIVERED" ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        DELIVERED & FULLY PAID
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                        PAYMENT IN PROGRESS
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* 5. FOOTER: TERMS & SIGNATORY (IMAGE 2) */}
              <div className="mt-4 pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end text-[11px]">
                <div className="space-y-1">
                  <span className="font-bold text-slate-800 block">Terms & Conditions:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-500 text-[10px]">
                    <li>Jewellery items will only be delivered upon 100% payment clearance.</li>
                    <li>Hallmark certified purity guaranteed.</li>
                  </ul>
                </div>

                <div className="text-right space-y-3">
                  <div className="border-t border-slate-800 w-44 ml-auto pt-1">
                    <strong className="text-xs font-serif font-black text-slate-900 block">
                      For RAGHAV JEWELLERS
                    </strong>
                    <span className="text-[10px] text-slate-500 block">Authorized Signatory</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* ORDER DETAILS FULL MODAL (INSPECT & ATTACH PHOTO)        */}
      {/* ======================================================== */}
      {viewingOrderDetails && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/75 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-[#ebdcc9] overflow-hidden my-4 flex flex-col max-h-[92vh]">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-[#9b631d] to-[#b87c2b] text-white flex items-center justify-between shrink-0 shadow-sm">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setViewingOrderDetails(null)}
                  className="p-1.5 hover:bg-white/20 rounded-xl transition cursor-pointer text-white"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div>
                  <h2 className="text-base sm:text-lg font-black tracking-tight">
                    Order Details #{viewingOrderDetails.orderNo}
                  </h2>
                  <p className="text-xs text-amber-100 font-medium">Customer: {viewingOrderDetails.customerName} • {viewingOrderDetails.date}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingOrderDetails(null)}
                className="p-2 hover:bg-white/20 rounded-xl transition cursor-pointer text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 bg-[#fcfaf7] flex-1 text-xs sm:text-sm">
              {/* Customer Box */}
              <div className="bg-white border border-[#ebdcc9] rounded-2xl p-4 shadow-2xs">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Customer Info</h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <div>Name: <strong className="text-slate-900">{viewingOrderDetails.customerName}</strong></div>
                  <div>Phone: <strong className="font-mono text-slate-900">{viewingOrderDetails.phone}</strong></div>
                  <div>Delivery Date: <strong className="text-amber-800 font-bold">{viewingOrderDetails.deliveryDate || "-"}</strong></div>
                  <div>Remarks: <span className="text-slate-600">{viewingOrderDetails.details || "-"}</span></div>
                </div>
              </div>

              {/* Design Attachments Gallery */}
              <div className="bg-[#fffdfa] border-2 border-[#ebdcc9] rounded-2xl p-4 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Camera className="h-4 w-4 text-[#9b631d]" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Selected Jewellery Design Reference
                    </h4>
                  </div>

                  <label className="flex items-center gap-1.5 px-3 py-1.5 bg-[#b3792b] hover:bg-[#9a641f] text-white rounded-xl text-xs font-bold cursor-pointer transition shadow-xs">
                    {isAttachingToExistingOrder ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                    <span>{isAttachingToExistingOrder ? "Uploading..." : "+ Attach / Change Photo"}</span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      disabled={isAttachingToExistingOrder}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleAttachDesignToExistingOrder(viewingOrderDetails.id, file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                {/* Attachments preview */}
                {(() => {
                  const attachments: { url: string; name: string; type: "image" | "pdf"; productName?: string }[] = [];
                  viewingOrderDetails.products.forEach((p) => {
                    if (p.designImage) {
                      attachments.push({
                        url: p.designImage,
                        name: p.designName || `${p.productName} Design`,
                        type: p.designType || "image",
                        productName: p.productName,
                      });
                    }
                  });
                  if (viewingOrderDetails.designAttachments) {
                    viewingOrderDetails.designAttachments.forEach((att) => {
                      if (!attachments.some((a) => a.url === att.url)) {
                        attachments.push({ url: att.url, name: att.name, type: att.type });
                      }
                    });
                  }

                  if (attachments.length === 0) {
                    return (
                      <div className="bg-white border border-dashed border-[#ebdcc9] rounded-xl p-6 text-center text-slate-500">
                        <Camera className="h-8 w-8 text-amber-500 mx-auto mb-1 opacity-70" />
                        <p className="font-bold">No design photo attached to this booking</p>
                        <p className="text-[11px] text-slate-400">Click &quot;+ Attach / Change Photo&quot; above to add one anytime.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {attachments.map((att, idx) => (
                        <div
                          key={idx}
                          onClick={() =>
                            setPreviewingDesign({
                              url: att.url,
                              name: att.name,
                              type: att.type,
                              productName: att.productName,
                              customerName: viewingOrderDetails.customerName,
                              orderNo: viewingOrderDetails.orderNo,
                            })
                          }
                          className="group relative rounded-xl overflow-hidden border border-[#ebdcc9] bg-white cursor-pointer shadow-2xs hover:border-[#dfa742] transition"
                        >
                          <img src={att.url} alt={att.name} className="w-full h-28 object-cover group-hover:scale-105 transition" />
                          <div className="p-1.5 text-[10px] font-bold text-slate-700 truncate bg-white">
                            {att.name}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>

              {/* Items Table */}
              <div className="bg-white border border-[#ebdcc9] rounded-2xl p-4 shadow-2xs">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Jewellery Items</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 font-bold">
                        <th className="p-2 text-left">Item</th>
                        <th className="p-2 text-center">Size</th>
                        <th className="p-2 text-center">Quality</th>
                        <th className="p-2 text-right">Net Wt</th>
                        <th className="p-2 text-right">Labour (%)</th>
                        <th className="p-2 text-right">Gold Wt</th>
                        <th className="p-2 text-right">Rate</th>
                        <th className="p-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {viewingOrderDetails.products.map((p, idx) => (
                        <tr key={idx}>
                          <td className="p-2 font-bold">{p.productName}</td>
                          <td className="p-2 text-center font-medium">{p.size || "-"}</td>
                          <td className="p-2 text-center">{p.quality}</td>
                          <td className="p-2 text-right font-mono">{p.weight}g</td>
                          <td className="p-2 text-right font-mono">{p.labourCost || 0}%</td>
                          <td className="p-2 text-right font-mono font-bold">{Number(p.totalGold).toFixed(3)}g</td>
                          <td className="p-2 text-right font-mono">₹{p.rate.toLocaleString("en-IN")}</td>
                          <td className="p-2 text-right font-mono font-bold">₹{p.amount.toLocaleString("en-IN")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-[#fffdfa] border border-[#ebdcc9] rounded-2xl p-4 shadow-2xs flex justify-between items-center text-xs">
                <div>
                  <span className="text-slate-500 block">Total: ₹{viewingOrderDetails.totalAfterDiscount.toLocaleString("en-IN")}</span>
                  <span className="text-emerald-700 font-bold block">Paid: ₹{viewingOrderDetails.totalPaid.toLocaleString("en-IN")}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block">Remaining Balance:</span>
                  <span className="font-mono text-base font-black text-[#cf382b]">
                    ₹ {viewingOrderDetails.balanceAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-3 sm:p-4 bg-white border-t border-[#ebdcc9] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setPrintType(viewingOrderDetails.status === "DELIVERED" ? "FINAL_INVOICE" : "BOOKING_SLIP");
                  setCurrentPrintBill(viewingOrderDetails);
                }}
                className="bg-[#b3792b] hover:bg-[#9a641f] text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>View & Print Bill</span>
              </button>
              <button
                type="button"
                onClick={() => setViewingOrderDetails(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* DESIGN LIGHTBOX / VIEWER MODAL                           */}
      {/* ======================================================== */}
      {previewingDesign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-6">
          <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-[#ebdcc9]">
            <div className="p-4 border-b border-[#ebdcc9] flex items-center justify-between bg-[#fcfaf7]">
              <div>
                <span className="font-extrabold text-slate-900 text-sm sm:text-base">
                  {previewingDesign.productName ? `${previewingDesign.productName} - Selected Design` : "Jewellery Design Reference"}
                </span>
                {previewingDesign.customerName && (
                  <p className="text-xs text-slate-500 font-medium">Customer: {previewingDesign.customerName}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewingDesign.url}
                  download={previewingDesign.name}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 px-3 py-1.5 bg-[#faedd8] hover:bg-[#f3dcb8] text-[#875518] rounded-xl text-xs font-bold transition shadow-2xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewingDesign(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-900/5 min-h-[300px]">
              {previewingDesign.type === "pdf" ? (
                <iframe src={previewingDesign.url} className="w-full h-[65vh] rounded-xl border border-slate-300" title="Design PDF" />
              ) : (
                <img
                  src={previewingDesign.url}
                  alt={previewingDesign.name}
                  className="max-h-[68vh] max-w-full rounded-xl object-contain shadow-lg border border-[#ebdcc9] bg-white"
                />
              )}
            </div>

            <div className="p-3 border-t border-[#ebdcc9] bg-white flex items-center justify-between text-xs text-slate-500">
              <span className="truncate max-w-[70%]">File: <strong>{previewingDesign.name}</strong></span>
              <button
                type="button"
                onClick={() => setPreviewingDesign(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* RECORD INSTALLMENT PAYMENT MODAL                         */}
      {/* ======================================================== */}
      {paymentModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl relative animate-in fade-in zoom-in-95 border border-[#ebdcc9]">
            <div className="flex items-center justify-between pb-3 border-b border-[#ebdcc9]">
              <h3 className="text-base font-bold text-slate-900">Record Installment Payment</h3>
              <button onClick={() => setPaymentModalOrder(null)} className="p-1 text-slate-400 hover:bg-slate-100 rounded-lg">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddPaymentSubmit} className="mt-4 space-y-4 text-xs">
              <div className="bg-[#fffdfa] p-3 rounded-xl border border-[#ebdcc9] space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer:</span>
                  <strong className="text-slate-900">{paymentModalOrder.customerName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Bill Amount:</span>
                  <span className="font-mono font-bold">₹ {paymentModalOrder.totalAfterDiscount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Paid So Far:</span>
                  <span className="font-mono text-emerald-800 font-bold">₹ {paymentModalOrder.totalPaid.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[#ebdcc9] text-[#cf382b] font-black">
                  <span>Remaining Balance:</span>
                  <span className="font-mono">₹ {paymentModalOrder.balanceAmount.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">Amount Received (₹) *</label>
                  <button
                    type="button"
                    onClick={() => setNewPaymentAmount(paymentModalOrder.balanceAmount)}
                    className="text-[10px] text-amber-800 hover:text-amber-950 font-bold underline cursor-pointer"
                  >
                    Pay Full Balance (₹{paymentModalOrder.balanceAmount.toLocaleString("en-IN")})
                  </button>
                </div>
                <input
                  type="number"
                  value={newPaymentAmount}
                  placeholder={`Max ₹${paymentModalOrder.balanceAmount.toLocaleString("en-IN")}`}
                  max={paymentModalOrder.balanceAmount}
                  onChange={(e) => {
                    const val = e.target.value === "" ? "" : Number(e.target.value);
                    if (typeof val === "number" && val > paymentModalOrder.balanceAmount) {
                      alert(`Amount cannot exceed remaining balance of ₹${paymentModalOrder.balanceAmount.toLocaleString("en-IN")}`);
                      setNewPaymentAmount(paymentModalOrder.balanceAmount);
                      return;
                    }
                    setNewPaymentAmount(val);
                  }}
                  className="w-full px-3 py-2 text-base font-bold bg-white border-2 border-[#b3792b] rounded-xl focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Payment Mode</label>
                <select
                  value={newPaymentType}
                  onChange={(e) => setNewPaymentType(e.target.value as "Cash" | "Online")}
                  className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl"
                >
                  <option value="Cash">Cash</option>
                  <option value="Online">Online (UPI / Bank)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Notes / Remarks</label>
                <input
                  type="text"
                  value={newPaymentNotes}
                  onChange={(e) => setNewPaymentNotes(e.target.value)}
                  placeholder="e.g. Received via GPay"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 font-medium">
                ℹ️ This payment applies to the <strong>entire order</strong> (all items combined).
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentModalOrder(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPayment}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white px-5 py-2 text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  {isSubmittingPayment ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  <span>{isSubmittingPayment ? "Saving Payment..." : "Save Payment"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* RETURNING CUSTOMER HISTORY POPUP                         */}
      {/* ======================================================== */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[85vh] overflow-y-auto border border-[#ebdcc9]">
            <div className="flex items-center justify-between pb-3 border-b border-[#ebdcc9]">
              <div>
                <h3 className="text-base font-black text-slate-900">Returning Customer Purchase History</h3>
                <p className="text-xs text-slate-500">{customerName} ({phone})</p>
              </div>
              <button onClick={() => setShowHistoryModal(false)} className="p-1 text-slate-400 hover:bg-slate-100 rounded-lg">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {pastCustomerOrders.map((ord) => (
                <div key={ord.id} className="p-3 bg-[#fffdfa] border border-[#ebdcc9] rounded-xl text-xs space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Order #{ord.orderNo} ({ord.date})</span>
                    <span className="font-mono text-emerald-800">Total: ₹{ord.totalAfterDiscount.toLocaleString("en-IN")}</span>
                  </div>
                  <p className="text-slate-600">Items: {ord.products.map((p) => `${p.productName} (${p.weight}g)`).join(", ")}</p>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-100">
                    <span className={ord.status === "DELIVERED" ? "text-emerald-700 font-bold" : "text-amber-700 font-bold"}>
                      {ord.status === "DELIVERED" ? "✓ Delivered" : `● Balance: ₹${ord.balanceAmount.toLocaleString("en-IN")}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPrintType(ord.status === "DELIVERED" ? "FINAL_INVOICE" : "BOOKING_SLIP");
                        setCurrentPrintBill(ord);
                        setShowHistoryModal(false);
                      }}
                      className="px-2.5 py-1 bg-[#faedd8] hover:bg-[#f3dcb8] text-[#875518] rounded font-bold text-[11px]"
                    >
                      View Bill
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* CUSTOMER DIRECTORY POPUP                                 */}
      {/* ======================================================== */}
      {selectedCustomerHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl max-h-[85vh] overflow-y-auto border border-[#ebdcc9]">
            <div className="flex items-center justify-between pb-3 border-b border-[#ebdcc9]">
              <div>
                <h3 className="text-base font-black text-slate-900">{selectedCustomerHistory.name}</h3>
                <p className="text-xs text-slate-500 font-mono">{selectedCustomerHistory.phone}</p>
              </div>
              <button onClick={() => setSelectedCustomerHistory(null)} className="p-1 text-slate-400 hover:bg-slate-100 rounded-lg">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {selectedCustomerHistory.orders.map((ord) => (
                <div key={ord.id} className="p-3 bg-[#fffdfa] border border-[#ebdcc9] rounded-xl text-xs space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Order #{ord.orderNo} ({ord.date})</span>
                    <span className="font-mono text-emerald-800">Total: ₹{ord.totalAfterDiscount.toLocaleString("en-IN")}</span>
                  </div>
                  <p className="text-slate-600">Items: {ord.products.map((p) => `${p.productName} (${p.weight}g)`).join(", ")}</p>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-100">
                    <span className={ord.status === "DELIVERED" ? "text-emerald-700 font-bold" : "text-amber-700 font-bold"}>
                      {ord.status === "DELIVERED" ? "✓ Delivered" : `● Balance: ₹${ord.balanceAmount.toLocaleString("en-IN")}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPrintType(ord.status === "DELIVERED" ? "FINAL_INVOICE" : "BOOKING_SLIP");
                        setCurrentPrintBill(ord);
                        setSelectedCustomerHistory(null);
                      }}
                      className="px-2.5 py-1 bg-[#faedd8] hover:bg-[#f3dcb8] text-[#875518] rounded font-bold text-[11px]"
                    >
                      View Bill
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* WHATSAPP SHARE DIALOG (SELECT CONTACT / CUSTOM NUMBER)   */}
      {/* ======================================================== */}
      {whatsappModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-amber-200 text-slate-800 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
                  <Share2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif font-black text-base text-slate-900 leading-tight">
                    Share Bill on WhatsApp
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Order #{whatsappModalOrder.bill.orderNo} • {whatsappModalOrder.bill.customerName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWhatsappModalOrder(null)}
                className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Choose or Enter Recipient WhatsApp Number:
                </label>

                {/* Quick Number Selector Pills */}
                <div className="flex flex-wrap gap-2 mb-2">
                  {whatsappModalOrder.bill.whatsappNo && (
                    <button
                      type="button"
                      onClick={() => setCustomSharePhone(whatsappModalOrder.bill.whatsappNo)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        customSharePhone === whatsappModalOrder.bill.whatsappNo
                          ? "bg-emerald-50 border-emerald-500 text-emerald-800 shadow-2xs"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      WhatsApp: {whatsappModalOrder.bill.whatsappNo}
                    </button>
                  )}
                  {whatsappModalOrder.bill.phone && whatsappModalOrder.bill.phone !== whatsappModalOrder.bill.whatsappNo && (
                    <button
                      type="button"
                      onClick={() => setCustomSharePhone(whatsappModalOrder.bill.phone)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        customSharePhone === whatsappModalOrder.bill.phone
                          ? "bg-emerald-50 border-emerald-500 text-emerald-800 shadow-2xs"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      Phone: {whatsappModalOrder.bill.phone}
                    </button>
                  )}
                </div>

                {/* Custom Number Input */}
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-xs font-bold text-slate-400 select-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={customSharePhone}
                    onChange={(e) => setCustomSharePhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="Enter 10-digit WhatsApp number"
                    className="w-full pl-12 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-mono font-bold tracking-wider"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  You can type any recipient number (e.g. customer's personal WhatsApp, family member, etc.)
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                {/* 1. Send PDF via WhatsApp (Native File Share - Pick Contact in WhatsApp) */}
                <button
                  type="button"
                  onClick={() =>
                    handleExecuteWhatsAppShare(
                      whatsappModalOrder.bill,
                      whatsappModalOrder.isFinal,
                      customSharePhone,
                      "share_file"
                    )
                  }
                  disabled={isGeneratingPdf}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition cursor-pointer text-xs"
                >
                  {isGeneratingPdf ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Share2 className="h-4 w-4" />
                  )}
                  <span>Send PDF on WhatsApp (Choose Contact / File)</span>
                </button>

                {/* 2. Direct Chat Link */}
                <button
                  type="button"
                  onClick={() =>
                    handleExecuteWhatsAppShare(
                      whatsappModalOrder.bill,
                      whatsappModalOrder.isFinal,
                      customSharePhone,
                      "direct_chat"
                    )
                  }
                  disabled={isGeneratingPdf || !customSharePhone || customSharePhone.length < 10}
                  className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 px-4 rounded-xl transition cursor-pointer text-xs disabled:opacity-50"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-emerald-600" />
                  <span>
                    Open Chat with +91 {customSharePhone || "..."} (Auto-saves PDF)
                  </span>
                </button>

                {/* 3. Download PDF Directly */}
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(whatsappModalOrder.bill, whatsappModalOrder.isFinal)}
                  disabled={isGeneratingPdf}
                  className="w-full flex items-center justify-center gap-2 text-slate-600 hover:text-slate-900 font-bold py-1.5 px-3 rounded-xl transition cursor-pointer text-xs"
                >
                  <Download className="h-3.5 w-3.5 text-rose-600" />
                  <span>Download Luxury PDF Only</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* UPLOAD NEW DESIGN MODAL (7 CATEGORIES)                   */}
      {/* ======================================================== */}
      {isUploadDesignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border-2 border-[#ebdcc9] space-y-4 my-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#ebdcc9]">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-[#faedd8] text-[#9b631d] flex items-center justify-center font-bold">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Upload New Jewellery Design
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Add item to the catalog for quick customer reference.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsUploadDesignModalOpen(false);
                  setUploadDesignFile(null);
                  setUploadDesignPreviewUrl("");
                }}
                className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewCatalogDesign} className="space-y-4">
              {/* Category Selector (7 Options) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Select Category <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    "Ring",
                    "Locket / Mangalsutra",
                    "Chain",
                    "Payal",
                    "Chutki",
                    "Tops",
                    "Kadda",
                  ].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setUploadCategory(cat as DesignCategory)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold text-center border transition cursor-pointer truncate ${
                        uploadCategory === cat
                          ? "bg-[#faedd8] border-[#dfa742] text-[#875518] shadow-2xs"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Design Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Design Title / Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={uploadDesignName}
                  onChange={(e) => setUploadDesignName(e.target.value)}
                  placeholder={`e.g. Royal Kundan ${uploadCategory}`}
                  className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#ded0bf] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                  required
                />
              </div>

              {/* Estimated Weight & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Estimated Weight (optional)
                  </label>
                  <input
                    type="text"
                    value={uploadWeightEstimate}
                    onChange={(e) => setUploadWeightEstimate(e.target.value)}
                    placeholder="e.g. 10g - 12g"
                    className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#ded0bf] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Remarks / Notes
                  </label>
                  <input
                    type="text"
                    value={uploadNotes}
                    onChange={(e) => setUploadNotes(e.target.value)}
                    placeholder="e.g. Hallmark 916, Antique finish"
                    className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#ded0bf] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ba7c2b]"
                  />
                </div>
              </div>

              {/* Image Upload Box */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Design Photo <span className="text-rose-500">*</span>
                </label>

                {uploadDesignPreviewUrl ? (
                  <div className="relative rounded-2xl overflow-hidden border border-[#ebdcc9] bg-slate-50">
                    <img
                      src={uploadDesignPreviewUrl}
                      alt="Preview"
                      className="w-full h-44 object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setUploadDesignFile(null);
                        setUploadDesignPreviewUrl("");
                      }}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed border-[#ded0bf] hover:border-[#ba7c2b] bg-[#fffdfa] cursor-pointer transition">
                    <Camera className="h-7 w-7 text-[#9b631d]" />
                    <div className="text-center">
                      <p className="text-xs font-bold text-slate-800">
                        Click to take Photo or Browse Gallery
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Supports JPEG, PNG, WebP
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setUploadDesignFile(file);
                          setUploadDesignPreviewUrl(URL.createObjectURL(file));
                        }
                      }}
                    />
                  </label>
                )}
              </div>

              {/* Modal Actions */}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsUploadDesignModalOpen(false);
                    setUploadDesignFile(null);
                    setUploadDesignPreviewUrl("");
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDesign || (!uploadDesignFile && !uploadDesignPreviewUrl)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#945f1d] via-[#a87028] to-[#b88034] text-white text-xs font-bold shadow-md transition disabled:opacity-50 cursor-pointer"
                >
                  {isSubmittingDesign ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  <span>{isSubmittingDesign ? "Saving..." : "Save to Catalog"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
