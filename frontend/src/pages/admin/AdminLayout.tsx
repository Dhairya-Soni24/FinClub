import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  ShieldCheck,
  Trophy,
  Users,
  X,
  FileText,
} from "lucide-react";
import { ADMIN_MODULES, SITE_NAME, type AdminTabId } from "../../config/adminModules";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import { OverviewTab } from "./OverviewTab";
import { EventsTab } from "./EventsTab";
import {
  AccessControlTab,
  AchievementsTab,
  AlumniTab,
  BlogsTab,
  MessagesTab,
  ProjectsTab,
  ResourcesTab,
  TeamTab,
} from "./ContentTabs";
import { EmailBlastTab } from "./EmailBlastTab";
import { CertificatesTab } from "./CertificatesTab";

const TAB_STORAGE_KEY = "finclub_admin_active_tab";

const TAB_ICONS: Record<AdminTabId, React.ElementType> = {
  overview: LayoutDashboard,
  events: Calendar,
  projects: FolderKanban,
  resources: BookOpen,
  access: ShieldCheck,
  team: Users,
  alumni: GraduationCap,
  blogs: FileText,
  achievements: Trophy,
  email: Mail,
  certificates: Award,
  messages: MessageSquare,
};

export function AdminLayout() {
  const { user, isSuperAdmin, logout } = useApp();
  const { notify } = useToast();
  const navigate = useNavigate();

  const availableModules = ADMIN_MODULES.filter(
    (m) => m.enabled && (!m.superAdminOnly || isSuperAdmin)
  );

  const [activeTab, setActiveTab] = useState<AdminTabId>(() => {
    const saved = localStorage.getItem(TAB_STORAGE_KEY) as AdminTabId | null;
    if (saved && availableModules.some((m) => m.id === saved)) return saved;
    return availableModules[0]?.id || "overview";
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(TAB_STORAGE_KEY, activeTab);
  }, [activeTab]);

  useEffect(() => {
    if (!availableModules.some((m) => m.id === activeTab)) {
      setActiveTab("overview");
    }
  }, [isSuperAdmin]);

  const handleLogout = async () => {
    await logout();
    notify("Signed out.");
    navigate("/signin");
  };

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return <OverviewTab onJump={setActiveTab} />;
      case "events":
        return <EventsTab />;
      case "projects":
        return <ProjectsTab />;
      case "resources":
        return <ResourcesTab />;
      case "access":
        return isSuperAdmin ? <AccessControlTab /> : <OverviewTab onJump={setActiveTab} />;
      case "team":
        return <TeamTab />;
      case "alumni":
        return <AlumniTab />;
      case "blogs":
        return <BlogsTab />;
      case "achievements":
        return <AchievementsTab />;
      case "email":
        return <EmailBlastTab />;
      case "certificates":
        return <CertificatesTab />;
      case "messages":
        return <MessagesTab />;
      default:
        return <OverviewTab onJump={setActiveTab} />;
    }
  };

  const sidebarInner = (
    <div className="flex h-full flex-col">
      <div className="border-b border-[#25304D] p-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-[#F2D57E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return to Website
        </Link>
        <div className="mt-3 flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt={SITE_NAME}
            className="h-8 w-8 rounded-lg bg-white p-0.5 object-contain"
          />
          <div>
            <div className="font-display text-sm font-bold text-white">{SITE_NAME} CMS</div>
            <div className="text-[11px] text-[#F2D57E]">Admin Control Panel</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {availableModules.map((mod) => {
          const Icon = TAB_ICONS[mod.id];
          const active = activeTab === mod.id;
          return (
            <button
              key={mod.id}
              onClick={() => {
                setActiveTab(mod.id);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                active
                  ? "bg-[#D4AF37]/15 text-[#F2D57E]"
                  : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{mod.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-[#25304D] p-3">
        <div className="mb-2.5 rounded-xl border border-slate-800 bg-[#0d1428] p-3">
          <div className="truncate text-xs font-semibold text-white">{user?.full_name}</div>
          <div className="truncate text-[11px] text-slate-400">{user?.email}</div>
          <span className="mt-1.5 inline-block rounded-full bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-semibold text-[#F2D57E]">
            {user?.role}
          </span>
        </div>
        <button onClick={handleLogout} className="btn-secondary w-full py-2 text-xs">
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0B1020] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[#25304D] bg-[#0e1424] lg:block">
        {sidebarInner}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-[#25304D] bg-[#0e1424]">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarInner}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#25304D] bg-[#0B1020]/90 px-4 py-3 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-lg font-bold text-white">
              {availableModules.find((m) => m.id === activeTab)?.label || "Overview"}
            </h1>
          </div>
          <Link to="/" className="text-xs font-medium text-slate-400 hover:text-[#F2D57E]">
            View Live Site →
          </Link>
        </header>

        <main className="flex-1 p-4 lg:p-6">{renderContent()}</main>
      </div>
    </div>
  );
}
