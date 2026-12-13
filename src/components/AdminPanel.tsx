"use client";

import React, { useState, useEffect } from "react";
import {
  Shield,
  Users,
  Activity,
  UserCheck,
  UserX,
  LogOut,
  Search,
  Filter,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Laptop,
  Smartphone,
  Globe,
  Trash2,
  CreditCard,
  PlusCircle,
  FileText,
  Key,
  ShieldAlert,
  Loader2,
  RotateCcw,
  UserPlus,
  X,
} from "lucide-react";
import { SafeUser, AuditLogRecord } from "@/lib/auth";
import { OrderRecord } from "@/lib/db";

interface AdminUserItem extends SafeUser {
  isActiveSession: boolean;
}

export default function AdminPanel({
  sessionToken,
  currentUserId,
}: {
  sessionToken: string;
  currentUserId?: string;
}) {
  const [activeSubTab, setActiveSubTab] = useState<"users" | "logs" | "trash">("users");

  // Users state
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<string>("ALL");

  // Create User Form state
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"staff" | "admin" | "customer">("staff");

  // Logs state
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logSearch, setLogSearch] = useState("");
  const [logActionFilter, setLogActionFilter] = useState<string>("ALL");

  // Trash state
  const [trashOrders, setTrashOrders] = useState<OrderRecord[]>([]);
  const [trashLoading, setTrashLoading] = useState(false);
  const [trashSearch, setTrashSearch] = useState("");
  const [restoringId, setRestoringId] = useState<string | null>(null);

  // Action status message
  const [actionFeedback, setActionFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Fetch users
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error("Failed to load users:", err);
    } finally {
      setUsersLoading(false);
    }
  };

  // Fetch logs
  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      const url = logActionFilter !== "ALL" 
        ? `/api/admin/logs?action=${encodeURIComponent(logActionFilter)}&limit=300`
        : `/api/admin/logs?limit=300`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs || []);
      }
    } catch (err) {
      console.error("Failed to load audit logs:", err);
    } finally {
      setLogsLoading(false);
    }
  };

  // Fetch trash
  const fetchTrash = async () => {
    setTrashLoading(true);
    try {
      const res = await fetch("/api/orders/trash", {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const data = await res.json();
      if (data.success) {
        setTrashOrders(data.trash || []);
      }
    } catch (err) {
      console.error("Failed to load trash:", err);
    } finally {
      setTrashLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchLogs();
    fetchTrash();
  }, [sessionToken]);

  useEffect(() => {
    if (activeSubTab === "logs") {
      fetchLogs();
    } else if (activeSubTab === "trash") {
      fetchTrash();
    }
  }, [logActionFilter, activeSubTab]);

  // Handle Restore Order
  const handleRestoreOrder = async (orderId: string) => {
    setRestoringId(orderId);
    setActionFeedback(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/restore`, {
        method: "POST",
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const data = await res.json();
      if (data.success) {
        setActionFeedback({
          type: "success",
          text: "✅ Order wapas restore ho gaya! Active Bookings / Bills me dikhega.",
        });
        fetchTrash();
        fetchLogs();
      } else {
        setActionFeedback({ type: "error", text: data.error || "Restore fail hua." });
      }
    } catch (err: any) {
      setActionFeedback({ type: "error", text: err.message || "Network error" });
    } finally {
      setRestoringId(null);
    }
  };

  // Handle Create New Account (Shop Staff or Admin)
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionFeedback(null);
    setCreatingUser(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          name: newName.trim(),
          email: newEmail.trim(),
          phone: newPhone.trim(),
          password: newPassword,
          role: newRole,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setActionFeedback({
          type: "success",
          text: data.message || "✅ Naya account ban gaya!",
        });
        setNewName("");
        setNewEmail("");
        setNewPhone("");
        setNewPassword("");
        setNewRole("staff");
        setShowCreateUser(false);
        fetchUsers();
        fetchLogs();
      } else {
        setActionFeedback({ type: "error", text: data.error || "Account create fail ho gaya." });
      }
    } catch (err: any) {
      setActionFeedback({ type: "error", text: err.message || "Network error." });
    } finally {
      setCreatingUser(false);
    }
  };

  // Handle User Action (Status Toggle, Force Logout, Role Change)
  const handleUserAction = async (userId: string, action: "TOGGLE_STATUS" | "FORCE_LOGOUT" | "CHANGE_ROLE", extra?: any) => {
    setActionFeedback(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({ userId, action, ...extra }),
      });
      const data = await res.json();
      if (data.success) {
        setActionFeedback({
          type: "success",
          text: data.message || "User update safaltapoorvak ho gaya.",
        });
        fetchUsers();
        fetchLogs();
      } else {
        setActionFeedback({ type: "error", text: data.error || "Action fail ho gaya." });
      }
    } catch (err: any) {
      setActionFeedback({ type: "error", text: err.message || "Network error." });
    }
  };

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    const query = userSearch.toLowerCase();
    const matchSearch =
      u.name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      u.phone.includes(query);
    const matchRole = userRoleFilter === "ALL" || u.role === userRoleFilter;
    return matchSearch && matchRole;
  });

  // Filtered Logs
  const filteredLogs = logs.filter((l) => {
    const query = logSearch.toLowerCase();
    return (
      l.details.toLowerCase().includes(query) ||
      l.userName.toLowerCase().includes(query) ||
      (l.userEmail && l.userEmail.toLowerCase().includes(query)) ||
      l.action.toLowerCase().includes(query)
    );
  });

  const activeSessionsCount = users.filter((u) => u.isActiveSession).length;
  const deletionsCount = logs.filter((l) => l.action === "ORDER_DELETED" || l.action === "DESIGN_DELETED").length;
  const paymentsCount = logs.filter((l) => l.action === "PAYMENT_RECORDED").length;

  return (
    <div className="space-y-6">
      {/* Module Title & Overview Banner */}
      <div className="bg-gradient-to-r from-[#0d1e3d] via-[#102447] to-[#152e59] border border-amber-500/30 rounded-2xl p-5 shadow-xl text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shadow-md">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-wide text-amber-200">
                  Admin Master Control
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-full uppercase tracking-wider">
                  Owner Portal
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Real-time user session tracking, single-device access enforcement & permanent audit trail.
              </p>
            </div>
          </div>

          {/* Quick Counter Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="px-3.5 py-1.5 bg-[#09152b] border border-emerald-500/30 rounded-xl flex items-center gap-2 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-300">Live Active:</span>
              <strong className="text-emerald-300 font-bold">{activeSessionsCount} Online</strong>
            </div>

            <div className="px-3.5 py-1.5 bg-[#09152b] border border-rose-500/30 rounded-xl flex items-center gap-2 text-xs">
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span className="text-slate-300">Deletions Traced:</span>
              <strong className="text-rose-300 font-bold">{deletionsCount}</strong>
            </div>
          </div>
        </div>

        {/* Feedback Banner */}
        {actionFeedback && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs flex items-center justify-between ${
              actionFeedback.type === "success"
                ? "bg-emerald-950/80 border border-emerald-500/40 text-emerald-200"
                : "bg-rose-950/80 border border-rose-500/40 text-rose-200"
            }`}
          >
            <span>{actionFeedback.text}</span>
            <button
              onClick={() => setActionFeedback(null)}
              className="text-xs underline ml-2 opacity-80 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Sub-Tabs Navigation */}
        <div className="flex border-b border-amber-500/20 mt-6 text-sm">
          <button
            onClick={() => setActiveSubTab("users")}
            className={`pb-3 px-4 font-semibold flex items-center gap-2 transition ${
              activeSubTab === "users"
                ? "text-amber-300 border-b-2 border-amber-400"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>User Accounts & Active Sessions ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("logs")}
            className={`pb-3 px-4 font-semibold flex items-center gap-2 transition ${
              activeSubTab === "logs"
                ? "text-amber-300 border-b-2 border-amber-400"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Master Audit Logs & Trace ({logs.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("trash")}
            className={`pb-3 px-4 font-semibold flex items-center gap-2 transition ${
              activeSubTab === "trash"
                ? "text-rose-300 border-b-2 border-rose-400"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Trash2 className="w-4 h-4 text-rose-400" />
            <span>Recycle Bin / Trash ({trashOrders.length})</span>
          </button>
        </div>
      </div>

      {/* ========================================================== */}
      {/* SUB-TAB 1: USER ACCOUNTS & SESSIONS */}
      {/* ========================================================== */}
      {activeSubTab === "users" && (
        <div className="bg-[#0b1b36] border border-amber-500/20 rounded-2xl p-5 shadow-lg space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-amber-400/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search user by name, phone or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#08152c] border border-amber-500/30 rounded-xl text-white text-xs placeholder-slate-400 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => setShowCreateUser(!showCreateUser)}
                className="px-3 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-[#071328] font-bold rounded-xl text-xs shadow flex items-center gap-1.5 transition cursor-pointer"
              >
                {showCreateUser ? <X className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                <span>{showCreateUser ? "Close Form" : "Add Shop / Admin User"}</span>
              </button>

              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="py-2 px-3 bg-[#08152c] border border-amber-500/30 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
              >
                <option value="ALL">All Roles</option>
                <option value="admin">Developer Admins</option>
                <option value="staff">Raghav Shop / Staff</option>
                <option value="customer">Customers</option>
              </select>

              <button
                onClick={fetchUsers}
                disabled={usersLoading}
                className="p-2 bg-[#08152c] border border-amber-500/30 rounded-xl text-amber-300 hover:bg-amber-500/10 transition"
                title="Refresh user list"
              >
                <RefreshCw className={`w-4 h-4 ${usersLoading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Add New User Form */}
          {showCreateUser && (
            <form
              onSubmit={handleCreateUser}
              className="p-4 bg-[#08152c] border border-amber-500/30 rounded-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4" />
                  <span>Create New Login Account (Admin vs Raghav Shop)</span>
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Full Name (e.g. Raghav Jewellers)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="px-3 py-2 bg-[#0b1b36] border border-amber-500/30 rounded-lg text-white text-xs focus:outline-none focus:border-amber-400"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone (e.g. 9729121898)"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="px-3 py-2 bg-[#0b1b36] border border-amber-500/30 rounded-lg text-white text-xs focus:outline-none focus:border-amber-400"
                />
                <input
                  type="email"
                  required
                  placeholder="Email (e.g. raghav@raghavjewellers.com)"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="px-3 py-2 bg-[#0b1b36] border border-amber-500/30 rounded-lg text-white text-xs focus:outline-none focus:border-amber-400"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Password (min 6 chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="px-3 py-2 bg-[#0b1b36] border border-amber-500/30 rounded-lg text-white text-xs focus:outline-none focus:border-amber-400"
                />
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as any)}
                  className="px-3 py-2 bg-[#0b1b36] border border-amber-500/30 rounded-lg text-amber-200 text-xs font-semibold focus:outline-none focus:border-amber-400"
                >
                  <option value="staff">Raghav Jewellers (Shop Portal)</option>
                  <option value="admin">Developer Master (Admin)</option>
                  <option value="customer">Customer</option>
                </select>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {creatingUser ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{creatingUser ? "Creating..." : "Create Account"}</span>
                </button>
              </div>
            </form>
          )}

          {/* Users Table */}
          <div className="overflow-x-auto rounded-xl border border-amber-500/15">
            <table className="w-full text-left text-xs text-white">
              <thead className="bg-[#08152c] text-amber-300 border-b border-amber-500/20 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">User Details</th>
                  <th className="py-3 px-3">Role</th>
                  <th className="py-3 px-3">Session Status</th>
                  <th className="py-3 px-3">Last Active / IP</th>
                  <th className="py-3 px-3">Account Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-500/10 bg-[#0a1832]">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Koi user nahi mila.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelf = Boolean(currentUserId && u.id === currentUserId);
                    return (
                    <tr key={u.id} className="hover:bg-amber-500/5 transition">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white flex items-center gap-1.5">
                          <span>{u.name}</span>
                          {isSelf && (
                            <span className="px-1.5 py-0.5 text-[9px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/40 rounded uppercase">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-amber-400/80 font-mono mt-0.5">{u.phone}</div>
                        <div className="text-[10px] text-slate-400">{u.email}</div>
                      </td>

                      <td className="py-3 px-3">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleUserAction(u.id, "CHANGE_ROLE", { role: e.target.value })}
                          title={isSelf ? "Khud ka Admin role nahi badal sakte" : "Change user role"}
                          className={`text-[11px] font-semibold px-2 py-1 rounded-lg border focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed ${
                            u.role === "admin"
                              ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                              : u.role === "staff"
                              ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
                              : "bg-slate-700/50 text-slate-300 border-slate-600"
                          }`}
                        >
                          <option value="admin">Admin (Master)</option>
                          <option value="staff">Raghav Shop (Staff)</option>
                          <option value="customer">Customer</option>
                        </select>
                      </td>

                      <td className="py-3 px-3">
                        {u.isActiveSession ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            <span>Active Now</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium bg-slate-800 text-slate-400 border border-slate-700">
                            <span>Offline</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-[11px] text-slate-300">
                        <div>{u.lastLoginAt || "Not logged in yet"}</div>
                        {u.lastLoginIp && (
                          <div className="text-[10px] text-amber-400/70 font-mono flex items-center gap-1 mt-0.5">
                            <Globe className="w-3 h-3" />
                            <span>{u.lastLoginIp}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <button
                          disabled={isSelf}
                          onClick={() =>
                            handleUserAction(u.id, "TOGGLE_STATUS", {
                              status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                            })
                          }
                          title={isSelf ? "Active current admin session protected" : "Toggle user account status"}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition disabled:opacity-60 disabled:cursor-not-allowed ${
                            u.status === "ACTIVE"
                              ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/30 hover:bg-emerald-900/60"
                              : "bg-rose-950/60 text-rose-300 border-rose-500/40 hover:bg-rose-900/60"
                          }`}
                        >
                          {u.status === "ACTIVE" ? "ACTIVE" : "SUSPENDED"}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        {u.isActiveSession && !isSelf ? (
                          <button
                            onClick={() => handleUserAction(u.id, "FORCE_LOGOUT")}
                            className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-[10px] font-medium transition inline-flex items-center gap-1"
                            title="Force logout from all devices"
                          >
                            <LogOut className="w-3 h-3" />
                            <span>Force Logout</span>
                          </button>
                        ) : isSelf ? (
                          <span className="text-[10px] text-slate-400 italic">Protected</span>
                        ) : null}
                      </td>
                    </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* SUB-TAB 2: MASTER AUDIT TRAIL / ACTIVITY LOGS */}
      {/* ========================================================== */}
      {activeSubTab === "logs" && (
        <div className="bg-[#0b1b36] border border-amber-500/20 rounded-2xl p-5 shadow-lg space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-amber-400/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search logs by order#, user, customer, amount..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#08152c] border border-amber-500/30 rounded-xl text-white text-xs placeholder-slate-400 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <select
                value={logActionFilter}
                onChange={(e) => setLogActionFilter(e.target.value)}
                className="py-2 px-3 bg-[#08152c] border border-amber-500/30 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
              >
                <option value="ALL">All Actions ({logs.length})</option>
                <option value="ORDER_DELETED">⚠️ Order Deleted</option>
                <option value="ORDER_CREATED">Order Created</option>
                <option value="ORDER_UPDATED">Order Updated</option>
                <option value="PAYMENT_RECORDED">Payment Recorded</option>
                <option value="ORDER_DELIVERED">Order Delivered</option>
                <option value="DESIGN_DELETED">Design Deleted</option>
                <option value="DESIGN_UPLOADED">Design Uploaded</option>
                <option value="LOGIN_SUCCESS">Login Success</option>
                <option value="LOGIN_FAILED">Login Failed</option>
                <option value="SESSION_TERMINATED">Session Terminated</option>
              </select>

              <button
                onClick={fetchLogs}
                disabled={logsLoading}
                className="p-2 bg-[#08152c] border border-amber-500/30 rounded-xl text-amber-300 hover:bg-amber-500/10 transition"
                title="Refresh logs"
              >
                <RefreshCw className={`w-4 h-4 ${logsLoading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Audit Logs Table */}
          <div className="overflow-x-auto rounded-xl border border-amber-500/15">
            <table className="w-full text-left text-xs text-white">
              <thead className="bg-[#08152c] text-amber-300 border-b border-amber-500/20 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-3">Time</th>
                  <th className="py-3 px-3">Actor / User</th>
                  <th className="py-3 px-3">Action Type</th>
                  <th className="py-3 px-4">Detailed Audit Trace</th>
                  <th className="py-3 px-3">IP & Device</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-500/10 bg-[#0a1832]">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Koi log record nahi mila.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((l) => {
                    const isDelete = l.action === "ORDER_DELETED" || l.action === "DESIGN_DELETED";
                    const isPayment = l.action === "PAYMENT_RECORDED";
                    const isCreate = l.action === "ORDER_CREATED" || l.action === "DESIGN_UPLOADED";
                    const isLogin = l.action === "LOGIN_SUCCESS" || l.action === "SIGNUP";

                    return (
                      <tr
                        key={l.id}
                        className={`transition ${
                          isDelete
                            ? "bg-rose-950/20 hover:bg-rose-950/30"
                            : "hover:bg-amber-500/5"
                        }`}
                      >
                        <td className="py-3 px-3 text-[11px] text-slate-300 whitespace-nowrap">
                          <div className="flex items-center gap-1 text-amber-300/80 font-mono">
                            <Clock className="w-3 h-3" />
                            <span>{l.timestamp}</span>
                          </div>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-semibold text-white">{l.userName}</div>
                          {l.userRole && (
                            <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                              {l.userRole}
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                              isDelete
                                ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                                : isPayment
                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                                : isCreate
                                ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
                                : isLogin
                                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                                : "bg-slate-800 text-slate-300 border-slate-700"
                            }`}
                          >
                            {isDelete && <AlertTriangle className="w-3 h-3 text-rose-400" />}
                            {isPayment && <CreditCard className="w-3 h-3 text-emerald-400" />}
                            {isCreate && <PlusCircle className="w-3 h-3 text-blue-400" />}
                            <span>{l.action}</span>
                          </span>
                        </td>

                        <td className="py-3 px-4 text-[11px]">
                          <div
                            className={`leading-relaxed ${
                              isDelete
                                ? "text-rose-200 font-medium"
                                : isPayment
                                ? "text-emerald-200"
                                : "text-slate-200"
                            }`}
                          >
                            {l.details}
                          </div>
                        </td>

                        <td className="py-3 px-3 text-[10px] text-slate-400 whitespace-nowrap">
                          {l.ipAddress && (
                            <div className="font-mono text-amber-400/70">{l.ipAddress}</div>
                          )}
                          {l.userAgent && (
                            <div className="truncate max-w-[140px]" title={l.userAgent}>
                              {l.userAgent.includes("Mobile") ? "Mobile Device" : "Desktop Browser"}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* SUB-TAB 3: RECYCLE BIN / TRASH RECOVERY                    */}
      {/* ========================================================== */}
      {activeSubTab === "trash" && (
        <div className="bg-[#0b1b36] border border-rose-500/30 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-rose-400/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search deleted orders by customer, phone, or order #..."
                value={trashSearch}
                onChange={(e) => setTrashSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#08152c] border border-rose-500/30 rounded-xl text-white text-xs placeholder-slate-400 focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={fetchTrash}
                disabled={trashLoading}
                className="p-2 bg-[#08152c] border border-rose-500/30 rounded-xl text-rose-300 hover:text-white transition flex items-center gap-1.5 text-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${trashLoading ? "animate-spin" : ""}`} />
                <span>Refresh Trash</span>
              </button>
            </div>
          </div>

          {/* Info Banner */}
          <div className="p-3 bg-rose-950/40 border border-rose-500/30 rounded-xl text-xs text-rose-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-rose-300">Soft Delete / Safe Recovery: </span>
              Kise bhi employee ya user dwara delete kiya gaya order yahan safe rehta hai. Aap kisi bhi order ko wapas <span className="text-emerald-300 font-bold">&quot;Restore&quot;</span> karke active bookings ya completed bills me restore kar sakte hain.
            </div>
          </div>

          {/* Trash Orders Table */}
          <div className="overflow-x-auto rounded-xl border border-rose-500/20">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#08152c] border-b border-rose-500/20 text-rose-300 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-3">Order No</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Total Amount</th>
                  <th className="py-3 px-3">Deleted Date</th>
                  <th className="py-3 px-3">Deleted By</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-500/10">
                {trashLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-rose-400 mb-2" />
                      Trash load ho raha hai...
                    </td>
                  </tr>
                ) : trashOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Recycle Bin bilkul khaali hai! Koi bhi deleted order nahi hai.
                    </td>
                  </tr>
                ) : (
                  trashOrders
                    .filter((o) => {
                      const q = trashSearch.toLowerCase();
                      return (
                        o.orderNo.toLowerCase().includes(q) ||
                        o.customerName.toLowerCase().includes(q) ||
                        o.phone.includes(q)
                      );
                    })
                    .map((o) => (
                      <tr key={o.id} className="hover:bg-rose-950/20 transition">
                        <td className="py-3 px-3 font-mono font-bold text-amber-300">
                          {o.orderNo}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-white">{o.customerName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{o.phone}</div>
                        </td>
                        <td className="py-3 px-3 font-semibold text-white">
                          ₹{o.totalAfterDiscount.toLocaleString("en-IN")}
                          <div className="text-[10px] text-slate-400">Paid: ₹{o.totalPaid.toLocaleString("en-IN")}</div>
                        </td>
                        <td className="py-3 px-3 text-[11px] text-rose-300/80 whitespace-nowrap">
                          {o.deletedAt || "Unknown date"}
                        </td>
                        <td className="py-3 px-3 text-[11px] text-slate-300">
                          {o.deletedBy || "System User"}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleRestoreOrder(o.id)}
                            disabled={restoringId === o.id}
                            className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-lg text-xs shadow transition flex items-center gap-1.5 ml-auto disabled:opacity-50"
                          >
                            {restoringId === o.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <RotateCcw className="w-3.5 h-3.5" />
                            )}
                            <span>Restore Order</span>
                          </button>
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
