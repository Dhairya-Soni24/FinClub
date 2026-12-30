import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import { ToastProvider } from "./context/ToastContext";
import { PublicLayout } from "./components/PublicLayout";
import {
  AchievementsPage,
  AlumniPage,
  BlogsPage,
  ContactPage,
  EventsPage,
  HomePage,
  ProjectsPage,
  ResourcesPage,
  TeamPage,
} from "./pages/PublicPages";
import { SignInPage } from "./pages/SignInPage";
import { AdminLayout } from "./pages/admin/AdminLayout";
import { Loader2, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const { loading, user, isAdmin } = useApp();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1020] text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin text-[#D4AF37]" />
      </div>
    );
  }
  if (!user) return <Navigate to="/signin" replace />;
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1020] px-4 text-center">
        <ShieldAlert className="h-12 w-12 text-red-400" />
        <h1 className="mt-4 font-display text-2xl font-bold text-white">Access Denied</h1>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          Your account ({user.email}) has the <b>{user.role}</b> role. Only{" "}
          <b>CONTENT_ADMIN</b> and <b>SUPER_ADMIN</b> can access the Admin Control Panel.
        </p>
        <Link to="/" className="btn-primary mt-6">
          Return to Website
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/blogs" element={<BlogsPage />} />
              <Route path="/team" element={<TeamPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/alumni" element={<AlumniPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>
            <Route path="/signin" element={<SignInPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <AdminLayout />
                </ProtectedAdminRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ToastProvider>
  );
}
