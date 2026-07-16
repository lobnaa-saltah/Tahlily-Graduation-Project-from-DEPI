import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SiteChrome from "../components/SiteChrome";
import { supabase } from "../supabase";

function readRole(value) {
  return value === "patient" || value === "labOwner" || value === "admin" ? value : null;
}

async function fetchRoleFromDb(userId) {
  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();
  return readRole(data?.role);
}

/**
 * Converts a phone number to the synthetic email used during signup.
 * Must match the same logic in SignupPage so login always finds the right account.
 */
function phoneToEmail(phone) {
  const digits = phone.replace(/\D/g, "");
  return `tahlili.phone.${digits}@gmail.com`;
}

function getHomePath(role) {
  if (role === "patient")  return "/dashboard";
  if (role === "labOwner") return "/provider";
  if (role === "admin")    return "/admin";
  return "/";
}

export default function LoginPage({ locale, onToggleLocale, onAuthenticated }) {
  const isArabic = locale === "ar";
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", msg: "" });
    setSubmitting(true);

    const formData = new FormData(event.target);
    const rawPhone = formData.get("phone").replace(/\s/g, "");
    const password = formData.get("password");

    // Convert phone → synthetic email (same rule as signup)
    const email = phoneToEmail(rawPhone);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);

    if (error) {
      setStatus({
        type: "error",
        msg: isArabic
          ? "رقم الموبايل أو كلمة المرور غير صحيحة"
          : "Incorrect phone number or password",
      });
      return;
    }

    // Role comes exclusively from the DB — the user never selects it
    const role = await fetchRoleFromDb(data.user.id);

    if (!role) {
      await supabase.auth.signOut();
      setStatus({
        type: "error",
        msg: isArabic
          ? "حسابك غير مفعّل. تواصل مع الدعم الفني."
          : "Your account is not activated. Please contact support.",
      });
      return;
    }

    onAuthenticated(role);
    navigate(getHomePath(role));
  };

  return (
    <SiteChrome locale={locale} onToggleLocale={onToggleLocale} variant="auth">
      <div className="auth-enterprise-wrapper" dir={isArabic ? "rtl" : "ltr"}>

        {/* Left Side: Brand Immersive */}
        <div className="auth-enterprise-brand">
          <div className="auth-enterprise-brand-content">
            <h1 className="auth-enterprise-brand-quote">
              {isArabic
                ? "دقة التشخيص تبدأ من بيانات موثوقة ونظام آمن."
                : "Diagnostic precision starts with reliable data and a secure system."}
            </h1>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "1.1rem", lineHeight: 1.6 }}>
              {isArabic
                ? "تحليلي يوفر بيئة عمل متكاملة ومشفرة تماماً للارتقاء بجودة الرعاية الصحية."
                : "Tahlili provides a fully integrated, encrypted workspace to elevate the quality of healthcare."}
            </p>
          </div>

          <div className="d-flex align-items-center gap-2 mt-4" style={{ zIndex: 1, color: "rgba(255,255,255,0.4)", fontSize: "0.85rem" }}>
            <i className="bi bi-shield-check" style={{ fontSize: "1.2rem", color: "var(--cyan)" }} />
            <span>{isArabic ? "أمان بيانات من الدرجة الطبية (HIPAA Compliant)" : "Medical-grade Data Security (HIPAA Compliant)"}</span>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="auth-enterprise-form-area">
          <div className="auth-enterprise-form-container">

            <div className="mb-4">
              <h2 className="auth-enterprise-title">{isArabic ? "تسجيل الدخول" : "Log in to your account"}</h2>
              <p className="auth-enterprise-subtitle">
                {isArabic ? "مرحباً بعودتك! أدخل رقم موبايلك للمتابعة." : "Welcome back! Enter your mobile number to continue."}
              </p>
            </div>

            {/* ✅ Phone number only — no role selector, no email */}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="ent-form-label">
                  {isArabic ? "رقم الموبايل" : "Mobile Number"}
                </label>
                <div className="ent-input-group">
                  <i className="bi bi-telephone ent-input-icon" />
                  <input
                    className="ent-form-control"
                    name="phone"
                    type="tel"
                    placeholder={isArabic ? "01xxxxxxxxx" : "01xxxxxxxxx"}
                    maxLength={11}
                    required
                    autoComplete="tel"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="ent-form-label d-flex justify-content-between">
                  <span>{isArabic ? "كلمة المرور" : "Password"}</span>
                  <a href="#forgot" className="text-decoration-none fw-normal" style={{ color: "var(--blue)" }}>
                    {isArabic ? "نسيت الكلمة؟" : "Forgot?"}
                  </a>
                </label>
                <div className="ent-input-group">
                  <i className="bi bi-lock ent-input-icon" />
                  <input
                    className="ent-form-control"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    className="ent-password-toggle"
                    type="button"
                    onClick={() => setShowPassword((c) => !c)}
                  >
                    <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} />
                  </button>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2 mb-3">
                <input
                  type="checkbox"
                  id="entRememberMe"
                  style={{ width: "1rem", height: "1rem", accentColor: "var(--ink)", margin: 0 }}
                />
                <label htmlFor="entRememberMe" style={{ fontSize: "0.85rem", color: "var(--ink-muted)", userSelect: "none", margin: 0 }}>
                  {isArabic ? "تذكرني لـ 30 يوماً" : "Remember for 30 days"}
                </label>
              </div>

              {/* Status alert */}
              {status.msg && (
                <div
                  className="d-flex align-items-center gap-2 mb-3 p-2 rounded-3"
                  style={{
                    background: status.type === "error" ? "rgba(239,68,68,0.08)" : "rgba(20,184,166,0.08)",
                    border: `1px solid ${status.type === "error" ? "rgba(239,68,68,0.2)" : "rgba(20,184,166,0.2)"}`,
                  }}
                >
                  <i
                    className={`bi ${status.type === "error" ? "bi-exclamation-circle-fill" : "bi-info-circle-fill"}`}
                    style={{ color: status.type === "error" ? "#ef4444" : "var(--teal)", fontSize: "1rem", flexShrink: 0 }}
                  />
                  <p className="small fw-semibold mb-0" style={{ color: status.type === "error" ? "#ef4444" : "var(--teal)" }}>
                    {status.msg}
                  </p>
                </div>
              )}

              <button className="ent-btn-primary mb-3" type="submit" disabled={submitting}>
                {submitting
                  ? (isArabic ? "جارٍ الدخول..." : "Signing in...")
                  : (isArabic ? "تسجيل الدخول" : "Sign in")}
              </button>

              <div className="text-center" style={{ fontSize: "0.85rem", color: "var(--ink-muted)" }}>
                {isArabic ? "ليس لديك حساب؟ " : "Don't have an account? "}
                <Link to="/signup" className="text-decoration-none fw-semibold" style={{ color: "var(--ink)" }}>
                  {isArabic ? "سجل الآن" : "Sign up"}
                </Link>
              </div>
            </form>

          </div>
        </div>

      </div>
    </SiteChrome>
  );
}