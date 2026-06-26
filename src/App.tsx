import { useEffect, useState, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import type { Locale } from "./components/SiteChrome";
import DashboardPage from "./pages/DashboardPage";
import FindProviderPage from "./pages/FindProviderPage";
import LabManagementPage from "./pages/LabManagementPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import MedicalArchivePage from "./pages/MedicalArchivePage";
import ProviderPortalPage from "./pages/ProviderPortalPage";
import SignupPage from "./pages/SignupPage";

type UserRole = "patient" | "labOwner" | "admin";

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  return null;
}

function getRoleHome(role: UserRole) {
  if (role === "patient") return "/dashboard";
  if (role === "labOwner") return "/provider";
  return "/admin";
}

function ProtectedRoute({ children, role, allowed }: { children: ReactNode; role: UserRole | null; allowed: UserRole[] }) {
  if (!role) {
    return <Navigate to="/login" replace />;
  }

  if (!allowed.includes(role)) {
    return <Navigate to={getRoleHome(role)} replace />;
  }

  return children;
}

function AppRoutes() {
  const [locale, setLocale] = useState<Locale>("en");
  const [userRole, setUserRole] = useState<UserRole | null>(() => {
    if (typeof window === "undefined") return null;
    const storedRole = window.localStorage.getItem("tahlili-role");
    return storedRole === "patient" || storedRole === "labOwner" || storedRole === "admin" ? storedRole : null;
  });

  useEffect(() => {
    document.title = locale === "ar" ? "تحليلي" : "Tahlili";
  }, [locale]);

  const toggleLocale = () => {
    setLocale((current) => (current === "en" ? "ar" : "en"));
  };

  const handleAuthenticated = (role: UserRole) => {
    setUserRole(role);
    window.localStorage.setItem("tahlili-role", role);
  };

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage locale={locale} onToggleLocale={toggleLocale} />} />
        <Route path="/login" element={<LoginPage locale={locale} onToggleLocale={toggleLocale} onAuthenticated={handleAuthenticated} />} />
        <Route path="/signup" element={<SignupPage locale={locale} onToggleLocale={toggleLocale} onAuthenticated={handleAuthenticated} />} />
        <Route path="/dashboard" element={<ProtectedRoute role={userRole} allowed={["patient"]}><DashboardPage locale={locale} onToggleLocale={toggleLocale} /></ProtectedRoute>} />
        <Route path="/archive" element={<ProtectedRoute role={userRole} allowed={["patient"]}><MedicalArchivePage locale={locale} onToggleLocale={toggleLocale} /></ProtectedRoute>} />
        <Route path="/provider" element={<ProtectedRoute role={userRole} allowed={["labOwner"]}><ProviderPortalPage locale={locale} onToggleLocale={toggleLocale} /></ProtectedRoute>} />
        <Route path="/find-provider" element={<ProtectedRoute role={userRole} allowed={["patient"]}><FindProviderPage locale={locale} onToggleLocale={toggleLocale} /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute role={userRole} allowed={["admin"]}><LabManagementPage locale={locale} onToggleLocale={toggleLocale} /></ProtectedRoute>} />
        <Route path="/labs" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
