import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SiteChrome from "../components/SiteChrome";

const roles = [
  { id: "patient", icon: "bi-person", en: "Patient", ar: "مريض", description: "Access archive, reports, and nearby labs." },
  { id: "labOwner", icon: "bi-hospital", en: "Lab Owner", ar: "صاحب معمل", description: "Upload patient results and normal ranges." },
  { id: "admin", icon: "bi-shield-check", en: "Admin", ar: "أدمن", description: "Manage subscribed labs and account activation." },
];

function getHomePath(role) {
  if (role === "patient") return "/dashboard";
  if (role === "labOwner") return "/provider";
  return "/admin";
}

export default function LoginPage({ locale, onToggleLocale, onAuthenticated }) {
  const isArabic = locale === "ar";
  const navigate = useNavigate();
  const [role, setRole] = useState("patient");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onAuthenticated(role);
    window.localStorage.setItem("tahlili-role", role);
    setStatus(isArabic ? "تم تسجيل الدخول محليًا" : "Local login complete");
    navigate(getHomePath(role));
  };

  return (
    <SiteChrome locale={locale} onToggleLocale={onToggleLocale} variant="auth">
      <section className="py-4 py-lg-5">
        <div className="container">
          {/* Main Auth Shell with native RTL support */}
          <div className="signup-shell overflow-hidden shadow-sm" dir={isArabic ? "rtl" : "ltr"}>
            <div className="row g-0">
              
              {/* Left Column (Branding Side Panel) */}
              <div className="col-lg-4">
                <aside className="signup-side h-100">
                  <h2 className="display-6 fw-semibold mb-3">Tahlili</h2>
                  <p className="signup-side-copy mb-5">
                    {isArabic 
                      ? "مرحباً بك مجدداً في تحليلي. منصتك الطبية المتكاملة لمتابعة نتائج تحاليلك والوصول لأفضل المعامل." 
                      : "Welcome back to Tahlili. Your complete health journey, unified in one secure medical archive."}
                  </p>
                  
                  <div className="signup-side-footer mt-auto">
                    <div className="d-flex align-items-center gap-2 mb-3 text-white-50 small">
                      <i className="bi bi-shield-lock" />
                      <span>{isArabic ? "دخول آمن ومشفر" : "Secure Encrypted Login"}</span>
                    </div>
                    <div className="divider-light mb-3" />
                    <p className="mb-0 text-white-50 small">
                      {isArabic 
                        ? "بياناتك الطبية مشفرة بالكامل ولا يتم مشاركتها مع أي جهة خارجية." 
                        : "Your medical data is fully encrypted and never shared with third parties."}
                    </p>
                  </div>
                </aside>
              </div>

              {/* Right Column (Form Panel) */}
              <div className="col-lg-8">
                <div className="signup-main h-100">
                  
                  {/* Title & Subtitle */}
                  <div className="mb-4">
                    <h1 className="display-6 fw-semibold text-ink mb-2">
                      {isArabic ? "تسجيل الدخول" : "Welcome Back"}
                    </h1>
                    <p className="text-secondary mb-0">
                      {isArabic ? "اختر نوع الحساب وأدخل بياناتك للمتابعة." : "Choose your account type and enter your credentials."}
                    </p>
                  </div>

                  {/* Compact Role Selector (Segmented tabs) */}
                  <div className="row g-2 mb-4">
                    {roles.map((item) => (
                      <div className="col-4" key={item.id}>
                        <button
                          type="button"
                          className={`role-card compact text-center w-100 ${role === item.id ? "active" : ""}`}
                          onClick={() => setRole(item.id)}
                          style={{
                            padding: "0.75rem 0.5rem",
                            borderRadius: "1rem",
                            transition: "all 0.2s ease",
                            border: role === item.id ? "1.5px solid var(--blue)" : "1.5px solid var(--border)",
                            background: role === item.id ? "rgba(30,111,240,0.04)" : "var(--surface)"
                          }}
                        >
                          <div className="role-icon mx-auto mb-1" style={{ fontSize: "1.25rem", color: role === item.id ? "var(--blue)" : "var(--ink-muted)" }}>
                            <i className={`bi ${item.icon}`} />
                          </div>
                          <strong style={{ fontSize: "0.85rem", color: role === item.id ? "var(--ink)" : "var(--ink-muted)" }}>
                            {isArabic ? item.ar : item.en}
                          </strong>
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmit}>
                    {/* Identifier (Email/Phone) */}
                    <div className="mb-3">
                      <label className="form-label auth-label" style={{ display: "block" }}>
                        {isArabic ? "الإيميل أو رقم الهاتف" : "Email or Phone"}
                      </label>
                      <div className="input-group input-group-lg auth-input-group">
                        <span className="input-group-text"><i className="bi bi-envelope" /></span>
                        <input 
                          className="form-control" 
                          name="identifier" 
                          type="text" 
                          placeholder="name@example.com" 
                          required 
                          style={{ fontSize: "0.95rem" }} 
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div className="mb-3">
                      <label className="form-label auth-label" style={{ display: "block" }}>
                        {isArabic ? "كلمة المرور" : "Password"}
                      </label>
                      <div className="input-group input-group-lg auth-input-group">
                        <span className="input-group-text"><i className="bi bi-lock" /></span>
                        <input 
                          className="form-control" 
                          name="password" 
                          type={showPassword ? "text" : "password"} 
                          placeholder="********" 
                          required 
                          style={{ fontSize: "0.95rem" }} 
                        />
                        <button 
                          className="input-group-text btn btn-link text-decoration-none" 
                          type="button" 
                          onClick={() => setShowPassword((current) => !current)}
                        >
                          <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} style={{ color: "var(--ink-muted)" }} />
                        </button>
                      </div>
                    </div>

                    {/* Remember me & Forgot Password */}
                    <div className="d-flex align-items-center justify-content-between mb-4 small gap-2">
                      <div className="form-check d-flex align-items-center gap-1 p-0 m-0">
                        <input 
                          className="form-check-input" 
                          type="checkbox" 
                          id="rememberMe" 
                          style={{ margin: 0, float: "none" }}
                        />
                        <label className="form-check-label text-secondary" htmlFor="rememberMe" style={{ userSelect: "none" }}>
                          {isArabic ? "تذكرني" : "Remember me"}
                        </label>
                      </div>
                      <a href="#forgot" className="text-decoration-none text-teal fw-semibold">
                        {isArabic ? "نسيت كلمة المرور؟" : "Forgot password?"}
                      </a>
                    </div>

                    {/* Note & Status */}
                    <p className="small text-secondary mb-3">
                      {isArabic ? "الدخول الحالي تجريبي بدون ربط خارجي." : "Current login is local only until the backend is ready."}
                    </p>
                    {status && <p className="small text-center text-secondary mb-3">{status}</p>}

                    {/* Submit Button */}
                    <button 
                      className="btn btn-teal btn-lg rounded-pill w-100 d-flex align-items-center justify-content-center gap-2" 
                      type="submit" 
                      style={{ padding: "0.75rem" }}
                    >
                      <span>{isArabic ? "دخول" : "Log In"}</span>
                      <i className={`bi ${isArabic ? "bi-arrow-left" : "bi-arrow-right"}`} />
                    </button>
                  </form>

                  {/* Form Footer Links */}
                  <div className="text-center mt-4 d-flex align-items-center justify-content-center gap-3 small">
                    <Link to="/" className="text-decoration-none text-secondary">
                      {isArabic ? "العودة للرئيسية" : "Back to landing"}
                    </Link>
                    <div style={{ width: "1px", height: "12px", background: "var(--border)" }} />
                    <Link to="/signup" className="text-decoration-none text-teal fw-semibold">
                      {isArabic ? "إنشاء حساب جديد" : "Create an account"}
                    </Link>
                  </div>

                </div>
              </div>

            </div>
          </div>
        </div>
      </section>
    </SiteChrome>
  );
}