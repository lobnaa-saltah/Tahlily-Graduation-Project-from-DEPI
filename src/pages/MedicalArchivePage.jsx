import { useEffect, useMemo, useState } from "react";
import WorkspaceLayout from "../components/WorkspaceLayout";
import PageBanner from "../components/PageBanner";
import { useProfile } from "../hooks/useProfile";
import { supabase } from "../supabase";

const archiveFilters = ["All", "Blood", "Imaging", "X-Ray", "Lab Result"];

function getRecordIcon(category) {
  const value = (category || "").toLowerCase();
  if (value.includes("x-ray")) return "bi-badge-hd";
  if (value.includes("imaging") || value.includes("mri")) return "bi-hospital";
  return "bi-droplet-half";
}

export default function MedicalArchivePage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const { userId } = useProfile();
  const [activeFilter, setActiveFilter] = useState("All");
  const [records, setRecords] = useState([]);

  useEffect(() => {
    if (!userId) return;

    supabase
      .from("lab_results")
      .select("id, title, category, test_date, status, notes, file_path, labs(name)")
      .eq("patient_id", userId)
      .order("test_date", { ascending: false })
      .then(({ data }) => {
        setRecords(
          (data ?? []).map((row) => ({
            id: row.id,
            title: row.title,
            category: row.category || "Lab Result",
            providerName: row.labs?.name ?? (isArabic ? "معمل غير معروف" : "Unknown lab"),
            testDate: row.test_date,
            status: row.status,
            notes: row.notes,
            filePath: row.file_path,
          })),
        );
      });
  }, [userId, isArabic]);

  const filteredRecords = activeFilter === "All" ? records : records.filter((record) => record.category.toLowerCase().includes(activeFilter.toLowerCase()));

  const handleView = async (record) => {
    if (!record.filePath) return;
    const { data } = await supabase.storage.from("lab-reports").createSignedUrl(record.filePath, 60);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  };

  const handleDownload = async (record) => {
    if (!record.filePath) return;
    const { data } = await supabase.storage.from("lab-reports").createSignedUrl(record.filePath, 60, { download: true });
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  };

  return (
    <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="patient" searchPlaceholder={isArabic ? "ابحث في الأرشيف" : "Search archive"}>
      <PageBanner
        isArabic={isArabic}
        icon={<><i className="bi bi-folder-fill me-1" />{isArabic ? "الأرشيف الشخصي" : "Personal Archive"}</>}
        title={isArabic ? "الأرشيف الطبي" : "Medical Archive"}
        subtitle={isArabic ? "كل نتائجك وتحاليلك الطبية في خط زمني واحد منظم." : "All your diagnostic history and lab tests in one organized timeline."}
        rightElement={
          <span className="eyebrow-pill-glass">
            <i className="bi bi-folder-check me-2" />
            {isArabic ? "أرشيف سحابي" : "Cloud Archive"}
          </span>
        }
      />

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
          {!filteredRecords.length && (
            <div className="empty-state text-center p-4">
              <i className="bi bi-folder2-open text-teal fs-3" />
              <p className="fw-semibold text-ink mb-0 mt-2">{isArabic ? "لا توجد سجلات بعد" : "No records yet"}</p>
            </div>
          )}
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
                    <button className="btn btn-light rounded-pill px-3" type="button" onClick={() => handleView(record)} disabled={!record.filePath}><i className="bi bi-eye me-2" />{isArabic ? "عرض" : "View"}</button>
                    <button className="btn btn-aqua rounded-pill px-3" type="button" onClick={() => handleDownload(record)} disabled={!record.filePath}><i className="bi bi-download me-2" />{isArabic ? "تحميل" : "Download"}</button>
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