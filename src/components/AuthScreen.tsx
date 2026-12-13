"use client";

import React, { useState } from "react";
import {
  Lock,
  Mail,
  Phone,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Loader2,
  HelpCircle,
  Shield,
  Store,
} from "lucide-react";
import { SafeUser } from "@/lib/auth";

interface AuthScreenProps {
  onLoginSuccess: (user: SafeUser, token: string) => void;
  supersededMessage?: string | null;
}

export default function AuthScreen({ onLoginSuccess, supersededMessage }: AuthScreenProps) {
  const [tab, setTab] = useState<"login" | "forgot">("login");
  const [loginPortal, setLoginPortal] = useState<"shop" | "admin">("shop");

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password state
  const [forgotIdentifier, setForgotIdentifier] = useState("");
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [resetUserId, setResetUserId] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Loading & feedback states
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(supersededMessage || null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!loginIdentifier.trim() || !loginPassword) {
      setErrorMsg("Kripya Phone/Email aur Password dono enter karein.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: loginIdentifier.trim(),
          password: loginPassword,
          portal: loginPortal,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Login fail ho gaya. Kripya check karein.");
        return;
      }

      // Save token & user
      localStorage.setItem("rj_session_token", data.sessionToken);
      localStorage.setItem("rj_user", JSON.stringify(data.user));
      onLoginSuccess(data.user, data.sessionToken);
    } catch (err: any) {
      setErrorMsg(err.message || "Network error. Kripya dobara koshish karein.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Forgot Password - Step 1: Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!forgotIdentifier.trim()) {
      setErrorMsg("Kripya apna registered Phone Number ya Email ID enter karein.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: forgotIdentifier.trim() }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "OTP generate nahi ho saka.");
        return;
      }

      setResetUserId(data.userId);
      setGeneratedOtp(data.resetCode);
      setEnteredOtp(data.resetCode); // auto-fill for convenience
      setResetStep(2);
      setSuccessMsg("Reset OTP generate ho gaya hai! Neeche naya password banayein.");
    } catch (err: any) {
      setErrorMsg(err.message || "Network error. Dobara koshish karein.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Forgot Password - Step 2: Submit New Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!enteredOtp.trim() || !newPassword) {
      setErrorMsg("OTP aur Naya Password dono enter karein.");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg("Naya password kam se kam 6 characters ka hona chahiye.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: resetUserId,
          resetCode: enteredOtp.trim(),
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Password reset fail ho gaya.");
        return;
      }

      setSuccessMsg("Password safaltapoorvak badal gaya hai! Ab naye password se login karein.");
      setTab("login");
      setLoginIdentifier(forgotIdentifier);
      setLoginPassword(newPassword);
      setResetStep(1);
    } catch (err: any) {
      setErrorMsg(err.message || "Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#071328] via-[#0d1e3d] to-[#16294d] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative luxury background glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-yellow-400/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-md bg-[#0a1832]/90 backdrop-blur-xl border border-amber-500/30 rounded-2xl shadow-2xl p-6 sm:p-8 relative z-10 text-white">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-600 via-yellow-500 to-amber-300 p-0.5 shadow-lg shadow-amber-500/20 mb-3">
            <div className="w-full h-full bg-[#0a1832] rounded-[14px] flex items-center justify-center">
              <span className="font-serif font-black text-2xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-200">
                RJ
              </span>
            </div>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-wider text-amber-200">
            RAGHAV JEWELLERS
          </h1>
          <p className="text-xs uppercase tracking-[0.25em] text-amber-400/80 mt-1 font-medium">
            Luxury Billing & Ledger System
          </p>
          <div className="flex items-center justify-center gap-1.5 mt-2 text-[11px] text-emerald-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>256-bit Encrypted & Single-Session Protected</span>
          </div>
        </div>

        {/* Superseded Warning Banner if logged in elsewhere */}
        {supersededMessage && (
          <div className="mb-4 p-3 bg-amber-950/60 border border-amber-500/40 rounded-xl text-amber-200 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-300">Single-Session Logout</p>
              <p className="mt-0.5 opacity-90">{supersededMessage}</p>
            </div>
          </div>
        )}

        {/* Error Feedback */}
        {errorMsg && !supersededMessage && (
          <div className="mb-4 p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl text-rose-200 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Success Feedback */}
        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-emerald-200 text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-amber-500/20 mb-6 text-sm">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setErrorMsg(null);
            }}
            className={`flex-1 pb-2.5 font-medium transition-all ${
              tab === "login"
                ? "text-amber-300 border-b-2 border-amber-400 font-semibold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("forgot");
              setErrorMsg(null);
            }}
            className={`flex-1 pb-2.5 font-medium transition-all ${
              tab === "forgot"
                ? "text-amber-300 border-b-2 border-amber-400 font-semibold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Reset Key
          </button>
        </div>

        {/* ======================================================== */}
        {/* LOGIN FORM */}
        {/* ======================================================== */}
        {tab === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Separate Portal Mode Selector: Raghav Jewellers vs Admin */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#081329] border border-amber-500/20 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setLoginPortal("shop");
                  setErrorMsg(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  loginPortal === "shop"
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-[#071328] shadow-md"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>Raghav Jewellers</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLoginPortal("admin");
                  setErrorMsg(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  loginPortal === "admin"
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Login</span>
              </button>
            </div>

            <div className="px-3 py-2 rounded-lg bg-[#0e2246]/70 border border-amber-500/15 text-[11px] text-slate-300 flex items-center gap-2">
              {loginPortal === "shop" ? (
                <>
                  <Store className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Shop Counter Login: Billing, Bookings, Khata aur Backup ke liye</span>
                </>
              ) : (
                <>
                  <Shield className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>Developer Master Login: Audit Logs, Sessions aur Trash Recovery</span>
                </>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1.5">
                Phone Number / Email ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder={
                    loginPortal === "shop"
                      ? "e.g. 9729121898 or raghav@raghavjewellers.com"
                      : "e.g. admin@raghavjewellers.com"
                  }
                  className="w-full pl-9 pr-3 py-2.5 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-medium text-amber-200/90">Password</label>
                <button
                  type="button"
                  onClick={() => setTab("forgot")}
                  className="text-xs text-amber-400/80 hover:text-amber-300 transition"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-10 py-2.5 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-amber-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-4 font-bold rounded-xl shadow-lg transition transform active:scale-[0.98] flex items-center justify-center gap-2 text-sm mt-2 disabled:opacity-50 ${
                loginPortal === "admin"
                  ? "bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-600/30"
                  : "bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-[#071328] shadow-amber-600/30"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>
                    {loginPortal === "admin"
                      ? "Sign In to Admin Master Control"
                      : "Sign In to Raghav Jewellers"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* ======================================================== */}
        {/* FORGOT PASSWORD FORM */}
        {/* ======================================================== */}
        {tab === "forgot" && (
          <div>
            {resetStep === 1 ? (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <p className="text-xs text-slate-300">
                  Apna registered Phone Number ya Email ID enter karein. Ek 6-digit security OTP generate hoga jisse aap naya password bana sakenge.
                </p>

                <div>
                  <label className="block text-xs font-medium text-amber-200/90 mb-1.5">
                    Phone / Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                      <Mail className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={forgotIdentifier}
                      onChange={(e) => setForgotIdentifier(e.target.value)}
                      placeholder="e.g. 9729121898 or raghav@raghavjewellers.com"
                      className="w-full pl-9 pr-3 py-2.5 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-amber-600 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-[#071328] font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending OTP...</span>
                    </>
                  ) : (
                    <>
                      <span>Generate Reset OTP</span>
                      <KeyRound className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                {/* OTP Preview Box */}
                <div className="p-3 bg-amber-500/15 border border-amber-400/40 rounded-xl text-center">
                  <p className="text-[11px] text-amber-300 uppercase tracking-wider font-semibold">Your Verification OTP</p>
                  <div className="font-mono text-2xl tracking-[0.3em] font-extrabold text-amber-200 my-1">
                    {generatedOtp}
                  </div>
                  <p className="text-[10px] text-slate-300">Valid for 15 minutes. (Auto-filled below)</p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-amber-200/90 mb-1">Enter 6-Digit OTP</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value)}
                    className="w-full text-center tracking-widest font-mono text-lg py-2 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-amber-200/90 mb-1">Naya Password (New Password)</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Kam se kam 6 characters"
                    className="w-full px-3 py-2 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving New Password...</span>
                    </>
                  ) : (
                    <>
                      <span>Set New Password & Login</span>
                      <CheckCircle2 className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
