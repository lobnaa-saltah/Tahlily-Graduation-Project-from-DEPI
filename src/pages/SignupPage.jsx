import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SiteChrome from "../components/SiteChrome";

export default function SignupPage({ locale, onToggleLocale, onAuthenticated }) {
  const isArabic = locale === "ar";
  const navigate = useNavigate();
  const [role, setRole] = useState("patient");

  const handleSubmit = (event) => {
    event.preventDefault();
    onAuthenticated(role);
    window.localStorage.setItem("tahlili-role", role);
    navigate(role === "patient" ? "/dashboard" : "/provider");
  };

  return (
    <SiteChrome locale={locale} onToggleLocale={onToggleLocale} variant="auth">
      <section className="py-4 py-lg-5">
        <div className="container">
          <div className="signup-shell overflow-hidden shadow-sm">
            <div className="row g-0">
              <div className="col-lg-4">
                <aside className="signup-side h-100">
                  <h2 className="display-6 fw-semibold mb-3">Tahlili</h2>
                  <p className="signup-side-copy mb-5">
                    {isArabic ? "أنشئي حساب كمريض أو صاحب معمل. حساب الأدمن لا يتم إنشاؤه من هنا." : "Create a patient or lab owner account. Admin accounts are not created here."}
                  </p>
                  <div className="signup-side-footer mt-auto">
                    <div className="d-flex align-items-center gap-2 mb-3 text-white-50 small">
                      <i className="bi bi-shield-check" />
                      <span>{isArabic ? "مرحلة واجهة فقط" : "Frontend-only stage"}</span>
                    </div>
                    <div className="divider-light mb-3" />
                    <p className="mb-0 text-white-50 small">{isArabic ? "الربط الخارجي متوقف مؤقتًا." : "External integration is paused for now."}</p>
                  </div>
                </aside>
              </div>

              <div className="col-lg-8">
                <div className="signup-main h-100">
                  <div className="mb-4">
                    <h1 className="display-6 fw-semibold text-ink mb-2">{isArabic ? "إنشاء حساب" : "Create your account"}</h1>
                    <p className="text-secondary mb-0">{isArabic ? "اختاري نوع الحساب المناسب." : "Choose the right account type."}</p>
                  </div>

                  <div className="row g-3 mb-4">
                    <div className="col-md-6">
                      <button type="button" className={`role-card compact text-center w-100 ${role === "patient" ? "active" : ""}`} onClick={() => setRole("patient")}>
                        <div className="role-icon mx-auto mb-2"><i className="bi bi-person" /></div>
                        <strong>{isArabic ? "مريض" : "Patient"}</strong>
                      </button>
                    </div>
                    <div className="col-md-6">
                      <button type="button" className={`role-card compact text-center w-100 ${role === "labOwner" ? "active" : ""}`} onClick={() => setRole("labOwner")}>
                        <div className="role-icon mx-auto mb-2"><i className="bi bi-hospital" /></div>
                        <strong>{isArabic ? "صاحب معمل" : "Lab Owner"}</strong>
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label auth-label">{isArabic ? "الاسم الكامل" : "Full Name"}</label>
                        <input className="form-control form-control-lg auth-control" name="fullName" type="text" required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label auth-label">{isArabic ? "رقم الهاتف" : "Phone Number"}</label>
                        <input className="form-control form-control-lg auth-control" name="phone" type="tel" required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label auth-label">{isArabic ? "الرقم القومي" : "National ID"}</label>
                        <input className="form-control form-control-lg auth-control" name="nationalId" type="text" required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label auth-label">{isArabic ? "البريد الإلكتروني" : "Email"}</label>
                        <input className="form-control form-control-lg auth-control" name="email" type="email" required />
                      </div>
                      <div className="col-12">
                        <label className="form-label auth-label">{isArabic ? "كلمة المرور" : "Password"}</label>
                        <input className="form-control form-control-lg auth-control" name="password" type="password" required />
                      </div>
                    </div>
                    <button className="btn btn-aqua btn-lg rounded-pill w-100 mt-4" type="submit">
                      {isArabic ? "إنشاء الحساب" : "Create Account"}
                      <i className="bi bi-arrow-right ms-2" />
                    </button>
                  </form>

                  <div className="text-center mt-4">
                    <Link to="/login" className="text-decoration-none text-dark fw-semibold">
                      {isArabic ? "لديك حساب؟ سجلي الدخول" : "Already have an account? Login"}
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