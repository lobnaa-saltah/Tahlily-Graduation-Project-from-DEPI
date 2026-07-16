import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import WorkspaceLayout from "../components/WorkspaceLayout";
import PageBanner from "../components/PageBanner";
import { useProfile } from "../hooks/useProfile";
import { supabase } from "../supabase";

function timeAgo(isoString, isArabic) {
  if (!isoString) return isArabic ? "غير معروف" : "Unknown";
  const diffMs = Date.now() - new Date(isoString).getTime();
  const hours = Math.floor(diffMs / 3600000);
  if (hours < 1) return isArabic ? "الآن" : "Just now";
  if (hours < 24) return isArabic ? `منذ ${hours} ساعة` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return isArabic ? `منذ ${days} يوم` : `${days}d ago`;
}

const vitalMetrics = {
  blood_sugar: { unit: "mg/dL", contexts: ["Fasting", "Post-meal"] },
  blood_pressure: { unit: "mmHg", contexts: ["Sys/Dia"] },
  heart_rate: { unit: "bpm", contexts: ["Resting", "Active"] },
};

export default function DashboardPage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const { profile, userId } = useProfile();
  const [vitals, setVitals] = useState({});
  const [recentReports, setRecentReports] = useState([]);
  const [logMetric, setLogMetric] = useState(null);
  const [logValue, setLogValue] = useState("");
  const [logContext, setLogContext] = useState("");
  const [logSaving, setLogSaving] = useState(false);

  const loadVitals = () => {
    if (!userId) return;
    supabase
      .from("vitals")
      .select("*")
      .eq("patient_id", userId)
      .order("recorded_at", { ascending: false })
      .then(({ data }) => {
        const latestByMetric = {};
        (data ?? []).forEach((row) => {
          if (!latestByMetric[row.metric]) latestByMetric[row.metric] = row;
        });
        setVitals(latestByMetric);
      });
  };

  useEffect(() => {
    if (!userId) return;
    loadVitals();

    supabase
      .from("lab_results")
      .select("id, title, created_at")
      .eq("patient_id", userId)
      .order("created_at", { ascending: false })
      .limit(3)
      .then(({ data }) => {
        setRecentReports(
          (data ?? []).map((report) => ({
            name: report.title,
            date: timeAgo(report.created_at, isArabic),
          })),
        );
      });
  }, [userId, isArabic]);

  const openLogModal = (metric) => {
    setLogMetric(metric);
    setLogValue("");
    setLogContext(vitalMetrics[metric].contexts[0]);
  };

  const handleLogSubmit = async (event) => {
    event.preventDefault();
    if (!logValue.trim() || !logMetric) return;
    setLogSaving(true);
    await supabase.from("vitals").insert({
      patient_id: userId,
      metric: logMetric,
      value: logValue.trim(),
      unit: vitalMetrics[logMetric].unit,
      context: logContext,
    });
    setLogSaving(false);
    setLogMetric(null);
    loadVitals();
  };

  const currentDate = new Date().toLocaleDateString(isArabic ? 'ar-EG' : 'en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  const displayName = profile?.full_name || (isArabic ? "مستخدم" : "there");

  return (
    <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="patient">
      
      {/* ── Dashboard Unified Header ── */}
      <PageBanner
        isArabic={isArabic}
        icon={<><i className="bi bi-activity me-1" />{isArabic ? "الملخص الصحي" : "Health Overview"}</>}
        title={isArabic ? `أهلاً بكِ، ${displayName}` : `Welcome back, ${displayName}`}
        subtitle={isArabic 
          ? `اليوم هو ${currentDate} • مؤشراتكِ الحيوية تبدو ممتازة اليوم.` 
          : `Today is ${currentDate} • Your vitals are looking excellent today.`}
        rightElement={
          <div className="d-flex flex-column flex-sm-row gap-2">
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-white small d-flex align-items-center">
              <i className="bi bi-shield-fill-check me-2 text-info" />
              <span>{isArabic ? "أمان البيانات مفعّل" : "Active Data Shield"}</span>
            </div>
            <div className="bg-white bg-opacity-10 px-3 py-2 rounded-3 text-white small d-flex align-items-center">
              <i className="bi bi-cloud-check me-2 text-info" />
              <span>{isArabic ? "متصل بالسحابة" : "Cloud Synced"}</span>
            </div>
          </div>
        }
      />

      {/* ── Redesigned 3-Column Metrics Section (Normal Cards style with optimized fonts) ── */}
      <div className="db-metrics-grid">
        
        {/* Metric 1: Blood Sugar */}
        <div className="db-card metric-card sugar">
          <div className="db-metric-header">
            <div className="d-flex align-items-center gap-2">
              <div className="db-icon-box sugar">
                <i className="bi bi-droplet-half" />
              </div>
              <span className="db-metric-label mb-0">{isArabic ? "سكر الدم" : "Blood Sugar"}</span>
            </div>
            <button type="button" className="btn btn-sm btn-light rounded-circle" onClick={() => openLogModal("blood_sugar")} aria-label="Log blood sugar">
              <i className="bi bi-plus-lg" />
            </button>
          </div>
          <div className="db-metric-value-wrap">
            <span className="db-metric-value">{vitals.blood_sugar?.value ?? "—"}</span>
            <span className="db-metric-unit">{vitals.blood_sugar?.unit ?? "mg/dL"}</span>
          </div>
          <div className="db-metric-footer">
            <span className="db-metric-time">
              <i className="bi bi-clock me-1" />
              {timeAgo(vitals.blood_sugar?.recorded_at, isArabic)}
            </span>
            <span className="db-metric-context">{vitals.blood_sugar?.context ?? (isArabic ? "صائم" : "Fasting")}</span>
          </div>
        </div>

        {/* Metric 2: Blood Pressure */}
        <div className="db-card metric-card pressure">
          <div className="db-metric-header">
            <div className="d-flex align-items-center gap-2">
              <div className="db-icon-box pressure">
                <i className="bi bi-activity" />
              </div>
              <span className="db-metric-label mb-0">{isArabic ? "ضغط الدم" : "Blood Pressure"}</span>
            </div>
            <button type="button" className="btn btn-sm btn-light rounded-circle" onClick={() => openLogModal("blood_pressure")} aria-label="Log blood pressure">
              <i className="bi bi-plus-lg" />
            </button>
          </div>
          <div className="db-metric-value-wrap">
            <span className="db-metric-value">{vitals.blood_pressure?.value ?? "—"}</span>
            <span className="db-metric-unit">{vitals.blood_pressure?.unit ?? "mmHg"}</span>
          </div>
          <div className="db-metric-footer">
            <span className="db-metric-time">
              <i className="bi bi-clock me-1" />
              {timeAgo(vitals.blood_pressure?.recorded_at, isArabic)}
            </span>
            <span className="db-metric-context">{vitals.blood_pressure?.context ?? (isArabic ? "تلقائي" : "Sys/Dia")}</span>
          </div>
        </div>

        {/* Metric 3: Heart Rate */}
        <div className="db-card metric-card heart">
          <div className="db-metric-header">
            <div className="d-flex align-items-center gap-2">
              <div className="db-icon-box heart">
                <i className="bi bi-heart-pulse-fill" />
              </div>
              <span className="db-metric-label mb-0">{isArabic ? "ضربات القلب" : "Heart Rate"}</span>
            </div>
            <button type="button" className="btn btn-sm btn-light rounded-circle" onClick={() => openLogModal("heart_rate")} aria-label="Log heart rate">
              <i className="bi bi-plus-lg" />
            </button>
          </div>
          <div className="db-metric-value-wrap">
            <span className="db-metric-value">{vitals.heart_rate?.value ?? "—"}</span>
            <span className="db-metric-unit">{vitals.heart_rate?.unit ?? "bpm"}</span>
          </div>
          <div className="db-metric-footer">
            <span className="db-metric-time">
              <i className="bi bi-clock me-1" />
              {timeAgo(vitals.heart_rate?.recorded_at, isArabic)}
            </span>
            <span className="db-metric-context">{vitals.heart_rate?.context ?? (isArabic ? "أثناء الراحة" : "Resting")}</span>
          </div>
        </div>

      </div>

      {/* ── Full-width Vertical Sections ── */}
      <div className="d-flex flex-column gap-4">



        {/* Care Plan — full width */}
        <div className="db-care-card">
          <div className="db-care-content">
            <span className="db-care-badge">{isArabic ? "خطة الرعاية الحالية" : "Active Care Plan"}</span>
            <h3 className="db-care-title">{isArabic ? "متابعة أسبوعية" : "Weekly Follow-up"}</h3>
            <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap w-100">
              <p className="db-care-desc mb-0">
                {isArabic
                  ? "موعد الاستشارة القادم يوم الثلاثاء الساعة 10:00 صباحاً."
                  : "Your next consultation is Tuesday at 10:00 AM."}
              </p>
              <Link className="db-care-btn" to="/find-provider">
                {isArabic ? "حجز موعد معمل" : "Book a Lab"}
              </Link>
            </div>
          </div>
        </div>



        {/* Recent Reports — full width */}
        <div className="db-card">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="h6 fw-bold text-ink mb-0">{isArabic ? "أحدث التقارير" : "Recent Reports"}</h3>
          </div>
          <div className="d-flex flex-column gap-2">
            {!recentReports.length && (
              <p className="small text-secondary mb-0">{isArabic ? "لا توجد تقارير بعد" : "No reports yet"}</p>
            )}
            {recentReports.map((report) => (
              <Link to="/archive" className="db-report-row text-decoration-none" key={report.name}>
                <div className="db-report-icon">
                  <i className="bi bi-file-earmark-medical-fill" />
                </div>
                <div className="min-w-0 flex-grow-1">
                  <p className="db-report-name text-truncate m-0">{report.name}</p>
                  <p className="db-report-meta m-0">{report.date}</p>
                </div>
                <i className="bi bi-chevron-right db-report-arrow" />
              </Link>
            ))}
          </div>
        </div>

      </div>

      {logMetric && (
        <div className="modal d-block" tabIndex={-1} style={{ background: "rgba(0,0,0,0.5)" }} onClick={() => setLogMetric(null)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(event) => event.stopPropagation()}>
            <div className="modal-content p-3">
              <form onSubmit={handleLogSubmit}>
                <h5 className="mb-3">
                  {isArabic ? "تسجيل قياس جديد" : "Log new reading"} — {logMetric.replace("_", " ")}
                </h5>
                <label className="form-label small fw-semibold text-secondary">{isArabic ? "القيمة" : "Value"}</label>
                <input
                  className="form-control auth-control mb-3"
                  value={logValue}
                  onChange={(event) => setLogValue(event.target.value)}
                  placeholder={logMetric === "blood_pressure" ? "120/80" : "e.g. 94"}
                  required
                  autoFocus
                />
                <label className="form-label small fw-semibold text-secondary">{isArabic ? "السياق" : "Context"}</label>
                <select className="form-select auth-control mb-3" value={logContext} onChange={(event) => setLogContext(event.target.value)}>
                  {vitalMetrics[logMetric].contexts.map((context) => <option key={context} value={context}>{context}</option>)}
                </select>
                <div className="d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-light rounded-pill px-3" onClick={() => setLogMetric(null)}>
                    {isArabic ? "إلغاء" : "Cancel"}
                  </button>
                  <button type="submit" className="btn btn-aqua rounded-pill px-3" disabled={logSaving}>
                    {logSaving ? (isArabic ? "جارٍ الحفظ..." : "Saving...") : (isArabic ? "حفظ" : "Save")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </WorkspaceLayout>
  );
}