import { useEffect, useMemo, useState } from "react";
import WorkspaceLayout from "../components/WorkspaceLayout";
import { egyptGovernorates } from "../data/localData";
import { supabase } from "../supabase";

export default function LabManagementPage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const [labs, setLabs] = useState([]);
  const [filter, setFilter] = useState("all");
  const [showAddLab, setShowAddLab] = useState(false);
  const [newLab, setNewLab] = useState({ name: "", governorate: "Cairo", ownerEmail: "", plan: "Basic Provider", monthlyFee: 79 });
  const [addLabStatus, setAddLabStatus] = useState("");
  const [addingLab, setAddingLab] = useState(false);

  const loadLabs = () => {
    supabase
      .from("labs")
      .select("id, name, owner_id, governorate, plan, monthly_fee, paid_until, payment_status, account_status")
      .then(async ({ data }) => {
        const rows = data ?? [];
        const ownerIds = [...new Set(rows.map((row) => row.owner_id).filter(Boolean))];
        const { data: owners } = ownerIds.length
          ? await supabase.from("profiles").select("id, full_name").in("id", ownerIds)
          : { data: [] };
        const ownerNameById = Object.fromEntries((owners ?? []).map((owner) => [owner.id, owner.full_name]));

        setLabs(
          rows.map((row) => ({
            id: row.id,
            name: row.name,
            owner: ownerNameById[row.owner_id] ?? "—",
            governorate: row.governorate,
            plan: row.plan,
            monthlyFee: row.monthly_fee,
            paidUntil: row.paid_until,
            paymentStatus: row.payment_status,
            accountStatus: row.account_status,
          })),
        );
      });
  };

  useEffect(() => {
    loadLabs();
  }, []);

  const handleAddLab = async (event) => {
    event.preventDefault();
    if (!newLab.name.trim()) return;
    setAddingLab(true);
    setAddLabStatus("");

    let ownerId = null;
    if (newLab.ownerEmail.trim()) {
      const { data: owner } = await supabase
        .from("profiles")
        .select("id")
        .eq("role", "labOwner")
        .ilike("full_name", `%${newLab.ownerEmail.trim()}%`)
        .limit(1)
        .single();
      if (!owner) {
        setAddingLab(false);
        setAddLabStatus(isArabic ? "لم يتم العثور على صاحب معمل بهذا الاسم" : "No matching lab owner found by that name.");
        return;
      }
      ownerId = owner.id;
    }

    const { error } = await supabase.from("labs").insert({
      name: newLab.name.trim(),
      governorate: newLab.governorate,
      owner_id: ownerId,
      plan: newLab.plan,
      monthly_fee: Number(newLab.monthlyFee) || 0,
    });
    setAddingLab(false);

    if (error) {
      setAddLabStatus(isArabic ? "فشل إنشاء المعمل" : "Failed to create lab.");
      return;
    }

    setShowAddLab(false);
    setNewLab({ name: "", governorate: "Cairo", ownerEmail: "", plan: "Basic Provider", monthlyFee: 79 });
    loadLabs();
  };

  const egyptActivity = useMemo(() => {
    const counts = {};
    labs.forEach((lab) => {
      counts[lab.governorate] = (counts[lab.governorate] ?? 0) + 1;
    });
    const max = Math.max(1, ...Object.values(counts));
    return Object.entries(counts)
      .map(([governorate, count]) => ({ governorate, traffic: Math.round((count / max) * 100) }))
      .sort((a, b) => b.traffic - a.traffic);
  }, [labs]);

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

  const toggleLabStatus = async (labId) => {
    const lab = labs.find((item) => item.id === labId);
    if (!lab) return;
    const nextStatus = lab.accountStatus === "active" ? "suspended" : "active";
    const { error } = await supabase.from("labs").update({ account_status: nextStatus }).eq("id", labId);
    if (error) return;
    setLabs((current) => current.map((item) => item.id === labId ? { ...item, accountStatus: nextStatus } : item));
  };

  return (
    <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="admin" searchPlaceholder={isArabic ? "ابحث في المعامل المشتركة" : "Search subscribed labs"}>
      <section className="dashboard-heading mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <h1 className="display-6 fw-semibold text-ink mb-2">{isArabic ? "إدارة اشتراكات المعامل" : "Subscribed Labs Management"}</h1>
            <p className="text-secondary mb-0 max-copy">
              {isArabic ? "الأدمن هنا يراجع المعامل المشتركة والباقات المدفوعة ويفعّل أو يوقف حساب المعمل." : "Admins review subscribed labs, payment plans, and activate or suspend lab accounts."}
            </p>
          </div>
          <button className="btn btn-teal rounded-pill px-4" type="button" onClick={() => setShowAddLab(true)}>
            <i className="bi bi-plus-lg me-2" />{isArabic ? "إضافة معمل" : "Add Lab"}
          </button>
        </div>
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

      {showAddLab && (
        <div className="modal d-block" tabIndex={-1} style={{ background: "rgba(0,0,0,0.5)" }} onClick={() => setShowAddLab(false)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(event) => event.stopPropagation()}>
            <div className="modal-content p-3">
              <form onSubmit={handleAddLab}>
                <h5 className="mb-3">{isArabic ? "إضافة معمل جديد" : "Add new lab"}</h5>

                <label className="form-label small fw-semibold text-secondary">{isArabic ? "اسم المعمل" : "Lab Name"}</label>
                <input
                  className="form-control auth-control mb-3"
                  value={newLab.name}
                  onChange={(event) => setNewLab((current) => ({ ...current, name: event.target.value }))}
                  required
                  autoFocus
                />

                <label className="form-label small fw-semibold text-secondary">{isArabic ? "المحافظة" : "Governorate"}</label>
                <select
                  className="form-select auth-control mb-3"
                  value={newLab.governorate}
                  onChange={(event) => setNewLab((current) => ({ ...current, governorate: event.target.value }))}
                >
                  {egyptGovernorates.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>

                <label className="form-label small fw-semibold text-secondary">{isArabic ? "اسم صاحب المعمل (اختياري)" : "Lab owner full name (optional)"}</label>
                <input
                  className="form-control auth-control mb-3"
                  value={newLab.ownerEmail}
                  onChange={(event) => setNewLab((current) => ({ ...current, ownerEmail: event.target.value }))}
                  placeholder={isArabic ? "يجب أن يكون قد سجل بالفعل كصاحب معمل" : "Must already be signed up as a lab owner"}
                />

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label small fw-semibold text-secondary">{isArabic ? "الباقة" : "Plan"}</label>
                    <select
                      className="form-select auth-control"
                      value={newLab.plan}
                      onChange={(event) => setNewLab((current) => ({ ...current, plan: event.target.value }))}
                    >
                      <option>Basic Provider</option>
                      <option>Pro Lab</option>
                      <option>Enterprise</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold text-secondary">{isArabic ? "الرسوم الشهرية" : "Monthly Fee"}</label>
                    <input
                      className="form-control auth-control"
                      type="number"
                      value={newLab.monthlyFee}
                      onChange={(event) => setNewLab((current) => ({ ...current, monthlyFee: event.target.value }))}
                    />
                  </div>
                </div>

                {addLabStatus && <p className="small text-danger mb-3">{addLabStatus}</p>}

                <div className="d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-light rounded-pill px-3" onClick={() => setShowAddLab(false)}>
                    {isArabic ? "إلغاء" : "Cancel"}
                  </button>
                  <button type="submit" className="btn btn-aqua rounded-pill px-3" disabled={addingLab}>
                    {addingLab ? (isArabic ? "جارٍ الإضافة..." : "Adding...") : (isArabic ? "إضافة" : "Add Lab")}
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