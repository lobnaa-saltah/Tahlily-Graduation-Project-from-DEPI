import { useMemo, useState } from "react";
import WorkspaceLayout from "../components/WorkspaceLayout";
import { egyptGovernorates, publicLabs } from "../data/localData";

function getMaxPriceFromRange(priceRange) {
  const prices = priceRange.match(/\d[\d,]*/g)?.map((value) => Number(value.replace(/,/g, ""))) ?? [];
  return prices.length ? Math.max(...prices) : 0;
}

function createOpenStreetMapUrl(lab) {
  const delta = 0.045;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lab.lng - delta}%2C${lab.lat - delta}%2C${lab.lng + delta}%2C${lab.lat + delta}&layer=mapnik&marker=${lab.lat}%2C${lab.lng}`;
}

export default function FindProviderPage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const [query, setQuery] = useState("");
  const [governorate, setGovernorate] = useState("All");
  const [price, setPrice] = useState(2500);
  const [selectedLabId, setSelectedLabId] = useState(publicLabs[0].id);
  const [bookingStatus, setBookingStatus] = useState("");

  const filteredLabs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return publicLabs.filter((lab) => {
      const searchableText = [lab.name, lab.location, lab.governorate, lab.priceRange, lab.turnaround, ...lab.specialties].join(" ").toLowerCase();
      const matchesSearch = !normalizedQuery || searchableText.includes(normalizedQuery);
      const matchesGovernorate = governorate === "All" || lab.governorate === governorate;
      const matchesPrice = getMaxPriceFromRange(lab.priceRange) <= price;
      return matchesSearch && matchesGovernorate && matchesPrice;
    });
  }, [governorate, price, query]);

  const selectedLab = filteredLabs.find((lab) => lab.id === selectedLabId) ?? filteredLabs[0] ?? publicLabs[0];
  const mapSrc = createOpenStreetMapUrl(selectedLab);

  return (
    <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="patient" searchPlaceholder={isArabic ? "ابحث عن معمل" : "Search lab or test"} searchValue={query} onSearchChange={setQuery}>
      <div className="find-lab-grid">
        <aside className="content-card find-lab-sidebar">
          <div className="d-flex justify-content-between align-items-start mb-4">
            <div>
              <h1 className="h4 fw-semibold text-ink mb-1">{isArabic ? "اعثر على معمل" : "Find a Lab"}</h1>
              <p className="small text-secondary mb-0">{filteredLabs.length} {isArabic ? "نتيجة في مصر" : "matching labs in Egypt"}</p>
            </div>
            <i className="bi bi-sliders text-teal" />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold text-secondary">{isArabic ? "بحث سريع" : "Quick search"}</label>
            <input className="form-control form-control-lg auth-control" placeholder={isArabic ? "مثال: Alfa أو MRI أو Dokki" : "Try Alfa, MRI, or Dokki"} type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>

          <div className="row g-2 mb-3">
            <div className="col-6">
              <label className="form-label small fw-semibold text-secondary">{isArabic ? "المحافظة" : "Governorate"}</label>
              <select className="form-select auth-control" value={governorate} onChange={(event) => setGovernorate(event.target.value)}>
                <option value="All">{isArabic ? "كل مصر" : "All Egypt"}</option>
                {egyptGovernorates.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div className="col-6">
              <label className="form-label small fw-semibold text-secondary">{isArabic ? "المدى" : "Distance"}</label>
              <select className="form-select auth-control"><option>{isArabic ? "الأقرب أولًا" : "Nearest first"}</option></select>
            </div>
          </div>

          <div className="mb-4">
            <div className="d-flex justify-content-between mb-2 small text-secondary">
              <span>{isArabic ? "نطاق السعر" : "Price range"}</span><span>EGP 200 - {price}</span>
            </div>
            <input className="form-range" type="range" min="500" max="3000" value={price} onChange={(event) => setPrice(Number(event.target.value))} />
          </div>

          <div className="d-grid gap-3">
            {filteredLabs.map((lab) => (
              <article className={`lab-list-item ${selectedLab.id === lab.id ? "selected" : ""}`} key={lab.id} onClick={() => setSelectedLabId(lab.id)}>
                <div className="d-flex justify-content-between gap-3">
                  <div className="d-flex gap-3">
                    <div className="report-icon"><i className="bi bi-hospital" /></div>
                    <div><h2 className="h6 text-ink mb-1">{lab.name}</h2><p className="small text-secondary mb-2">{lab.location}</p></div>
                  </div>
                  <span className="rating-pill">{lab.rating.toFixed(1)}</span>
                </div>
                <div className="d-flex flex-wrap gap-3 small text-secondary mb-3">
                  <span>{lab.priceRange}</span><span>{lab.turnaround}</span><span>{lab.distanceKm.toFixed(1)} km</span>
                </div>
                <div className="d-flex gap-2">
                  <button className="btn btn-aqua rounded-pill flex-grow-1" type="button" onClick={(event) => { event.stopPropagation(); setSelectedLabId(lab.id); setBookingStatus(isArabic ? `تم اختيار ${lab.name} للحجز` : `${lab.name} selected for appointment`); }}>
                    {isArabic ? "حجز موعد" : "Appointment"}
                  </button>
                  <button className="btn btn-outline-soft rounded-circle" type="button" aria-label="Save lab"><i className="bi bi-heart" /></button>
                </div>
              </article>
            ))}
            {!filteredLabs.length && (
              <div className="empty-state text-center p-4">
                <i className="bi bi-search text-teal fs-3" />
                <p className="fw-semibold text-ink mb-1 mt-2">{isArabic ? "لا توجد معامل مطابقة" : "No matching labs"}</p>
                <p className="small text-secondary mb-0">{isArabic ? "جربي اسم أو محافظة أو خدمة مختلفة." : "Try another lab name, governorate, or service."}</p>
              </div>
            )}
          </div>
          {bookingStatus && <p className="small text-teal fw-semibold mt-3 mb-0">{bookingStatus}</p>}
        </aside>

        <section className="map-panel">
          <iframe className="map-iframe" title="Egypt provider map" loading="lazy" src={mapSrc} />
          {filteredLabs.slice(0, 3).map((lab, index) => (
            <button className={`map-marker marker-${index + 1} ${selectedLab.id === lab.id ? "active" : ""}`} key={lab.id} type="button" onClick={() => setSelectedLabId(lab.id)}>
              <i className="bi bi-hospital me-2" /><span>{lab.name.split(" ").slice(0, 2).join(" ")}</span><strong>{lab.priceRange.split("-")[0].trim()}</strong>
            </button>
          ))}
          <div className="selected-lab-panel">
            <span className="rating-pill mb-2">{selectedLab.rating.toFixed(1)}</span>
            <h2 className="h5 text-ink mb-1">{selectedLab.name}</h2>
            <p className="small text-secondary mb-2">{selectedLab.location} · {selectedLab.distanceKm.toFixed(1)} km</p>
            <div className="d-flex flex-wrap gap-2">{selectedLab.specialties.map((specialty) => <span className="time-pill" key={specialty}>{specialty}</span>)}</div>
          </div>
          <div className="map-legend">
            <span><i className="legend-dot premium" /> {isArabic ? "شريك مميز" : "Premium Partner"}</span>
            <span><i className="legend-dot insurance" /> {isArabic ? "تأمين مقبول" : "Insurance Accepted"}</span>
            <span><i className="legend-dot home" /> {isArabic ? "زيارة منزلية" : "Home Sample Available"}</span>
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
}