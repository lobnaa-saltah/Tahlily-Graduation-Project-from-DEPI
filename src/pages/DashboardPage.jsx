import { Link } from "react-router-dom";
import WorkspaceLayout from "../components/WorkspaceLayout";
import { getStoredUploads } from "../data/localData";

const summaryCards = [
  { title: "Blood Sugar", value: "94", unit: "mg/dL", status: "Normal", icon: "bi-droplet-half", accent: "success" },
  { title: "Heart Rate", value: "72", unit: "bpm", status: "Stable", icon: "bi-heart-fill", accent: "danger" },
];

export default function DashboardPage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const uploadedReports = getStoredUploads().slice(0, 3);
  const recentReports = uploadedReports.length
    ? uploadedReports.map((report) => report.title)
    : ["Lipid Profile", "Full Blood Count", "Vitamin D Panel"];

  const handleLogout = () => window.localStorage.removeItem("tahlili-role");

  return (
    <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="patient">
      <section className="dashboard-heading mb-4">
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
          <div>
            <h1 className="display-6 fw-semibold text-ink mb-2">{isArabic ? "رحلة التشخيص" : "Diagnostic Journey"}</h1>
            <p className="text-secondary mb-0 max-copy">{isArabic ? "ملخص سريع لنتائجك وسجلك الطبي." : "A clear summary of your reports, vitals, and archive."}</p>
          </div>
          <span className="eyebrow-pill"><i className="bi bi-shield-check me-2" />{isArabic ? "محلي الآن" : "Local data"}</span>
        </div>
      </section>

      <div className="dashboard-grid">
        <div className="dashboard-center">
          <section className="content-card mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h2 className="h5 mb-1">{isArabic ? "ملخص الحالة الصحية" : "Health Summary"}</h2>
                <p className="small text-secondary mb-0">{isArabic ? "أحدث المؤشرات" : "Latest biometrics"}</p>
              </div>
              <Link to="/archive" className="text-decoration-none text-teal small fw-semibold">{isArabic ? "عرض الأرشيف" : "View archive"}</Link>
            </div>
            <div className="row g-3">
              {summaryCards.map((card) => (
                <div className="col-md-6" key={card.title}>
                  <article className={`summary-card ${card.accent}`}>
                    <div className="d-flex justify-content-between align-items-start mb-4">
                      <div className={`summary-icon bg-${card.accent}-subtle text-${card.accent}`}><i className={`bi ${card.icon}`} /></div>
                      <span className="status-pill">{card.status}</span>
                    </div>
                    <p className="small text-secondary mb-1 text-uppercase">{card.title}</p>
                    <div className="d-flex align-items-end gap-2"><span className="display-6 fw-semibold text-ink">{card.value}</span><span className="text-secondary mb-2">{card.unit}</span></div>
                  </article>
                </div>
              ))}
            </div>
          </section>

          <section className="content-card analytics-card">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
              <div>
                <h2 className="h5 mb-1">{isArabic ? "متابعة المؤشرات" : "Analytics Tracker"}</h2>
                <p className="small text-secondary mb-0">{isArabic ? "تطور السكر خلال آخر شهر" : "Blood sugar trends over the last month"}</p>
              </div>
              <span className="time-pill active">30 {isArabic ? "يوم" : "Days"}</span>
            </div>
            <div className="chart-area"><div className="chart-line" /><div className="chart-point point-1" /><div className="chart-point point-2" /><div className="chart-point point-3" /><div className="chart-point point-4" /></div>
            <div className="chart-labels"><span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span></div>
          </section>
        </div>

        <aside className="dashboard-right">
          <section className="care-panel mb-4">
            <p className="small text-white-50 mb-2">{isArabic ? "خطة الرعاية" : "Care Plan"}</p>
            <h2 className="h4 text-white mb-3">{isArabic ? "متابعة أسبوعية" : "Weekly Follow-up"}</h2>
            <p className="text-white-50 mb-4 small">{isArabic ? "موعدك القادم الثلاثاء 10 صباحًا." : "Your next consultation is Tuesday at 10:00 AM."}</p>
            <Link className="btn btn-aqua rounded-pill w-100" to="/find-provider">{isArabic ? "احجز معمل" : "Book a Lab"}</Link>
          </section>
          <section className="content-card mb-4">
            <h2 className="h6 mb-3">{isArabic ? "أحدث التقارير" : "Recent Reports"}</h2>
            <div className="d-grid gap-3">
              {recentReports.map((report) => (
                <div className="report-item" key={report}>
                  <div className="report-icon"><i className="bi bi-file-earmark-medical" /></div>
                  <div className="flex-grow-1"><p className="mb-1 fw-semibold text-ink small">{report}</p><p className="mb-0 text-secondary smaller">Local record</p></div>
                  <Link className="btn btn-link text-teal p-0" to="/archive"><i className="bi bi-eye" /></Link>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
      <Link className="floating-action-btn" to="/find-provider" aria-label="Find lab"><i className="bi bi-plus-lg" /></Link>
    </WorkspaceLayout>
  );
}