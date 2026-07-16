import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SiteChrome from "../components/SiteChrome";
import { supabase } from "../supabase";

// Admin accounts are created manually via Supabase Dashboard — never via signup
const roles = [
  { id: "patient",  icon: "bi-person",   en: "Patient",   ar: "مريض" },
  { id: "labOwner", icon: "bi-hospital",  en: "Lab Owner", ar: "صاحب معمل" },
];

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
 * Converts a phone number to a synthetic email used internally by Supabase Auth.
 * The user never sees this email — phone is the only identifier shown in the UI.
 */
function phoneToEmail(phone) {
  const digits = phone.replace(/\D/g, "");
  return `tahlili.phone.${digits}@gmail.com`;
}

/** Basic Egyptian phone validation (010/011/012/015 + 8 digits) */
function isValidEgyptianPhone(phone) {
  return /^(010|011|012|015)\d{8}$/.test(phone.replace(/\s/g, ""));
}

export default function SignupPage({ locale, onToggleLocale, onAuthenticated }) {
  const isArabic = locale === "ar";
  const navigate = useNavigate();
  const [role, setRole] = useState("patient");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", msg: "" });

    const formData = new FormData(event.target);
    const fullName  = formData.get("fullName");
    const phone     = formData.get("phone").replace(/\s/g, "");
    const nationalId = formData.get("nationalId");
    const password  = formData.get("password");

    // Validate phone
    if (!isValidEgyptianPhone(phone)) {
      setStatus({
        type: "error",
        msg: isArabic
          ? "رقم الموبايل غير صحيح. يجب أن يبدأ بـ 010 أو 011 أو 012 أو 015"
          : "Invalid phone number. Must start with 010, 011, 012, or 015",
      });
      return;
    }

    setSubmitting(true);

    // Use a synthetic email derived from the phone number — user never sees this
    const syntheticEmail = phoneToEmail(phone);

    const { data, error } = await supabase.auth.signUp({
      email: syntheticEmail,
      password,
      options: {
        data: { role, full_name: fullName, phone, national_id: nationalId },
      },
    });
    setSubmitting(false);

    if (error) {
      // Detect duplicate phone (duplicate synthetic email)
      const isDuplicate = error.message?.toLowerCase().includes("already registered");
      setStatus({
        type: "error",
        msg: isDuplicate
          ? (isArabic ? "رقم الموبايل مسجّل بالفعل. جرّب تسجيل الدخول." : "This phone number is already registered. Try signing in.")
          : (isArabic ? error.message : error.message),
      });
      return;
    }

    if (!data.session) {
      setStatus({
        type: "info",
        msg: isArabic
          ? "تم إنشاء الحساب! يمكنك تسجيل الدخول الآن."
          : "Account created! You can now sign in.",
      });
      return;
    }

    // Fetch the role from the DB (set by a Supabase trigger on signup)
    // Fall back to the selected role if the trigger hasn't run yet
    const dbRole = await fetchRoleFromDb(data.user.id);
    const resolvedRole = dbRole ?? role;

    onAuthenticated(resolvedRole);
    navigate(resolvedRole === "patient" ? "/dashboard" : "/provider");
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
          <div className="auth-enterprise-form-container signup-mode">

            <div className="mb-3">
              <h2 className="auth-enterprise-title">{isArabic ? "إنشاء حساب جديد" : "Create your account"}</h2>
              <p className="auth-enterprise-subtitle">
                {isArabic ? "سجل كعضو جديد في المنصة لبدء الاستخدام." : "Register as a new member to get started."}
              </p>
            </div>

            {/* Role Selector */}
            <div className="ent-role-selector">
              {roles.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`ent-role-btn ${role === item.id ? "active" : ""}`}
                  onClick={() => setRole(item.id)}
                >
                  <i className={`bi ${item.icon}`} />
                  <span>{isArabic ? item.ar : item.en}</span>
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-2 mb-3">
                {/* Full Name */}
                <div className="col-md-6">
                  <label className="ent-form-label">{isArabic ? "الاسم الكامل" : "Full Name"}</label>
                  <div className="ent-input-group">
                    <i className="bi bi-person ent-input-icon" />
                    <input
                      className="ent-form-control"
                      name="fullName"
                      type="text"
                      placeholder={isArabic ? "الاسم الكامل" : "Full Name"}
                      required
                    />
                  </div>
                </div>

                {/* Phone Number — PRIMARY auth identifier */}
                <div className="col-md-6">
                  <label className="ent-form-label">
                    {isArabic ? "رقم الموبايل" : "Mobile Number"}
                    <span className="ms-1 me-1" style={{ color: "var(--blue)", fontSize: "0.75rem" }}>
                      ({isArabic ? "سيُستخدم لتسجيل الدخول" : "used to log in"})
                    </span>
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
                    />
                  </div>
                </div>

                {/* National ID */}
                <div className="col-md-6">
                  <label className="ent-form-label">{isArabic ? "الرقم القومي" : "National ID"}</label>
                  <div className="ent-input-group">
                    <i className="bi bi-card-text ent-input-icon" />
                    <input
                      className="ent-form-control"
                      name="nationalId"
                      type="text"
                      placeholder={isArabic ? "14 رقم" : "14 digits"}
                      maxLength={14}
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="col-md-6">
                  <label className="ent-form-label">{isArabic ? "كلمة المرور" : "Password"}</label>
                  <div className="ent-input-group">
                    <i className="bi bi-lock ent-input-icon" />
                    <input
                      className="ent-form-control"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      minLength={8}
                      required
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
              </div>

              {/* Status message */}
              {status.msg && (
                <div
                  className="d-flex align-items-center gap-2 mb-3 p-2 rounded-3"
                  style={{
                    background: status.type === "error" ? "rgba(239,68,68,0.08)" : "rgba(20,184,166,0.08)",
                    border: `1px solid ${status.type === "error" ? "rgba(239,68,68,0.2)" : "rgba(20,184,166,0.2)"}`,
                  }}
                >
                  <i
                    className={`bi ${status.type === "error" ? "bi-exclamation-circle-fill" : "bi-check-circle-fill"}`}
                    style={{ color: status.type === "error" ? "#ef4444" : "var(--teal)", fontSize: "1rem" }}
                  />
                  <p className="small fw-semibold mb-0" style={{ color: status.type === "error" ? "#ef4444" : "var(--teal)" }}>
                    {status.msg}
                  </p>
                </div>
              )}

              <button className="ent-btn-primary mb-3" type="submit" disabled={submitting}>
                {submitting
                  ? (isArabic ? "جارٍ الإنشاء..." : "Creating...")
                  : (isArabic ? "إنشاء الحساب" : "Create Account")}
                <i className={`bi ${isArabic ? "bi-arrow-left" : "bi-arrow-right"} ms-2`} />
              </button>

              <div className="text-center" style={{ fontSize: "0.85rem", color: "var(--ink-muted)" }}>
                {isArabic ? "لديك حساب بالفعل؟ " : "Already have an account? "}
                <Link to="/login" className="text-decoration-none fw-semibold" style={{ color: "var(--blue)" }}>
                  {isArabic ? "تسجيل الدخول" : "Sign in"}
                </Link>
              </div>
            </form>
          </div>
        </div>

      </div>
    </SiteChrome>
  );
}