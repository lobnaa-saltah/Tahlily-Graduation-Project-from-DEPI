import { useEffect, useState, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import type { Locale } from "./components/SiteChrome";
import DashboardPage from "./pages/DashboardPage";
import FindProviderPage from "./pages/FindProviderPage";
import LabManagementPage from "./pages/LabManagementPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import MedicalArchivePage from "./pages/MedicalArchivePage";
import PaymentResultPage from "./pages/PaymentResultPage";
import ProviderPortalPage from "./pages/ProviderPortalPage";
import SettingsPage from "./pages/SettingsPage";
import SignupPage from "./pages/SignupPage";
import { supabase } from "./supabase";

type UserRole = "patient" | "labOwner" | "admin";

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);
  return null;
}

function getRoleHome(role: UserRole): string {
  if (role === "patient") return "/dashboard";
  if (role === "labOwner") return "/provider";
  return "/admin";
}

function readRole(value: unknown): UserRole | null {
  return value === "patient" || value === "labOwner" || value === "admin" ? value : null;
}

/** Fetches the role from the profiles table — the single source of truth */
async function fetchRoleFromDb(userId: string): Promise<UserRole | null> {
  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();
  return readRole(data?.role);
}

/**
 * Protects a route:
 * - No session  → redirect to /login
 * - Wrong role  → redirect to the user's own home page
 */
function ProtectedRoute({
  children,
  userRole,
  allowed,
  sessionReady,
}: {
  children: ReactNode;
  userRole: UserRole | null;
  allowed: UserRole[];
  sessionReady: boolean;
}) {
  if (!sessionReady) return null; // still loading — don't flash a redirect

  if (userRole === null) {
    return <Navigate to="/login" replace />;
  }

  if (!allowed.includes(userRole)) {
    return <Navigate to={getRoleHome(userRole)} replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const [locale, setLocale] = useState<Locale>("en");
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [sessionReady, setSessionReady] = useState(false);

  const location = useLocation();
  const [footerOverlap, setFooterOverlap] = useState(0);

  useEffect(() => {
    // On mount: check existing session and get role from DB
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (user) {
        const role = await fetchRoleFromDb(user.id);
        setUserRole(role);
      }
      setSessionReady(true);
    });

    // Listen for auth state changes (login / logout)
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const role = await fetchRoleFromDb(session.user.id);
        setUserRole(role);
      } else {
        setUserRole(null);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    document.title = locale === "ar" ? "تحليلي" : "Tahlili";
  }, [locale]);

  useEffect(() => {
    const handleScroll = () => {
      const footer = document.querySelector(".site-footer");
      if (!footer) { setFooterOverlap(0); return; }

      const footerRect = footer.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const visibleFooterHeight = windowHeight - footerRect.top;

      if (visibleFooterHeight > 0) {
        const maxPush = Math.max(0, windowHeight - 180);
        setFooterOverlap(Math.min(visibleFooterHeight, maxPush));
      } else {
        setFooterOverlap(0);
      }
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleScroll);
    const timer = setTimeout(handleScroll, 100);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      clearTimeout(timer);
    };
  }, [location.pathname]);

  const toggleLocale = () => setLocale((c) => (c === "en" ? "ar" : "en"));

  // Called right after a successful login/signup to update state immediately
  const handleAuthenticated = (role: UserRole) => setUserRole(role);

  if (!sessionReady) return null;

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage locale={locale} onToggleLocale={toggleLocale} />} />
        <Route path="/login"  element={<LoginPage  locale={locale} onToggleLocale={toggleLocale} onAuthenticated={handleAuthenticated} />} />
        <Route path="/signup" element={<SignupPage locale={locale} onToggleLocale={toggleLocale} onAuthenticated={handleAuthenticated} />} />

        {/* Patient-only routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute userRole={userRole} allowed={["patient"]} sessionReady={sessionReady}>
            <DashboardPage locale={locale} onToggleLocale={toggleLocale} />
          </ProtectedRoute>
        } />
        <Route path="/archive" element={
          <ProtectedRoute userRole={userRole} allowed={["patient"]} sessionReady={sessionReady}>
            <MedicalArchivePage locale={locale} onToggleLocale={toggleLocale} />
          </ProtectedRoute>
        } />
        <Route path="/find-provider" element={
          <ProtectedRoute userRole={userRole} allowed={["patient"]} sessionReady={sessionReady}>
            <FindProviderPage locale={locale} onToggleLocale={toggleLocale} />
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute userRole={userRole} allowed={["patient"]} sessionReady={sessionReady}>
            <SettingsPage locale={locale} onToggleLocale={toggleLocale} />
          </ProtectedRoute>
        } />

        {/* Lab-owner-only routes */}
        <Route path="/provider" element={
          <ProtectedRoute userRole={userRole} allowed={["labOwner"]} sessionReady={sessionReady}>
            <ProviderPortalPage locale={locale} onToggleLocale={toggleLocale} />
          </ProtectedRoute>
        } />
        <Route path="/payment-result" element={
          <ProtectedRoute userRole={userRole} allowed={["labOwner"]} sessionReady={sessionReady}>
            <PaymentResultPage locale={locale} onToggleLocale={toggleLocale} />
          </ProtectedRoute>
        } />

        {/* Admin-only routes */}
        <Route path="/admin" element={
          <ProtectedRoute userRole={userRole} allowed={["admin"]} sessionReady={sessionReady}>
            <LabManagementPage locale={locale} onToggleLocale={toggleLocale} />
          </ProtectedRoute>
        } />

        <Route path="/labs" element={<Navigate to="/admin" replace />} />
        <Route path="*"     element={<Navigate to="/"      replace />} />
      </Routes>

      {/* Global Floating Support Widget */}
      <div
        className={`floating-support-widget ${locale === "ar" ? "rtl-mode" : ""}`}
        style={{
          transform: footerOverlap > 0 ? `translateY(-${footerOverlap}px)` : "none",
          transition: "transform 0.03s linear",
        }}
      >
        <a href="mailto:support@tahlili.app" className="floating-support-btn" title={locale === "ar" ? "الدعم الفني" : "Technical Support"}>
          <i className="bi bi-headset" />
        </a>
      </div>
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
