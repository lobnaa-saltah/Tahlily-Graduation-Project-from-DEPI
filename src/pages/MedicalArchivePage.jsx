import { useMemo, useState } from "react";
import WorkspaceLayout from "../components/WorkspaceLayout";
import { getStoredUploads, medicalRecords } from "../data/localData";

const archiveFilters = ["All", "Blood", "Imaging", "X-Ray", "Lab Result"];

function getRecordIcon(category) {
  if (category.toLowerCase().includes("x-ray")) return "bi-badge-hd";
  if (category.toLowerCase().includes("imaging") || category.toLowerCase().includes("mri")) return "bi-hospital";
  return "bi-droplet-half";
}

export default function MedicalArchivePage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const [activeFilter, setActiveFilter] = useState("All");
  const storedUploads = getStoredUploads();

  const records = useMemo(() => {
    const uploadedRecords = storedUploads.map((upload) => ({
      id: upload.id,
      title: upload.title,
      category: "Lab Result",
      providerName: upload.labName,
      testDate: upload.testDate,
      status: "new",
      notes: `${upload.tests.length} test result(s) uploaded locally`,
    }));
    return [...uploadedRecords, ...medicalRecords];
  }, [storedUploads]);

  const filteredRecords = activeFilter === "All" ? records : records.filter((record) => record.category.toLowerCase().includes(activeFilter.toLowerCase()));

  return (
    <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="patient" searchPlaceholder={isArabic ? "ابحث في الأرشيف" : "Search archive"}>
      <section className="dashboard-heading mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <h1 className="display-6 fw-semibold text-ink mb-2">{isArabic ? "الأرشيف الطبي" : "Medical Archive"}</h1>
            <p className="text-secondary mb-0">{isArabic ? "كل نتائجك في خط زمني واحد." : "All your diagnostic history in one timeline."}</p>
          </div>
          <span className="eyebrow-pill"><i className="bi bi-folder-check me-2" />{isArabic ? "محلي مؤقتًا" : "Local archive"}</span>
        </div>
      </section>

      <div className="content-card archive-card">
        <div className="archive-toolbar mb-4">
          <div className="d-flex flex-wrap gap-2">
            <span className="small fw-semibold text-secondary me-2 align-self-center">{isArabic ? "نوع التشخيص" : "Diagnostic type"}:</span>
            {archiveFilters.map((filter) => (
              <button className={`time-pill border-0 ${activeFilter === filter ? "active" : ""}`} key={filter} onClick={() => setActiveFilter(filter)} type="button">
                {isArabic && filter === "All" ? "الكل" : filter}
              </button>
            ))}
          </div>
        </div>

        <div className="archive-timeline">
          {filteredRecords.map((record) => (
            <article className="archive-item" key={record.id}>
              <div className="archive-node"><i className={`bi ${getRecordIcon(record.category)}`} /></div>
              <div className="archive-result flex-grow-1">
                <div className="d-flex flex-wrap justify-content-between gap-3 align-items-center">
                  <div>
                    <h2 className="h5 text-ink mb-1">{record.title}</h2>
                    <p className="mb-0 small text-secondary">{new Date(record.testDate).toLocaleDateString()} · {record.providerName}</p>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    <button className="btn btn-light rounded-pill px-3" type="button"><i className="bi bi-eye me-2" />{isArabic ? "عرض" : "View"}</button>
                    <button className="btn btn-aqua rounded-pill px-3" type="button"><i className="bi bi-download me-2" />{isArabic ? "تحميل" : "Download"}</button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </WorkspaceLayout>
  );
}