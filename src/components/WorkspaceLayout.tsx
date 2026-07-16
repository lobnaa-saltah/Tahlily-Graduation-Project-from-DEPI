import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import type { Locale } from "./SiteChrome";
import { supabase } from "../supabase";

type UserRole = "patient" | "labOwner" | "admin";

type WorkspaceLayoutProps = {
  locale: Locale;
  onToggleLocale: () => void;
  children: ReactNode;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  role: UserRole;
};

import type { ReactNode } from "react";

const patientNavItems = [
  { to: "/dashboard", icon: "bi-journal-text", en: "Dashboard", ar: "لوحة التحكم" },
  { to: "/archive", icon: "bi-clock-history", en: "Archive", ar: "الأرشيف" },
  { to: "/find-provider", icon: "bi-geo-alt", en: "Find Lab", ar: "اعثر على معمل" },
  { to: "/settings", icon: "bi-gear", en: "Settings", ar: "الإعدادات" },
];

const labOwnerNavItems = [{ to: "/provider", icon: "bi-cloud-arrow-up", en: "Upload Results", ar: "رفع التحاليل" }];
const adminNavItems = [{ to: "/admin", icon: "bi-diagram-3", en: "Subscribed Labs", ar: "المعامل المشتركة" }];

function getWorkspaceNav(role: UserRole) {
  if (role === "patient") return patientNavItems;
  if (role === "admin") return adminNavItems;
  return labOwnerNavItems;
}

export default function WorkspaceLayout({
  locale,
  onToggleLocale,
  children,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  role,
}: WorkspaceLayoutProps) {
  const isArabic = locale === "ar";
  const navItems = getWorkspaceNav(role);
  const isPatient = role === "patient";
  const isAdmin = role === "admin";

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogoutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setShowLogoutConfirm(true);
  };

  const confirmLogout = async () => {
    await supabase.auth.signOut();
    window.localStorage.removeItem("tahlili-role");
    window.location.href = "/";
  };

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">

        {/* ── Brand ── */}
        <div>
          <div className="mb-4">
            <p className="sidebar-brand mb-1">TAHLILI</p>
            <p className="sidebar-subtle mb-0">
              {isPatient
                ? isArabic ? "تجربة المريض" : "Patient workspace"
                : isAdmin
                  ? isArabic ? "لوحة الأدمن" : "Admin workspace"
                  : isArabic ? "صاحب المعمل" : "Lab owner workspace"}
            </p>
          </div>

          {/* ── Main Nav ── */}
          <nav className="sidebar-nav d-grid gap-1 mb-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
              >
                <i className={`bi ${item.icon}`} />
                <span>{isArabic ? item.ar : item.en}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* ── Bottom Actions ── */}
        <div className="sidebar-actions">
          {!isPatient && (
            <Link className="btn btn-teal rounded-pill w-100 mb-3" to={isAdmin ? "/admin" : "/provider"}>
              <i className={`bi ${isAdmin ? "bi-shield-check" : "bi-plus-lg"} me-2`} />
              {isAdmin
                ? isArabic ? "إدارة الاشتراكات" : "Manage Labs"
                : isArabic ? "رفع تحليل" : "Upload Result"}
            </Link>
          )}
          <div className="d-grid gap-1 small">
            <a href="mailto:support@tahlili.app" className="sidebar-link subtle">
              <i className="bi bi-question-circle" />
              <span>{isArabic ? "الدعم" : "Support"}</span>
            </a>
            <a href="/" className="sidebar-link subtle" onClick={handleLogoutClick}>
              <i className="bi bi-box-arrow-left" />
              <span>{isArabic ? "تسجيل الخروج" : "Logout"}</span>
            </a>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-content">{children}</div>
      </main>

      {/* ── Beautiful Logout Confirm Dialog ── */}
      {showLogoutConfirm && (
        <div className="modal-backdrop-custom">
          <div className="modal-dialog-custom">
            <div className="modal-icon-custom">
              <i className="bi bi-box-arrow-left" />
            </div>
            <h3 className="modal-title-custom">
              {isArabic ? "تسجيل الخروج" : "Logout"}
            </h3>
            <p className="modal-text-custom">
              {isArabic
                ? "هل أنت متأكد من رغبتك في تسجيل الخروج من حسابك؟"
                : "Are you sure you want to logout of your account?"}
            </p>
            <div className="modal-actions-custom">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setShowLogoutConfirm(false)}
              >
                {isArabic ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                className="btn-modal-confirm"
                onClick={confirmLogout}
              >
                {isArabic ? "تأكيد الخروج" : "Confirm Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}