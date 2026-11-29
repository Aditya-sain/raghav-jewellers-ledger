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
} from "lucide-react";
import { SafeUser } from "@/lib/auth";

interface AuthScreenProps {
  onLoginSuccess: (user: SafeUser, token: string) => void;
  supersededMessage?: string | null;
}

export default function AuthScreen({ onLoginSuccess, supersededMessage }: AuthScreenProps) {
  const [tab, setTab] = useState<"login" | "signup" | "forgot">("login");

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Signup form state
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupRole, setSignupRole] = useState<"staff" | "customer">("customer");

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

  // Handle Signup
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!signupName.trim() || !signupEmail.trim() || !signupPhone.trim() || !signupPassword) {
      setErrorMsg("Sabhi fields bharna zaroori hai.");
      return;
    }

    if (signupPassword.length < 6) {
      setErrorMsg("Password kam se kam 6 characters ka hona chahiye.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: signupName.trim(),
          email: signupEmail.trim(),
          phone: signupPhone.trim(),
          password: signupPassword,
          role: signupRole,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Sign up fail ho gaya.");
        return;
      }

      localStorage.setItem("rj_session_token", data.sessionToken);
      localStorage.setItem("rj_user", JSON.stringify(data.user));
      onLoginSuccess(data.user, data.sessionToken);
    } catch (err: any) {
      setErrorMsg(err.message || "Network error. Dobara koshish karein.");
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
              setTab("signup");
              setErrorMsg(null);
            }}
            className={`flex-1 pb-2.5 font-medium transition-all ${
              tab === "signup"
                ? "text-amber-300 border-b-2 border-amber-400 font-semibold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Create Account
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
                  placeholder="e.g. 9729121898 or admin@raghavjewellers.com"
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
              className="w-full py-3 px-4 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-[#071328] font-bold rounded-xl shadow-lg shadow-amber-600/30 transition transform active:scale-[0.98] flex items-center justify-center gap-2 text-sm mt-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In to System</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Quick Demo Credentials Card */}
            <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-300/90">
              <div className="flex items-center gap-1 font-semibold text-amber-300 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Default Admin Login:</span>
              </div>
              <p>Email: <span className="font-mono text-white">admin@raghavjewellers.com</span> or Phone: <span className="font-mono text-white">9729121898</span></p>
              <p>Password: <span className="font-mono text-white">Admin@123</span></p>
            </div>
          </form>
        )}

        {/* ======================================================== */}
        {/* SIGNUP FORM */}
        {/* ======================================================== */}
        {tab === "signup" && (
          <form onSubmit={handleSignup} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  placeholder="e.g. Ramesh Verma"
                  className="w-full pl-9 pr-3 py-2 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1">Phone Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                  <Phone className="h-4 w-4" />
                </div>
                <input
                  type="tel"
                  required
                  value={signupPhone}
                  onChange={(e) => setSignupPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full pl-9 pr-3 py-2 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="e.g. ramesh@gmail.com"
                  className="w-full pl-9 pr-3 py-2 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1">Create Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-9 pr-3 py-2 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1">Role Type</label>
              <select
                value={signupRole}
                onChange={(e) => setSignupRole(e.target.value as any)}
                className="w-full py-2 px-3 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white text-sm focus:outline-none focus:border-amber-400"
              >
                <option value="customer">Customer / Client</option>
                <option value="staff">Shop Staff / Billing Operator</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-[#071328] font-bold rounded-xl shadow-lg shadow-amber-600/30 transition transform active:scale-[0.98] flex items-center justify-center gap-2 text-sm mt-3 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account & Continue</span>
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
                      placeholder="e.g. 9729121898 or admin@raghavjewellers.com"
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
