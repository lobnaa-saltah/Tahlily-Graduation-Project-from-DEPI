import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

export type Locale = "en" | "ar";

type SiteChromeProps = {
  locale: Locale;
  onToggleLocale: () => void;
  variant: "landing" | "auth";
  children: ReactNode;
};

export default function SiteChrome({
  locale,
  onToggleLocale,
  variant,
  children,
}: SiteChromeProps) {
  const isArabic = locale === "ar";
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <div className="site-shell d-flex min-vh-100 flex-column">
      {/* ── Header ──────────────────────────────────────────────── */}
      <header className="site-header">
        <div className="container py-3">
          <div className="d-flex align-items-center justify-content-between gap-3">

            {/* Brand */}
            <Link to="/" className="brand-mark text-decoration-none d-inline-flex align-items-center gap-2">
              <span style={{
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                width: "1.9rem", height: "1.9rem", borderRadius: "0.55rem",
                background: "linear-gradient(135deg, #1e6ff0 0%, #00c2d4 100%)",
                color: "#fff", WebkitTextFillColor: "#fff", fontSize: "0.95rem", fontWeight: 800, flexShrink: 0,
              }}>
                <i className="bi bi-activity" />
              </span>
              {isArabic ? "تحليلي" : "Tahlili"}
            </Link>

            {variant === "landing" ? (
              <>
                {/* Nav links — hidden on mobile */}
                <nav className="d-none d-md-flex align-items-center gap-4" style={{ flex: 1, justifyContent: "center" }}>
                  {[
                    { href: "#journey", en: "How it works", ar: "كيف يعمل" },
                    { href: "#solutions", en: "Features", ar: "المميزات" },
                    { href: "#pricing", en: "Pricing", ar: "الأسعار" },
                    { href: "#about", en: "About", ar: "عن المنصة" },
                  ].map((link) => (
                    <a key={link.href} className="nav-link-minimal" href={link.href}>
                      {isArabic ? link.ar : link.en}
                    </a>
                  ))}
                </nav>

                {/* Right actions */}
                <div className="d-flex align-items-center gap-3">
                  {/* Login Button — Blue with white text */}
                  <Link
                    className="btn btn-teal rounded-pill d-inline-flex align-items-center gap-1"
                    style={{ fontSize: "0.88rem", fontWeight: 600, padding: "0.42rem 1.25rem" }}
                    to="/login"
                  >
                    {isArabic ? "دخول" : "Login"}
                  </Link>

                  {/* Profile Dropdown */}
                  <div className="position-relative">
                    <button
                      className="btn p-0 d-flex align-items-center justify-content-center rounded-circle"
                      style={{
                        width: "38px",
                        height: "38px",
                        border: "1.5px solid var(--border)",
                        background: "var(--surface)",
                        color: "var(--ink-muted)",
                        transition: "all 0.2s ease",
                      }}
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      type="button"
                      aria-label="Profile Menu"
                    >
                      <i className="bi bi-person-circle" style={{ fontSize: "1.35rem", color: "var(--ink-muted)" }} />
                    </button>

                    {dropdownOpen && (
                      <>
                        {/* Click-outside overlay */}
                        <div
                          style={{
                            position: "fixed",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            zIndex: 998,
                          }}
                          onClick={() => setDropdownOpen(false)}
                        />
                        <div
                          className="dropdown-menu show shadow-lg p-2 border-0 rounded-3"
                          style={{
                            position: "absolute",
                            top: "100%",
                            right: 0,
                            marginTop: "0.6rem",
                            minWidth: "180px",
                            zIndex: 999,
                            background: "var(--surface)",
                            border: "1px solid var(--border)",
                          }}
                        >
                          <div
                            className="px-3 py-2 text-muted-navy small fw-semibold"
                            style={{
                              borderBottom: "1px solid var(--border)",
                              marginBottom: "0.4rem",
                              textAlign: isArabic ? "right" : "left",
                            }}
                          >
                            {isArabic ? "خيارات المنصة" : "Platform Options"}
                          </div>

                          {/* Settings Button */}
                          <Link
                            className="dropdown-item d-flex align-items-center gap-2 rounded-2 py-2 px-3"
                            style={{
                              fontSize: "0.88rem",
                              color: "var(--ink)",
                              textAlign: isArabic ? "right" : "left",
                              flexDirection: isArabic ? "row-reverse" : "row",
                            }}
                            to="/settings"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <i className="bi bi-gear" style={{ fontSize: "1rem" }} />
                            <span>{isArabic ? "الإعدادات" : "Settings"}</span>
                          </Link>

                          {/* Language Toggle Button */}
                          <button
                            className="dropdown-item d-flex align-items-center gap-2 rounded-2 py-2 px-3"
                            style={{
                              fontSize: "0.88rem",
                              color: "var(--ink)",
                              background: "none",
                              border: "none",
                              width: "100%",
                              textAlign: isArabic ? "right" : "left",
                              flexDirection: isArabic ? "row-reverse" : "row",
                            }}
                            onClick={() => {
                              setDropdownOpen(false);
                              onToggleLocale();
                            }}
                            type="button"
                          >
                            <i className="bi bi-globe2" style={{ fontSize: "1rem" }} />
                            <span>{isArabic ? "English (EN)" : "العربية (ع)"}</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="d-flex align-items-center gap-2 ms-auto">
                <button
                  className="btn btn-outline-soft rounded-pill px-3 d-inline-flex align-items-center gap-1"
                  style={{ fontSize: "0.83rem", fontWeight: 600, padding: "0.42rem 0.85rem" }}
                  type="button"
                  onClick={onToggleLocale}
                >
                  <i className="bi bi-globe2" />
                  <span>{isArabic ? "EN" : "ع"}</span>
                </button>
                <a className="btn btn-outline-soft rounded-pill" style={{ fontSize: "0.88rem", padding: "0.42rem 1rem" }} href="mailto:support@tahlili.app">
                  {isArabic ? "الدعم" : "Support"}
                </a>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-grow-1">{children}</main>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <footer className="site-footer" id="about">
        <div className="container pt-5 pb-0">
          <div className="row g-4 align-items-start justify-content-between">

            {/* Tahlili – Left */}
            <div className="col-12 col-lg-4">
              <div className="d-flex align-items-center gap-2 mb-3">
                <span style={{
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  width: "1.75rem", height: "1.75rem", borderRadius: "0.5rem",
                  background: "linear-gradient(135deg, #1e6ff0 0%, #00c2d4 100%)",
                  color: "#fff", fontSize: "0.82rem",
                }}>
                  <i className="bi bi-activity" />
                </span>
                <span className="footer-brand">{isArabic ? "تحليلي" : "Tahlili"}</span>
              </div>
              <p className="footer-copy mb-3" style={{ lineHeight: 1.7, maxWidth: "22rem" }}>
                {isArabic
                  ? "منصة تشخيصية حديثة تجمع الأمان والوضوح وسهولة الوصول إلى السجل الصحي في تجربة موثوقة."
                  : "A modern diagnostic platform that blends security, clarity, and effortless access to your lifelong health record."}
              </p>
              <div className="d-flex gap-2">
                {["bi-twitter-x", "bi-linkedin", "bi-facebook"].map((icon) => (
                  <button key={icon} type="button" className="footer-social-btn">
                    <i className={`bi ${icon}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* Platform – Center */}
            <div className="col-6 col-lg-2 mx-lg-auto">
              <p className="footer-heading mb-3">{isArabic ? "المنصة" : "Platform"}</p>
              <div className="footer-links d-grid gap-2">
                <a href="#solutions">{isArabic ? "المميزات" : "Features"}</a>
                <a href="#pricing">{isArabic ? "الأسعار" : "Pricing"}</a>
                <Link to="/dashboard">{isArabic ? "لوحة التحكم" : "Dashboard"}</Link>
              </div>
            </div>

            {/* Legal – Right */}
            <div className="col-6 col-lg-2">
              <p className="footer-heading mb-3">{isArabic ? "القانوني" : "Legal"}</p>
              <div className="footer-links d-grid gap-2">
                <a href="mailto:support@tahlili.app">{isArabic ? "الخصوصية" : "Privacy Policy"}</a>
                <a href="mailto:support@tahlili.app">{isArabic ? "الشروط" : "Terms of Service"}</a>
                <a href="mailto:support@tahlili.app">{isArabic ? "تواصل معنا" : "Contact Us"}</a>
              </div>
            </div>

          </div>

          {/* Copyright bar */}
          <div className="mt-4 py-3 text-center" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <p className="footer-meta mb-0" style={{ fontSize: "0.85rem" }}>
              © 2026 {isArabic ? "تحليلي" : "Tahlili"}. {isArabic ? "جميع الحقوق محفوظة." : "All rights reserved."}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
