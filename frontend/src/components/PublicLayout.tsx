import React, { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Menu, X, ShieldCheck, LogOut } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { SITE_NAME } from "../config/adminModules";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/events", label: "Events" },
  { to: "/quiz", label: "Quiz" },
  { to: "/news", label: "News" },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAdmin, isLiveSupabase, logout } = useApp();
  const { notify } = useToast();

  const handleLogout = async () => {
    await logout();
    notify("Signed out.");
    setMobileOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1020] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-[#25304D] bg-[#0B1020]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt={SITE_NAME}
              className="h-9 w-9 rounded-lg bg-white p-1 object-contain"
            />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              {SITE_NAME}
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#D4AF37]/15 text-[#F2D57E]"
                      : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {isAdmin && (
              <Link to="/admin" className="btn-primary py-1.5">
                <ShieldCheck className="h-4 w-4" />
                Admin Panel
              </Link>
            )}
            {user ? (
              <>
                <span className="rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-xs font-medium text-slate-200">
                  {user.full_name} · {user.role}
                </span>
                <button
                  onClick={handleLogout}
                  className="btn-secondary py-1.5 text-xs"
                  title="Sign Out"
                >
                  <LogOut className="h-3.5 w-3.5" /> Out
                </button>
              </>
            ) : (
              <Link to="/signin" className="btn-secondary py-1.5">
                Sign In
              </Link>
            )}
          </div>

          <button
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#25304D] bg-[#0d1428] px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive ? "bg-[#D4AF37]/15 text-[#F2D57E]" : "text-slate-300"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-2 flex gap-2 border-t border-slate-800 pt-3">
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary flex-1"
                  >
                    <ShieldCheck className="h-4 w-4" /> Admin Panel
                  </Link>
                )}
                {user ? (
                  <button onClick={handleLogout} className="btn-secondary flex-1">
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                ) : (
                  <Link
                    to="/signin"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary flex-1"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-[#25304D] bg-[#080c18] px-4 py-5 text-center text-xs text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row">
          <span>© {new Date().getFullYear()} {SITE_NAME}</span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-medium ${
              isLiveSupabase
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-amber-500/15 text-amber-300"
            }`}
          >
            {isLiveSupabase ? "Supabase Live" : "Local Browser DB Mode"}
          </span>
        </div>
      </footer>
    </div>
  );
}
