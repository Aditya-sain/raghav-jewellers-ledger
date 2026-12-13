"use client";

import React, { useState, useEffect } from "react";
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
  MessageSquare,
  Shield,
  Store,
  UserPlus,
} from "lucide-react";
import { SafeUser } from "@/lib/auth";

interface AuthScreenProps {
  onLoginSuccess: (user: SafeUser, token: string) => void;
  supersededMessage?: string | null;
}

export default function AuthScreen({ onLoginSuccess, supersededMessage }: AuthScreenProps) {
  const [tab, setTab] = useState<"login" | "register" | "forgot">("login");

  // Setup status: tracks whether Admin (1st) and Raghav Shop (2nd) slots have been registered
  const [setupLoaded, setSetupLoaded] = useState(false);
  const [adminExists, setAdminExists] = useState(true);
  const [shopExists, setShopExists] = useState(true);

  // Registration form state
  const [regAccountType, setRegAccountType] = useState<"admin" | "shop">("admin");
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Unified Login State:
  // 1) ID type: Phone Number or Email ID
  // 2) Auth type: Password (default) or OTP (sent to phone)
  const [loginBy, setLoginBy] = useState<"phone" | "email">("phone");
  const [authMethod, setAuthMethod] = useState<"password" | "otp">("password");

  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // OTP Login state
  const [otpSent, setOtpSent] = useState(false);
  const [loginOtp, setLoginOtp] = useState("");
  const [maskedPhoneHint, setMaskedPhoneHint] = useState("");
  const [devOtpPreview, setDevOtpPreview] = useState<string | null>(null);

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

  const fetchSetupStatus = async (autoSelectTab = false) => {
    try {
      const res = await fetch("/api/auth/setup-status", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setAdminExists(Boolean(data.adminExists));
        setShopExists(Boolean(data.shopExists));

        if (!data.adminExists) {
          setRegAccountType("admin");
          if (autoSelectTab && !supersededMessage) {
            setTab("register");
          }
        } else if (!data.shopExists) {
          setRegAccountType("shop");
          if (autoSelectTab && !data.adminExists) {
            setTab("register");
          }
        }
      }
    } catch (e) {
      // fallback silently to login
    } finally {
      setSetupLoaded(true);
    }
  };

  useEffect(() => {
    fetchSetupStatus(true);
  }, []);

  const registrationOpen = setupLoaded && (!adminExists || !shopExists);

  // Handle Account Registration (Admin 1st slot / Raghav Shop 2nd slot)
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!regName.trim() || !regPhone.trim() || !regEmail.trim() || !regPassword) {
      setErrorMsg("Name, Mobile Number, Email ID aur Password sabhi fields bharna zaroori hai.");
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg("Password kam se kam 6 characters ka hona chahiye.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountType: regAccountType,
          name: regName.trim(),
          phone: regPhone.trim(),
          email: regEmail.trim(),
          password: regPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Registration fail ho gaya.");
        return;
      }

      const registeredPhone = data.user?.phone || regPhone.trim();
      setRegName("");
      setRegPhone("");
      setRegEmail("");
      setRegPassword("");

      await fetchSetupStatus(false);

      // Switch to Sign In and pre-fill registered phone so they can test login immediately!
      setTab("login");
      setLoginBy("phone");
      setAuthMethod("password");
      setLoginIdentifier(registeredPhone);
      setLoginPassword("");
      setSuccessMsg(
        data.message || "Account register ho gaya hai! Ab apni ID aur Password/OTP se Sign In karein."
      );
    } catch (err: any) {
      setErrorMsg(err.message || "Network error. Dobara koshish karein.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Password Login
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!loginIdentifier.trim() || !loginPassword) {
      setErrorMsg(
        loginBy === "phone"
          ? "Kripya apna Phone Number aur Password dono enter karein."
          : "Kripya apna Email ID aur Password dono enter karein."
      );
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
          loginBy,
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

  // Handle Send Login OTP to Phone
  const handleSendLoginOtp = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setDevOtpPreview(null);

    if (!loginIdentifier.trim()) {
      setErrorMsg(
        loginBy === "phone"
          ? "OTP bhejne ke liye pehle apna Phone Number enter karein."
          : "OTP bhejne ke liye pehle apna registered Email ID enter karein."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-login-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: loginIdentifier.trim(),
          loginBy,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "OTP send fail ho gaya.");
        return;
      }

      setOtpSent(true);
      setMaskedPhoneHint(data.maskedPhone || "");
      if (data.devOtp) setDevOtpPreview(data.devOtp);
      setSuccessMsg(data.message);
    } catch (err: any) {
      setErrorMsg(err.message || "Network error. Dobara koshish karein.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Verify OTP & Login
  const handleOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!otpSent) {
      await handleSendLoginOtp();
      return;
    }

    if (!loginOtp.trim()) {
      setErrorMsg("Kripya 6-digit OTP enter karein.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: loginIdentifier.trim(),
          otp: loginOtp.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "OTP verify fail ho gaya.");
        return;
      }

      localStorage.setItem("rj_session_token", data.sessionToken);
      localStorage.setItem("rj_user", JSON.stringify(data.user));
      onLoginSuccess(data.user, data.sessionToken);
    } catch (err: any) {
      setErrorMsg(err.message || "Network error.");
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
        {errorMsg && errorMsg !== supersededMessage && (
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
            className={`flex-1 pb-2.5 font-medium transition-all cursor-pointer ${
              tab === "login"
                ? "text-amber-300 border-b-2 border-amber-400 font-semibold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Sign In
          </button>

          {registrationOpen && (
            <button
              type="button"
              onClick={() => {
                setTab("register");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 pb-2.5 font-medium transition-all cursor-pointer flex items-center justify-center gap-1 ${
                tab === "register"
                  ? "text-emerald-300 border-b-2 border-emerald-400 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setTab("forgot");
              setErrorMsg(null);
            }}
            className={`flex-1 pb-2.5 font-medium transition-all cursor-pointer ${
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
          <form
            onSubmit={authMethod === "password" ? handlePasswordLogin : handleOtpLogin}
            className="space-y-4"
          >
            {/* Step 1: Login ID Method Selector (Phone vs Email) */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-amber-300/80 mb-1.5">
                1. Login With
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#081329] border border-amber-500/20 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setLoginBy("phone");
                    setLoginIdentifier("");
                    setOtpSent(false);
                    setLoginOtp("");
                    setDevOtpPreview(null);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    loginBy === "phone"
                      ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-[#071328] shadow-md"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Phone Number</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLoginBy("email");
                    setLoginIdentifier("");
                    setOtpSent(false);
                    setLoginOtp("");
                    setDevOtpPreview(null);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    loginBy === "email"
                      ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-[#071328] shadow-md"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email ID</span>
                </button>
              </div>
            </div>

            {/* Identifier Input */}
            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1.5">
                {loginBy === "phone" ? "Registered Phone Number" : "Registered Email ID"}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                  {loginBy === "phone" ? (
                    <Phone className="h-4 w-4" />
                  ) : (
                    <Mail className="h-4 w-4" />
                  )}
                </div>
                <input
                  type={loginBy === "phone" ? "tel" : "email"}
                  required
                  value={loginIdentifier}
                  onChange={(e) => {
                    setLoginIdentifier(e.target.value);
                    if (otpSent) {
                      setOtpSent(false);
                      setLoginOtp("");
                      setDevOtpPreview(null);
                    }
                  }}
                  placeholder={
                    loginBy === "phone"
                      ? "e.g. 9729121898"
                      : "e.g. raghav@raghavjewellers.com"
                  }
                  className="w-full pl-9 pr-3 py-2.5 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition"
                />
              </div>
            </div>

            {/* Step 2: Verification Method Selector (Password default vs Phone OTP) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-amber-300/80">
                  2. Verify Using
                </label>
                {authMethod === "password" && (
                  <button
                    type="button"
                    onClick={() => setTab("forgot")}
                    className="text-xs text-amber-400/80 hover:text-amber-300 transition cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 bg-[#081329] border border-amber-500/20 rounded-xl mb-3">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod("password");
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    authMethod === "password"
                      ? "bg-amber-500/25 text-amber-200 border border-amber-400/40"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Password</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod("otp");
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    authMethod === "otp"
                      ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Phone OTP</span>
                </button>
              </div>

              {/* Password Field (Default) */}
              {authMethod === "password" ? (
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
              ) : (
                /* OTP Flow */
                <div className="space-y-3">
                  {!otpSent ? (
                    <div className="p-3 bg-[#0e2246]/70 border border-emerald-500/20 rounded-xl text-[11px] text-slate-300">
                      6-digit login OTP aapke account ke registered{" "}
                      <span className="text-emerald-300 font-semibold">Phone Number</span> par bheja jayega.
                    </div>
                  ) : (
                    <>
                      <div className="p-2.5 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-[11px] text-emerald-200">
                        OTP Target Phone: <span className="font-mono font-bold">{maskedPhoneHint}</span>
                        {devOtpPreview && (
                          <div className="mt-1 text-amber-300 font-mono">
                            Local Test OTP: <strong>{devOtpPreview}</strong>
                          </div>
                        )}
                      </div>

                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-emerald-400/70">
                          <KeyRound className="h-4 w-4" />
                        </div>
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={loginOtp}
                          onChange={(e) => setLoginOtp(e.target.value)}
                          placeholder="Enter 6-digit OTP"
                          className="w-full pl-9 pr-3 py-2.5 bg-[#0e2246] border border-emerald-500/40 rounded-xl text-white placeholder-slate-400 text-sm tracking-widest font-mono focus:outline-none focus:border-emerald-400 transition"
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleSendLoginOtp}
                          disabled={loading}
                          className="text-[11px] text-amber-300 hover:underline cursor-pointer"
                        >
                          Resend OTP to Phone
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-[#071328] font-bold rounded-xl shadow-lg shadow-amber-600/30 transition transform active:scale-[0.98] flex items-center justify-center gap-2 text-sm mt-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {authMethod === "otp" && !otpSent
                      ? "Sending OTP to Phone..."
                      : "Verifying Credentials..."}
                  </span>
                </>
              ) : (
                <>
                  <span>
                    {authMethod === "otp"
                      ? otpSent
                        ? "Verify OTP & Sign In"
                        : "Send OTP to Phone"
                      : "Sign In to System"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* ======================================================== */}
        {/* REGISTER FORM (1-TIME ADMIN & RAGHAV SHOP SETUP)         */}
        {/* ======================================================== */}
        {tab === "register" && registrationOpen && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-amber-300/80 mb-1.5">
                Select Account to Register
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={adminExists}
                  onClick={() => {
                    setRegAccountType("admin");
                    setErrorMsg(null);
                  }}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-xs font-bold border transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    regAccountType === "admin" && !adminExists
                      ? "bg-indigo-600/30 text-indigo-200 border-indigo-400 shadow-md"
                      : "bg-[#081329] text-slate-300 border-amber-500/20 hover:border-amber-500/40"
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Admin (Aditya)</span>
                  </div>
                  <span className="text-[10px] font-medium">
                    {adminExists ? "✅ Registered" : "Available"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={shopExists}
                  onClick={() => {
                    setRegAccountType("shop");
                    setErrorMsg(null);
                  }}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-xs font-bold border transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    regAccountType === "shop" && !shopExists
                      ? "bg-amber-500/25 text-amber-200 border-amber-400 shadow-md"
                      : "bg-[#081329] text-slate-300 border-amber-500/20 hover:border-amber-500/40"
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <Store className="w-3.5 h-3.5 text-amber-400" />
                    <span>Raghav Jewellers</span>
                  </div>
                  <span className="text-[10px] font-medium">
                    {shopExists ? "✅ Registered" : "Available"}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder={
                    regAccountType === "admin" ? "e.g. Aditya Sain" : "e.g. Raghav Jewellers"
                  }
                  className="w-full pl-9 pr-3 py-2 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1">
                Mobile Number (Phone Login & OTP ke liye)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                  <Phone className="h-4 w-4" />
                </div>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full pl-9 pr-3 py-2 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1">
                Email ID (Email Login ke liye)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder={
                    regAccountType === "admin" ? "yourname@gmail.com" : "raghav@gmail.com"
                  }
                  className="w-full pl-9 pr-3 py-2 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1">
                Set Password (min 6 characters)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-amber-400/60">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showRegPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full pl-9 pr-10 py-2 bg-[#0e2246] border border-amber-500/30 rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-amber-300"
                >
                  {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/30 transition transform active:scale-[0.98] flex items-center justify-center gap-2 text-sm mt-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>
                    {regAccountType === "admin"
                      ? "Register Admin Account"
                      : "Register Raghav Jewellers Account"}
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
