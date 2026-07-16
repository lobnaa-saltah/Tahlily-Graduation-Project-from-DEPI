import { useEffect, useMemo, useState } from "react";
import WorkspaceLayout from "../components/WorkspaceLayout";
import { egyptGovernorates } from "../data/localData";
import { useProfile } from "../hooks/useProfile";
import { supabase } from "../supabase";

export default function ProviderPortalPage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const { userId } = useProfile();
  const [ownLab, setOwnLab] = useState(null);
  const [labLoading, setLabLoading] = useState(true);
  const [labForm, setLabForm] = useState({ name: "", governorate: "Cairo", address: "" });
  const [labFormStatus, setLabFormStatus] = useState("");
  const [creatingLab, setCreatingLab] = useState(false);
  const [availableLabTests, setAvailableLabTests] = useState([]);
  const [patientIdentifier, setPatientIdentifier] = useState("");
  const [patientName, setPatientName] = useState("");
  const [matchedPatient, setMatchedPatient] = useState(null);
  const [selectedTestId, setSelectedTestId] = useState(null);
  const [selectedTests, setSelectedTests] = useState([]);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState(isArabic ? "ابدأ بإدخال اسم أو ID المريض" : "Start by entering patient name or ID");

  useEffect(() => {
    if (!userId) return;
    supabase
      .from("labs")
      .select("*")
      .eq("owner_id", userId)
      .then(({ data }) => {
        setOwnLab(data?.[0] ?? null);
        setLabLoading(false);
      });
    supabase.from("lab_test_catalog").select("*").then(({ data }) => {
      const rows = data ?? [];
      setAvailableLabTests(rows);
      if (rows.length) setSelectedTestId(rows[0].id);
    });
  }, [userId]);

  const [upgrading, setUpgrading] = useState(null);
  const [billingStatus, setBillingStatus] = useState("");

  const plans = [
    { id: "Basic Provider", label: isArabic ? "أساسي" : "Basic", price: "EGP 79/mo" },
    { id: "Pro Lab", label: isArabic ? "برو" : "Pro", price: "EGP 149/mo" },
    { id: "Enterprise", label: isArabic ? "مؤسسات" : "Enterprise", price: "EGP 299/mo" },
  ];

  const handleUpgrade = async (plan) => {
    setUpgrading(plan);
    setBillingStatus("");
    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData.session?.access_token;

    const { data, error } = await supabase.functions.invoke("create-payment-intention", {
      body: { lab_id: ownLab.id, plan },
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    setUpgrading(null);
    if (error || !data?.checkout_url) {
      setBillingStatus(isArabic ? "فشل بدء عملية الدفع" : "Failed to start checkout.");
      return;
    }

    window.location.href = data.checkout_url;
  };

  const handleCreateLab = async (event) => {
    event.preventDefault();
    if (!labForm.name.trim()) return;
    setCreatingLab(true);
    const { data, error } = await supabase
      .from("labs")
      .insert({
        owner_id: userId,
        name: labForm.name.trim(),
        governorate: labForm.governorate,
        address: labForm.address.trim(),
      })
      .select()
      .single();
    setCreatingLab(false);

    if (error) {
      setLabFormStatus(isArabic ? "فشل إنشاء المعمل" : "Failed to create lab.");
      return;
    }
    setOwnLab(data);
  };

  const selectedTest = useMemo(() => availableLabTests.find((test) => test.id === selectedTestId), [selectedTestId, availableLabTests]);

  const identifyPatient = async () => {
    const term = patientIdentifier.trim() || patientName.trim();
    if (!term) return;

    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, phone, national_id")
      .eq("role", "patient")
      .or(`national_id.eq.${term},phone.eq.${term},full_name.ilike.%${term}%`)
      .limit(1);

    const patient = data?.[0] ?? null;
    setMatchedPatient(patient);
    setStatus(
      patient
        ? (isArabic ? `تم العثور على ${patient.full_name}` : `${patient.full_name} matched`)
        : (isArabic ? "المريض غير موجود، لا يمكن الرفع بدون تطابق حساب" : "No matching patient account found. Upload requires a matched patient."),
    );
  };

  const addTest = () => {
    if (!selectedTest || selectedTests.some((test) => test.id === selectedTest.id)) return;
    setSelectedTests((current) => [...current, { ...selectedTest, result: "", flag: "pending" }]);
  };

  const updateTestResult = (testId, result) => {
    setSelectedTests((current) => current.map((test) => test.id === testId ? { ...test, result, flag: result ? "entered" : "pending" } : test));
  };

  const removeTest = (testId) => {
    setSelectedTests((current) => current.filter((test) => test.id !== testId));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    if (!matchedPatient) {
      setStatus(isArabic ? "لازم تتحقق من مريض حقيقي أولاً" : "Verify a matched patient account first.");
      return;
    }

    if (!ownLab) {
      setStatus(isArabic ? "لا يوجد معمل مرتبط بحسابك" : "No lab is linked to your account.");
      return;
    }

    if (!selectedTests.length || selectedTests.some((test) => !String(test.result).trim())) {
      setStatus(isArabic ? "اختار اختبار واحد على الأقل واكتب نتيجته" : "Choose at least one test and enter every result.");
      return;
    }

    let filePath = null;
    if (file) {
      filePath = `${matchedPatient.id}/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage.from("lab-reports").upload(filePath, file);
      if (uploadError) {
        setStatus(isArabic ? "فشل رفع الملف" : "File upload failed.");
        return;
      }
    }

    const { data: result, error: insertError } = await supabase
      .from("lab_results")
      .insert({
        patient_id: matchedPatient.id,
        lab_id: ownLab.id,
        title: String(formData.get("reportTitle") || "Lab Result"),
        category: "Lab Result",
        test_date: String(formData.get("testDate") || new Date().toISOString().slice(0, 10)),
        doctor: String(formData.get("doctor") || ""),
        notes: String(formData.get("notes") || ""),
        file_path: filePath,
      })
      .select()
      .single();

    if (insertError || !result) {
      setStatus(isArabic ? "فشل حفظ النتيجة" : "Failed to save result.");
      return;
    }

    const items = selectedTests.map((test) => ({
      result_id: result.id,
      test_code: test.id,
      test_name: test.name,
      category: test.category,
      unit: test.unit,
      normal_range: test.normal_range,
      result_value: test.result,
      flag: test.flag,
    }));

    await supabase.from("lab_result_items").insert(items);

    setStatus(isArabic ? "تم حفظ نتيجة التحليل وإضافتها لأرشيف المريض" : "Result saved and added to the patient archive.");
    setSelectedTests([]);
    setFile(null);
    setMatchedPatient(null);
    setPatientName("");
    setPatientIdentifier("");
    event.currentTarget.reset();
  };

  if (labLoading) {
    return (
      <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="labOwner">
        <p className="text-secondary">{isArabic ? "جارٍ التحميل..." : "Loading..."}</p>
      </WorkspaceLayout>
    );
  }

  if (!ownLab) {
    return (
      <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="labOwner">
        <section className="content-card mb-4" style={{ maxWidth: 560 }}>
          <h2 className="h5 fw-semibold text-ink mb-2">{isArabic ? "أنشئ معملك أولاً" : "Create your lab first"}</h2>
          <p className="text-secondary small mb-4">
            {isArabic
              ? "حسابك كصاحب معمل غير مرتبط بأي معمل بعد. أدخل بيانات معملك للبدء برفع نتائج التحاليل."
              : "Your lab owner account isn't linked to a lab yet. Enter your lab's details to start uploading results."}
          </p>
          <form onSubmit={handleCreateLab}>
            <label className="form-label small fw-semibold text-secondary">{isArabic ? "اسم المعمل" : "Lab Name"}</label>
            <input
              className="form-control auth-control mb-3"
              value={labForm.name}
              onChange={(event) => setLabForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Central Diagnostic Hub"
              required
            />
            <label className="form-label small fw-semibold text-secondary">{isArabic ? "المحافظة" : "Governorate"}</label>
            <select
              className="form-select auth-control mb-3"
              value={labForm.governorate}
              onChange={(event) => setLabForm((current) => ({ ...current, governorate: event.target.value }))}
            >
              {egyptGovernorates.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <label className="form-label small fw-semibold text-secondary">{isArabic ? "العنوان" : "Address"}</label>
            <input
              className="form-control auth-control mb-3"
              value={labForm.address}
              onChange={(event) => setLabForm((current) => ({ ...current, address: event.target.value }))}
              placeholder={isArabic ? "الحي، المدينة" : "District, City"}
            />
            {labFormStatus && <p className="small text-danger mb-3">{labFormStatus}</p>}
            <button className="btn btn-teal rounded-pill px-4" type="submit" disabled={creatingLab}>
              {creatingLab ? (isArabic ? "جارٍ الإنشاء..." : "Creating...") : (isArabic ? "إنشاء المعمل" : "Create Lab")}
            </button>
          </form>
        </section>
      </WorkspaceLayout>
    );
  }

  return (
    <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="labOwner" searchPlaceholder={isArabic ? "ابحث داخل بوابة المعمل" : "Search lab owner portal"}>
      <section className="dashboard-heading mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <h1 className="display-6 fw-semibold text-ink mb-2">{isArabic ? "بوابة صاحب المعمل" : "Lab Owner Upload Portal"}</h1>
            <p className="text-secondary mb-0 max-copy">
              {isArabic ? "ارفع نتائج التحاليل باسم أو ID المريض، واختار الاختبارات المتاحة مع النورمال رينج." : "Upload patient results by name or ID, with available tests and their normal ranges."}
            </p>
          </div>
          <span className="eyebrow-pill"><i className="bi bi-laptop me-2" />{ownLab?.name ?? (isArabic ? "لا يوجد معمل مرتبط" : "No lab linked")}</span>
        </div>
      </section>

      <section className="content-card mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <div>
            <h2 className="h5 fw-semibold text-ink mb-1">{isArabic ? "الاشتراك" : "Subscription"}</h2>
            <p className="small text-secondary mb-0">
              {isArabic ? "الباقة الحالية" : "Current plan"}: <strong>{ownLab.plan}</strong>
              {" · "}
              <span className={`lab-status ${ownLab.payment_status === "paid" ? "active" : "inactive"}`}>{ownLab.payment_status}</span>
              {ownLab.paid_until && <> · {isArabic ? "حتى" : "until"} {ownLab.paid_until}</>}
            </p>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {plans.map((plan) => (
            <button
              key={plan.id}
              type="button"
              className={`btn rounded-pill px-4 ${ownLab.plan === plan.id ? "btn-aqua" : "btn-outline-soft"}`}
              onClick={() => handleUpgrade(plan.id)}
              disabled={upgrading === plan.id}
            >
              {upgrading === plan.id
                ? (isArabic ? "جارٍ التحويل..." : "Redirecting...")
                : `${plan.label} — ${plan.price}`}
            </button>
          ))}
        </div>
        {billingStatus && <p className="small text-danger mt-2 mb-0">{billingStatus}</p>}
      </section>

      <section className="content-card provider-identify mb-4">
        <h2 className="h5 fw-semibold text-ink mb-3"><i className="bi bi-person-check me-2 text-teal" />{isArabic ? "تحديد المريض" : "Identify Patient"}</h2>
        <div className="row g-3 align-items-end">
          <div className="col-lg-5">
            <label className="form-label small fw-semibold text-secondary">{isArabic ? "اسم المريض" : "Patient Name"}</label>
            <input className="form-control form-control-lg auth-control" value={patientName} onChange={(event) => setPatientName(event.target.value)} placeholder="Sarah Jenkins" />
          </div>
          <div className="col-lg-5">
            <label className="form-label small fw-semibold text-secondary">{isArabic ? "ID أو رقم قومي أو هاتف" : "Patient ID / National ID / Phone"}</label>
            <input className="form-control form-control-lg auth-control" value={patientIdentifier} onChange={(event) => setPatientIdentifier(event.target.value)} />
          </div>
          <div className="col-lg-2">
            <button className="btn btn-teal rounded-pill w-100" type="button" onClick={identifyPatient}>{isArabic ? "تحقق" : "Verify"}</button>
          </div>
        </div>
        <div className="patient-verification mt-3">
          <div className="avatar-chip">{matchedPatient ? matchedPatient.full_name?.slice(0, 1) : "?"}</div>
          <div><p className="mb-1 fw-semibold text-ink">{matchedPatient?.full_name ?? (patientName || patientIdentifier || (isArabic ? "لم يتم التحقق" : "Not verified"))}</p><p className="mb-0 small text-secondary">{status}</p></div>
          <span className="status-pill ms-auto">{matchedPatient ? (isArabic ? "جاهز للرفع" : "Ready") : (isArabic ? "غير جاهز" : "Not ready")}</span>
        </div>
      </section>

      <form onSubmit={handleSubmit}>
        <div className="provider-upload-grid">
          <aside className="content-card metadata-panel">
            <h2 className="h6 text-ink mb-3">{isArabic ? "بيانات التقرير" : "Report Metadata"}</h2>
            <label className="form-label small text-secondary">{isArabic ? "اسم المعمل" : "Lab Name"}</label>
            <input className="form-control auth-control mb-3" value={ownLab?.name ?? ""} disabled />
            <label className="form-label small text-secondary">{isArabic ? "عنوان التقرير" : "Report Title"}</label>
            <input className="form-control auth-control mb-3" name="reportTitle" defaultValue="Lab Result" required />
            <label className="form-label small text-secondary">{isArabic ? "الطبيب" : "Doctor"}</label>
            <input className="form-control auth-control mb-3" name="doctor" placeholder="Dr. Amir Hassan" />
            <label className="form-label small text-secondary">{isArabic ? "تاريخ التحليل" : "Test Date"}</label>
            <input className="form-control auth-control mb-3" name="testDate" type="date" required />
            <label className="form-label small text-secondary">{isArabic ? "ملاحظات" : "Notes"}</label>
            <textarea className="form-control auth-control" name="notes" rows={4} placeholder={isArabic ? "ملاحظة للطبيب أو المريض" : "Short note for patient or doctor"} />
          </aside>

          <section className="content-card upload-panel">
            <div className="d-flex flex-wrap justify-content-between gap-3 align-items-end mb-3">
              <div className="flex-grow-1">
                <label className="form-label small fw-semibold text-secondary">{isArabic ? "الاختبارات المتاحة" : "Available Tests"}</label>
                <select className="form-select auth-control" value={selectedTestId} onChange={(event) => setSelectedTestId(event.target.value)}>
                  {availableLabTests.map((test) => <option key={test.id} value={test.id}>{test.category} - {test.name} ({test.normal_range} {test.unit})</option>)}
                </select>
              </div>
              <button className="btn btn-teal rounded-pill px-4" type="button" onClick={addTest}>{isArabic ? "إضافة اختبار" : "Add Test"}</button>
            </div>

            <div className="test-result-table mb-4">
              <div className="test-result-row header"><span>{isArabic ? "الاختبار" : "Test"}</span><span>{isArabic ? "النطاق الطبيعي" : "Normal Range"}</span><span>{isArabic ? "النتيجة" : "Result"}</span><span /></div>
              {selectedTests.map((test) => (
                <div className="test-result-row" key={test.id}>
                  <span><strong>{test.name}</strong><small>{test.category}</small></span>
                  <span>{test.normal_range} {test.unit}</span>
                  <input className="form-control auth-control" value={test.result} onChange={(event) => updateTestResult(test.id, event.target.value)} placeholder={test.unit} />
                  <button className="btn btn-link text-danger p-0" type="button" onClick={() => removeTest(test.id)}><i className="bi bi-x-circle" /></button>
                </div>
              ))}
              {!selectedTests.length && <div className="empty-state text-center p-4"><i className="bi bi-clipboard2-pulse text-teal fs-3" /><p className="mb-0 mt-2 text-secondary">{isArabic ? "اختاري اختبار من القائمة واضغطي إضافة" : "Pick a test from the list and add it."}</p></div>}
            </div>

            <label className="drop-zone compact-drop" htmlFor="provider-file-input">
              <span className="drop-icon"><i className="bi bi-file-earmark-arrow-up" /></span>
              <strong>{file ? file.name : isArabic ? "إرفاق ملف التقرير اختياري" : "Attach report file optional"}</strong>
              <small>{isArabic ? "PDF أو صورة" : "PDF or image"}</small>
            </label>
            <input className="d-none" id="provider-file-input" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4">
              <span className="small text-secondary">{status}</span>
              <button className="btn btn-aqua rounded-pill px-4" type="submit">{isArabic ? "حفظ ورفع التحليل" : "Save Result"}</button>
            </div>
          </section>
        </div>
      </form>
    </WorkspaceLayout>
  );
}