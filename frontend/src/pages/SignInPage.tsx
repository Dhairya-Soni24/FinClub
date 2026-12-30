import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Shield } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { SITE_NAME } from "../config/adminModules";
import type { UserRole } from "../types/cms";

export function SignInPage() {
  const { login, signup, quickRoleLogin, isLiveSupabase, user, logout } = useApp();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const profile =
        mode === "signin"
          ? await login(email, password)
          : await signup(email, password, fullName);
      notify(`Welcome, ${profile.full_name}!`);
      if (profile.role === "CONTENT_ADMIN" || profile.role === "SUPER_ADMIN") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Authentication failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickRole = async (role: UserRole) => {
    const profile = await quickRoleLogin(role);
    notify(`Signed in locally as ${profile.role}`);
    navigate(role === "USER" ? "/" : "/admin");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1020] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#25304D] bg-[#121829] p-7 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Website
          </Link>
          <span className="rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#F2D57E]">
            {isLiveSupabase ? "Supabase Auth" : "Local Dev Mode"}
          </span>
        </div>

        <div className="mb-6 text-center">
          <img
            src="/logo.png"
            alt={SITE_NAME}
            className="mx-auto mb-3 h-14 w-14 rounded-xl bg-white p-1.5 object-contain"
          />
          <h1 className="font-display text-2xl font-bold text-white">
            {mode === "signin" ? "Sign in to " : "Create account · "}
            {SITE_NAME}
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Access events, member resources, and the CMS admin panel.
          </p>
        </div>

        {user ? (
          <div className="space-y-4 rounded-xl border border-slate-700/80 bg-[#0d1428] p-4 text-center">
            <div className="text-sm font-medium text-white">{user.full_name}</div>
            <div className="text-xs text-slate-400">{user.email}</div>
            <div className="inline-block rounded-full bg-[#D4AF37]/20 px-3 py-0.5 text-xs font-semibold text-[#F2D57E]">
              {user.role}
            </div>
            <div className="flex gap-2 pt-2">
              {user.role !== "USER" && (
                <Link to="/admin" className="btn-primary flex-1">
                  Open Admin Panel
                </Link>
              )}
              <button
                className="btn-secondary flex-1"
                onClick={async () => {
                  await logout();
                  notify("Signed out.");
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Full Name</label>
                <input
                  className="input-base"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Email</label>
              <input
                type="email"
                className="input-base"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Password</label>
              <input
                type="password"
                className="input-base"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "signin" ? "Sign In" : "Create Account"}
            </button>
            <div className="text-center text-xs text-slate-400">
              {mode === "signin" ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                type="button"
                className="font-medium text-[#F2D57E] hover:underline"
                onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              >
                {mode === "signin" ? "Sign Up" : "Sign In"}
              </button>
            </div>
          </form>
        )}

        {!isLiveSupabase && !user && (
          <div className="mt-6 border-t border-slate-800 pt-5">
            <div className="mb-2.5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-amber-300">
              <Shield className="h-3.5 w-3.5" />
              Supabase not configured yet — quick role login for testing:
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button className="btn-secondary px-2 py-1.5 text-xs" onClick={() => handleQuickRole("SUPER_ADMIN")}>
                SUPER_ADMIN
              </button>
              <button className="btn-secondary px-2 py-1.5 text-xs" onClick={() => handleQuickRole("CONTENT_ADMIN")}>
                ADMIN
              </button>
              <button className="btn-secondary px-2 py-1.5 text-xs" onClick={() => handleQuickRole("USER")}>
                USER
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
