import React, { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Menu, X, ShieldCheck } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { SITE_NAME } from "../config/adminModules";

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAdmin, isLiveSupabase, announcements, marketNews, logout } = useApp();
  const { notify } = useToast();

  let lastSeenNews = 0;
  try {
    lastSeenNews = Date.parse(localStorage.getItem("finclub_last_seen_news_at") || "") || 0;
  } catch {
    lastSeenNews = 0;
  }
  const latestAn = Date.parse(announcements[0]?.created_at || "") || 0;
  const latestMn = Date.parse(marketNews[0]?.published_at || "") || 0;
  const hasUnreadNews = Math.max(latestAn, latestMn) > lastSeenNews;

  const navLinks = [
    { to: "/", label: "Home", show: true },
    { to: "/members", label: "Members", show: isAdmin },
    { to: "/events", label: "Events", show: true },
    { to: "/attendance", label: "Attendance", show: isAdmin },
    { to: "/quiz", label: "Quiz", show: true },
    { to: "/forum", label: "Forum", show: true },
    { to: "/news", label: "News", show: true },
  ].filter((l) => l.show);

  const handleLogout = async () => {
    await logout();
    notify("Signed out.");
    setMobileOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1020] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-[#25304D] bg-[#0B1020]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt={SITE_NAME}
              className="h-9 rounded-md bg-white px-1.5 py-0.5 object-contain"
            />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#D4AF37]/15 text-[#F2D57E]"
                      : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                  }`
                }
              >
                {item.label}
                {item.to === "/news" && hasUnreadNews && (
                  <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#D4AF37] align-middle" />
                )}
              </NavLink>
            ))}

            {isAdmin && (
              <Link
                to="/admin"
                className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3 py-1.5 text-xs font-semibold text-[#0B1020] transition hover:bg-[#F2D57E]"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Panel
              </Link>
            )}

            <div className="ml-3 flex items-center gap-2 border-l border-slate-800 pl-3">
              {user ? (
                <>
                  <span className="max-w-[160px] truncate text-xs text-slate-400">
                    {user.email}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      isAdmin
                        ? "bg-[#D4AF37]/20 text-[#F2D57E]"
                        : "bg-blue-500/20 text-blue-300"
                    }`}
                  >
                    {isAdmin ? "Admin" : "User"}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="rounded-lg px-2 py-1 text-xs font-semibold text-red-400 transition hover:bg-red-500/10"
                  >
                    Out
                  </button>
                </>
              ) : (
                <Link to="/signin" className="btn-secondary py-1.5 text-xs">
                  Sign In
                </Link>
              )}
            </div>
          </nav>

          <button
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#25304D] bg-[#0d1428] px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((item) => (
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
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary mt-2"
                >
                  <ShieldCheck className="h-4 w-4" /> Admin Panel
                </Link>
              )}
              <div className="mt-2 border-t border-slate-800 pt-2">
                {user ? (
                  <button onClick={handleLogout} className="w-full rounded-lg py-2 text-sm font-semibold text-red-400 hover:bg-red-500/10">
                    Sign Out ({user.email})
                  </button>
                ) : (
                  <Link to="/signin" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-6">
        <Outlet />
      </main>

      <footer className="border-t border-[#25304D] bg-[#080c18] px-4 py-4 text-center text-xs text-slate-400">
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
