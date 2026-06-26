import { useMemo, useState } from "react";
import WorkspaceLayout from "../components/WorkspaceLayout";
import { egyptActivity, subscribedLabs } from "../data/localData";

export default function LabManagementPage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const [labs, setLabs] = useState(subscribedLabs);
  const [filter, setFilter] = useState("all");

  const visibleLabs = useMemo(() => {
    if (filter === "all") return labs;
    return labs.filter((lab) => lab.accountStatus === filter || lab.paymentStatus === filter);
  }, [filter, labs]);

  const totals = useMemo(() => {
    const active = labs.filter((lab) => lab.accountStatus === "active").length;
    const paid = labs.filter((lab) => lab.paymentStatus === "paid").length;
    const revenue = labs.filter((lab) => lab.paymentStatus === "paid").reduce((sum, lab) => sum + lab.monthlyFee, 0);
    return { active, paid, revenue };
  }, [labs]);

  const toggleLabStatus = (labId) => {
    setLabs((current) => current.map((lab) => lab.id === labId ? { ...lab, accountStatus: lab.accountStatus === "active" ? "suspended" : "active" } : lab));
  };

  return (
    <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="admin" searchPlaceholder={isArabic ? "ابحث في المعامل المشتركة" : "Search subscribed labs"}>
      <section className="dashboard-heading mb-4">
        <h1 className="display-6 fw-semibold text-ink mb-2">{isArabic ? "إدارة اشتراكات المعامل" : "Subscribed Labs Management"}</h1>
        <p className="text-secondary mb-0 max-copy">
          {isArabic ? "الأدمن هنا يراجع المعامل المشتركة والباقات المدفوعة ويفعّل أو يوقف حساب المعمل." : "Admins review subscribed labs, payment plans, and activate or suspend lab accounts."}
        </p>
      </section>

      <div className="lab-management-grid mb-4">
        <section className="content-card lab-network-card">
          <p className="small text-secondary text-uppercase mb-2">{isArabic ? "معامل مشتركة داخل مصر" : "Subscribed labs in Egypt"}</p>
          <h2 className="display-5 fw-semibold text-ink mb-2">{labs.length} <span className="h6 text-secondary">{isArabic ? "معامل" : "Labs"}</span></h2>
          <div className="metric-bar mb-2"><div className="metric-bar-fill wide" /></div>
          <p className="small text-secondary mb-0">{isArabic ? "متابعة الاشتراكات والتفعيل من لوحة واحدة" : "Subscription and activation control from one workspace"}</p>
        </section>
        <section className="content-card compact-stat"><i className="bi bi-check-circle text-teal" /><h2 className="h4 text-ink mb-1">{totals.active}</h2><p className="small text-secondary mb-0">{isArabic ? "حسابات نشطة" : "Active accounts"}</p></section>
        <section className="content-card compact-stat"><i className="bi bi-credit-card text-teal" /><h2 className="h4 text-ink mb-1">${totals.revenue}</h2><p className="small text-secondary mb-0">{isArabic ? "إيراد شهري مدفوع" : "Paid monthly revenue"}</p></section>
      </div>

      <section className="content-card mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <h2 className="h5 text-ink mb-0">{isArabic ? "المعامل المشتركة" : "Subscribed Laboratories"}</h2>
          <div className="d-flex flex-wrap gap-2">
            {["all", "active", "suspended", "paid", "overdue"].map((item) => (
              <button className={`time-pill border-0 ${filter === item ? "active" : ""}`} key={item} type="button" onClick={() => setFilter(item)}>{item}</button>
            ))}
          </div>
        </div>

        <div className="table-responsive">
          <table className="table align-middle lab-table mb-0">
            <thead>
              <tr>
                <th>{isArabic ? "المعمل" : "Lab"}</th>
                <th>{isArabic ? "المحافظة" : "Governorate"}</th>
                <th>{isArabic ? "الباقة" : "Plan"}</th>
                <th>{isArabic ? "الدفع" : "Payment"}</th>
                <th>{isArabic ? "حالة الحساب" : "Account"}</th>
                <th>{isArabic ? "الإجراء" : "Action"}</th>
              </tr>
            </thead>
            <tbody>
              {visibleLabs.map((lab) => (
                <tr key={lab.id}>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <div className="report-icon"><i className="bi bi-hospital" /></div>
                      <div><p className="fw-semibold text-ink mb-1">{lab.name}</p><p className="small text-secondary mb-0">{lab.owner}</p></div>
                    </div>
                  </td>
                  <td>{lab.governorate}</td>
                  <td><strong>{lab.plan}</strong><p className="small text-secondary mb-0">${lab.monthlyFee}/mo</p></td>
                  <td><span className={`lab-status ${lab.paymentStatus === "paid" ? "active" : "inactive"}`}>{lab.paymentStatus}</span><p className="small text-secondary mb-0">Until {lab.paidUntil}</p></td>
                  <td><span className={`lab-status ${lab.accountStatus === "active" ? "active" : "inactive"}`}>{lab.accountStatus}</span></td>
                  <td>
                    <button className={`btn rounded-pill px-3 ${lab.accountStatus === "active" ? "btn-outline-danger" : "btn-aqua"}`} type="button" onClick={() => toggleLabStatus(lab.id)}>
                      {lab.accountStatus === "active" ? (isArabic ? "إيقاف" : "Suspend") : isArabic ? "تنشيط" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="row g-4">
        <div className="col-lg-8">
          <section className="content-card heatmap-panel h-100">
            <h2 className="h6 text-ink mb-3">{isArabic ? "نشاط محافظات مصر" : "Egypt Governorates Activity"}</h2>
            {egyptActivity.map((region) => (
              <div className="region-row" key={region.governorate}>
                <span>{region.governorate}</span>
                <div className="region-bar"><div style={{ width: `${region.traffic}%` }} /></div>
                <strong>{region.traffic}% {isArabic ? "نشاط" : "Traffic"}</strong>
              </div>
            ))}
          </section>
        </div>
        <div className="col-lg-4">
          <section className="care-panel h-100">
            <p className="small text-white-50 mb-2">{isArabic ? "صلاحيات الأدمن" : "Admin Controls"}</p>
            <h2 className="h5 text-white mb-3">{isArabic ? "تنشيط وإيقاف المعامل" : "Activate and suspend labs"}</h2>
            <p className="text-white-50 small mb-4">{isArabic ? "الإيقاف هنا يمنع صاحب المعمل من استخدام بوابة الرفع في النسخة النهائية." : "Suspending an account will block lab owner upload access in the final backend version."}</p>
            <div className="security-last-audit mb-3"><i className="bi bi-receipt" /><span>{totals.paid} {isArabic ? "معامل مدفوعة" : "paid labs"}</span></div>
          </section>
        </div>
      </div>
    </WorkspaceLayout>
  );
}