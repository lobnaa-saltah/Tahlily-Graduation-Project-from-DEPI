import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import type { Locale } from "./SiteChrome";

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

const patientNavItems = [
  { to: "/dashboard", icon: "bi-journal-text", en: "Dashboard", ar: "لوحة التحكم" },
  { to: "/archive", icon: "bi-clock-history", en: "Archive", ar: "الأرشيف" },
  { to: "/find-provider", icon: "bi-geo-alt", en: "Find Lab", ar: "اعثر على معمل" },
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

  const handleLogout = () => {
    window.localStorage.removeItem("tahlili-role");
  };

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div>
          <div className="d-flex align-items-start justify-content-between mb-4">
            <div>
              <p className="sidebar-brand mb-1">TAHLILI</p>
              <p className="sidebar-subtle mb-0">
                {isPatient
                  ? isArabic
                    ? "تجربة المريض"
                    : "Patient workspace"
                  : isAdmin
                    ? isArabic
                      ? "لوحة الأدمن"
                      : "Admin workspace"
                  : isArabic
                    ? "صاحب المعمل"
                    : "Lab owner workspace"}
              </p>
            </div>
            <button type="button" className="btn btn-icon-soft" onClick={onToggleLocale} aria-label="Toggle language">
              <i className="bi bi-globe" />
            </button>
          </div>

          <nav className="sidebar-nav d-grid gap-2">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
                <i className={`bi ${item.icon}`} />
                <span>{isArabic ? item.ar : item.en}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-actions">
          <Link className="btn btn-teal rounded-pill w-100 mb-3" to={isPatient ? "/find-provider" : isAdmin ? "/admin" : "/provider"}>
            <i className={`bi ${isPatient ? "bi-geo-alt" : isAdmin ? "bi-shield-check" : "bi-plus-lg"} me-2`} />
            {isPatient
              ? isArabic
                ? "ابحث عن معمل"
                : "Find Lab"
              : isAdmin
                ? isArabic
                  ? "إدارة الاشتراكات"
                  : "Manage Labs"
                : isArabic
                  ? "رفع تحليل"
                  : "Upload Result"}
          </Link>
          <div className="d-grid gap-2 small">
            <a href="mailto:support@tahlili.app" className="sidebar-link subtle">
              <i className="bi bi-question-circle" />
              <span>{isArabic ? "الدعم" : "Support"}</span>
            </a>
            <a href="/" className="sidebar-link subtle" onClick={handleLogout}>
              <i className="bi bi-box-arrow-left" />
              <span>{isArabic ? "تسجيل الخروج" : "Logout"}</span>
            </a>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-topbar">
          <div className="d-flex flex-wrap align-items-center gap-3 gap-lg-4">
            <p className="dashboard-brand mb-0">{isArabic ? "تحليلي" : "Tahlili"}</p>
            <div className="d-flex flex-wrap gap-3 small text-secondary">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to}>
                  {isArabic ? item.ar : item.en}
                </NavLink>
              ))}
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="search-pill">
              <i className="bi bi-search" />
              {onSearchChange ? (
                <input
                  aria-label={searchPlaceholder ?? "Search"}
                  placeholder={searchPlaceholder ?? (isArabic ? "ابحث" : "Search")}
                  type="search"
                  value={searchValue ?? ""}
                  onChange={(event) => onSearchChange(event.target.value)}
                />
              ) : (
                <span>{searchPlaceholder ?? (isArabic ? "ابحث في السجل الطبي" : "Search medical records")}</span>
              )}
            </div>
            <Link className="btn btn-teal rounded-pill px-3" to={isPatient ? "/find-provider" : isAdmin ? "/admin" : "/provider"}>
              {isPatient ? (isArabic ? "معمل" : "Find Lab") : isAdmin ? (isArabic ? "اشتراكات" : "Labs") : isArabic ? "رفع" : "Upload"}
            </Link>
            <div className="avatar-chip">T</div>
          </div>
        </div>

        <div className="dashboard-content">{children}</div>
      </main>
    </div>
  );
}