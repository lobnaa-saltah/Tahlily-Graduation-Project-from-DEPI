import { useMemo, useState } from "react";
import WorkspaceLayout from "../components/WorkspaceLayout";
import { availableLabTests, findPatientByIdentifier, saveStoredUpload } from "../data/localData";

export default function ProviderPortalPage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const [patientIdentifier, setPatientIdentifier] = useState("P-200-1001");
  const [patientName, setPatientName] = useState("");
  const [matchedPatient, setMatchedPatient] = useState(null);
  const [selectedTestId, setSelectedTestId] = useState(availableLabTests[0].id);
  const [selectedTests, setSelectedTests] = useState([]);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState(isArabic ? "ابدأ بإدخال اسم أو ID المريض" : "Start by entering patient name or ID");

  const selectedTest = useMemo(() => availableLabTests.find((test) => test.id === selectedTestId), [selectedTestId]);

  const identifyPatient = () => {
    const patient = findPatientByIdentifier(patientIdentifier) || findPatientByIdentifier(patientName);
    setMatchedPatient(patient || null);
    setStatus(patient ? (isArabic ? `تم العثور على ${patient.fullName}` : `${patient.fullName} matched`) : isArabic ? "المريض غير موجود محليًا، يمكن الرفع بالاسم/ID المدخل" : "No local match. You can still upload using the entered name or ID.");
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

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const finalPatientName = matchedPatient?.fullName || patientName.trim();
    const finalPatientId = matchedPatient?.id || patientIdentifier.trim();

    if (!finalPatientName && !finalPatientId) {
      setStatus(isArabic ? "لازم تدخل اسم أو ID المريض" : "Enter patient name or ID first.");
      return;
    }

    if (!selectedTests.length || selectedTests.some((test) => !String(test.result).trim())) {
      setStatus(isArabic ? "اختار اختبار واحد على الأقل واكتب نتيجته" : "Choose at least one test and enter every result.");
      return;
    }

    const record = {
      id: `upload-${Date.now()}`,
      title: String(formData.get("reportTitle") || "Lab Result"),
      labName: String(formData.get("labName") || "Current Lab"),
      patientName: finalPatientName || "Unknown Patient",
      patientId: finalPatientId || "Manual entry",
      testDate: String(formData.get("testDate") || new Date().toISOString().slice(0, 10)),
      doctor: String(formData.get("doctor") || ""),
      notes: String(formData.get("notes") || ""),
      fileName: file?.name || "No attachment",
      tests: selectedTests,
    };

    saveStoredUpload(record);
    setStatus(isArabic ? "تم حفظ نتيجة التحليل محليًا وإضافتها لأرشيف المريض" : "Result saved locally and added to the patient archive.");
    setSelectedTests([]);
    setFile(null);
    event.currentTarget.reset();
  };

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
          <span className="eyebrow-pill"><i className="bi bi-laptop me-2" />{isArabic ? "بدون ربط خارجي الآن" : "Local flow only"}</span>
        </div>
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
          <div className="avatar-chip">{matchedPatient ? matchedPatient.fullName.slice(0, 1) : "?"}</div>
          <div><p className="mb-1 fw-semibold text-ink">{matchedPatient?.fullName ?? (patientName || patientIdentifier || (isArabic ? "مدخل يدوي" : "Manual entry"))}</p><p className="mb-0 small text-secondary">{status}</p></div>
          <span className="status-pill ms-auto">{isArabic ? "جاهز للرفع" : "Ready"}</span>
        </div>
      </section>

      <form onSubmit={handleSubmit}>
        <div className="provider-upload-grid">
          <aside className="content-card metadata-panel">
            <h2 className="h6 text-ink mb-3">{isArabic ? "بيانات التقرير" : "Report Metadata"}</h2>
            <label className="form-label small text-secondary">{isArabic ? "اسم المعمل" : "Lab Name"}</label>
            <input className="form-control auth-control mb-3" name="labName" defaultValue="Central Diagnostic Hub" required />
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
                  {availableLabTests.map((test) => <option key={test.id} value={test.id}>{test.category} - {test.name} ({test.normalRange} {test.unit})</option>)}
                </select>
              </div>
              <button className="btn btn-teal rounded-pill px-4" type="button" onClick={addTest}>{isArabic ? "إضافة اختبار" : "Add Test"}</button>
            </div>

            <div className="test-result-table mb-4">
              <div className="test-result-row header"><span>{isArabic ? "الاختبار" : "Test"}</span><span>{isArabic ? "النطاق الطبيعي" : "Normal Range"}</span><span>{isArabic ? "النتيجة" : "Result"}</span><span /></div>
              {selectedTests.map((test) => (
                <div className="test-result-row" key={test.id}>
                  <span><strong>{test.name}</strong><small>{test.category}</small></span>
                  <span>{test.normalRange} {test.unit}</span>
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