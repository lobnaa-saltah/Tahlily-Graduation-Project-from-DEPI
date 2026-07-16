import { useEffect, useMemo, useState } from "react";
import WorkspaceLayout from "../components/WorkspaceLayout";
import PageBanner from "../components/PageBanner";
import { egyptGovernorates } from "../data/localData";
import { useProfile } from "../hooks/useProfile";
import { supabase } from "../supabase";

function createOpenStreetMapUrl(lab) {
  const delta = 0.045;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lab.lng - delta}%2C${lab.lat - delta}%2C${lab.lng + delta}%2C${lab.lat + delta}&layer=mapnik&marker=${lab.lat}%2C${lab.lng}`;
}

function toLabViewModel(row) {
  return {
    id: row.id,
    name: row.name,
    location: row.address,
    governorate: row.governorate,
    rating: row.rating ?? 0,
    priceRange: `EGP ${row.price_min ?? 0} - ${row.price_max ?? 0}`,
    priceMax: row.price_max ?? 0,
    turnaround: row.turnaround_hours ? `Results in ${row.turnaround_hours}h` : "",
    distanceKm: 0,
    lat: row.lat,
    lng: row.lng,
    specialties: row.specialties ?? [],
    acceptsInsurance: row.accepts_insurance,
  };
}

export default function FindProviderPage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const { userId } = useProfile();
  const [query, setQuery] = useState("");
  const [governorate, setGovernorate] = useState("All");
  const [price, setPrice] = useState(2500);
  const [selectedLabId, setSelectedLabId] = useState(null);
  const [bookingStatus, setBookingStatus] = useState("");
  const [labs, setLabs] = useState([]);
  const [savedLabIds, setSavedLabIds] = useState(new Set());

  useEffect(() => {
    supabase
      .from("labs")
      .select("*")
      .eq("account_status", "active")
      .then(({ data }) => {
        const rows = (data ?? []).map(toLabViewModel);
        setLabs(rows);
        if (rows.length) setSelectedLabId(rows[0].id);
      });
  }, []);

  useEffect(() => {
    if (!userId) return;
    supabase.from("saved_labs").select("lab_id").eq("patient_id", userId).then(({ data }) => {
      setSavedLabIds(new Set((data ?? []).map((row) => row.lab_id)));
    });
  }, [userId]);

  const filteredLabs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return labs.filter((lab) => {
      const searchableText = [lab.name, lab.location, lab.governorate, lab.priceRange, lab.turnaround, ...lab.specialties].join(" ").toLowerCase();
      const matchesSearch = !normalizedQuery || searchableText.includes(normalizedQuery);
      const matchesGovernorate = governorate === "All" || lab.governorate === governorate;
      const matchesPrice = lab.priceMax <= price;
      return matchesSearch && matchesGovernorate && matchesPrice;
    });
  }, [governorate, price, query, labs]);

  const selectedLab = filteredLabs.find((lab) => lab.id === selectedLabId) ?? filteredLabs[0];
  const mapSrc = selectedLab ? createOpenStreetMapUrl(selectedLab) : null;

  const handleBook = async (lab) => {
    setSelectedLabId(lab.id);
    if (!userId) return;
    const { error } = await supabase.from("appointments").insert({ patient_id: userId, lab_id: lab.id });
    setBookingStatus(
      error
        ? (isArabic ? "فشل الحجز" : "Booking failed")
        : (isArabic ? `تم حجز موعد في ${lab.name}` : `Appointment booked at ${lab.name}`),
    );
  };

  const toggleSaveLab = async (lab) => {
    if (!userId) return;
    if (savedLabIds.has(lab.id)) {
      await supabase.from("saved_labs").delete().eq("patient_id", userId).eq("lab_id", lab.id);
      setSavedLabIds((current) => {
        const next = new Set(current);
        next.delete(lab.id);
        return next;
      });
    } else {
      await supabase.from("saved_labs").insert({ patient_id: userId, lab_id: lab.id });
      setSavedLabIds((current) => new Set(current).add(lab.id));
    }
  };

  const iconPositionStyle = {
    position: "absolute",
    [isArabic ? "right" : "left"]: "1rem",
    top: "50%",
    transform: "translateY(-50%)",
    zIndex: 2,
    pointerEvents: "none",
  };

  const selectPaddingStyle = {
    [isArabic ? "paddingRight" : "paddingLeft"]: "2.5rem",
    [isArabic ? "paddingLeft" : "paddingRight"]: "1rem",
  };

  const inputPaddingStyle = {
    [isArabic ? "paddingRight" : "paddingLeft"]: "2.5rem",
  };

  return (
    <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="patient" searchPlaceholder={isArabic ? "ابحث عن معمل" : "Search lab or test"} searchValue={query} onSearchChange={setQuery}>
      
      <PageBanner
        isArabic={isArabic}
        icon={<><i className="bi bi-geo-alt-fill me-1" />{isArabic ? "مواقع المعامل" : "Lab Locations"}</>}
        title={isArabic ? "اعثر على معمل" : "Find a Lab"}
        subtitle={isArabic ? "ابحث عن المعامل المعتمدة وقارن الأسعار بالقرب منك." : "Search for certified labs and compare prices near you."}
        rightElement={
          <span className="eyebrow-pill-glass">
            <i className="bi bi-sliders me-2" />
            {filteredLabs.length} {isArabic ? "معمل متوفر" : "matching labs"}
          </span>
        }
      />

      {/* Modern Horizontal Filter Bar */}
      <div className={`provider-filter-bar ${isArabic ? "is-rtl" : "is-ltr"}`}>
        {/* Row 1: Search + Dropdowns — full width equal thirds */}
        <div className="row g-3 align-items-center mb-4">
          {/* Quick Search Input */}
          <div className="col-12 col-md-4">
            <div className="filter-input-group">
              <i className="bi bi-search" style={iconPositionStyle} />
              <input 
                className="form-control form-control-lg auth-control" 
                style={inputPaddingStyle}
                placeholder={isArabic ? "بحث باسم المعمل أو الخدمة..." : "Search lab, test, or location..."} 
                type="search" 
                value={query} 
                onChange={(event) => setQuery(event.target.value)} 
              />
            </div>
          </div>

          {/* Governorate Dropdown */}
          <div className="col-6 col-md-4">
            <div className="filter-input-group">
              <i className="bi bi-geo-alt" style={iconPositionStyle} />
              <select 
                className="form-select form-control-lg auth-control" 
                style={selectPaddingStyle}
                value={governorate} 
                onChange={(event) => setGovernorate(event.target.value)}
              >
                <option value="All">{isArabic ? "كل المحافظات" : "All Egypt"}</option>
                {egyptGovernorates.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
          </div>

          {/* Distance / Sort Dropdown */}
          <div className="col-6 col-md-4">
            <div className="filter-input-group">
              <i className="bi bi-arrow-down-up" style={iconPositionStyle} />
              <select className="form-select form-control-lg auth-control" style={selectPaddingStyle}>
                <option>{isArabic ? "الأقرب أولاً" : "Nearest first"}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Row 2: Price Range Slider */}
        <div className="filter-price-section">
          <div className="filter-price-header">
            <div className="filter-price-label">
              <i className="bi bi-currency-exchange" />
              <span>{isArabic ? "الحد الأقصى للسعر" : "Max Price Limit"}</span>
            </div>
          </div>
          <div className="filter-slider-row">
            <span className="filter-slider-bound">500</span>
            <div className="filter-slider-track-wrap">
              {/* Floating bubble above thumb */}
              <div
                className="slider-thumb-bubble"
                style={{ left: `calc(${((price - 500) / 2500) * 100}% + ${9 - ((price - 500) / 2500) * 18}px)` }}
              >
                <span>EGP {price.toLocaleString()}</span>
                <div className="slider-thumb-bubble-arrow" />
              </div>
              <input 
                className="custom-range-slider" 
                type="range" 
                min="500" 
                max="3000" 
                step="50"
                value={price} 
                onChange={(event) => setPrice(Number(event.target.value))} 
              />
              <div 
                className="filter-slider-fill" 
                style={{ width: `${((price - 500) / 2500) * 100}%` }} 
              />
            </div>
            <span className="filter-slider-bound">3000</span>
          </div>
        </div>
      </div>

      {/* Main split grid */}
      <div className={`find-lab-grid ${isArabic ? "is-rtl" : "is-ltr"}`}>
        {/* Scrollable Laboratories List */}
        <div className="d-flex flex-column gap-3 overflow-y-auto" style={{ maxHeight: "calc(100vh - 14rem)", paddingRight: "0.25rem" }}>
          {filteredLabs.map((lab) => (
            <article 
              className={`lab-list-item d-flex flex-column justify-content-between gap-3 ${selectedLab?.id === lab.id ? "selected" : ""}`} 
              key={lab.id} 
              onClick={() => setSelectedLabId(lab.id)}
            >
              <div>
                {/* Header Row */}
                <div className="d-flex justify-content-between align-items-start gap-3 mb-2">
                  <div className="d-flex align-items-center gap-2">
                    <div className="report-icon" style={{ flexShrink: 0 }}><i className="bi bi-hospital" /></div>
                    <div>
                      <h3 className="h6 text-ink mb-0 fw-bold d-flex align-items-center flex-wrap gap-1">
                        {lab.name}
                        <span className="text-teal" title="Verified partner" style={{ fontSize: "0.9rem" }}>
                          <i className="bi bi-patch-check-fill ms-1" />
                        </span>
                      </h3>
                      <p className="small text-secondary mb-0 mt-1">
                        <i className="bi bi-geo-alt me-1" />{lab.location}
                      </p>
                    </div>
                  </div>
                  <span className="rating-badge">
                    <i className="bi bi-star-fill" />
                    {lab.rating.toFixed(1)}
                  </span>
                </div>

                {/* Specialties Badges */}
                <div className="d-flex flex-wrap gap-1.5 mb-3">
                  {lab.specialties.map((specialty) => (
                    <span className="tag-badge primary-tag" key={specialty}>{specialty}</span>
                  ))}
                  {lab.acceptsInsurance && (
                    <span className="tag-badge bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <i className="bi bi-shield-check me-1" />
                      {isArabic ? "تأمين" : "Insurance"}
                    </span>
                  )}
                </div>

                {/* Meta details */}
                <div className="lab-card-meta">
                  <span>
                    <i className="bi bi-tag" />
                    {lab.priceRange}
                  </span>
                  {lab.turnaround && (
                    <span>
                      <i className="bi bi-clock" />
                      {lab.turnaround}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="d-flex justify-content-between align-items-center pt-3 border-top gap-2">
                <button 
                  className="btn btn-aqua rounded-pill px-4 flex-grow-1" 
                  type="button" 
                  onClick={(event) => { event.stopPropagation(); handleBook(lab); }}
                >
                  <i className="bi bi-calendar2-check me-2" />
                  {isArabic ? "حجز موعد سريع" : "Book Fast Appointment"}
                </button>
                <button
                  className={`btn rounded-circle d-flex align-items-center justify-content-center ${savedLabIds.has(lab.id) ? "btn-danger text-white" : "btn-outline-soft"}`}
                  type="button"
                  style={{ width: "2.5rem", height: "2.5rem", padding: 0 }}
                  aria-label="Save lab"
                  onClick={(event) => { event.stopPropagation(); toggleSaveLab(lab); }}
                >
                  <i className={`bi ${savedLabIds.has(lab.id) ? "bi-heart-fill" : "bi-heart"}`} />
                </button>
              </div>
            </article>
          ))}

          {!filteredLabs.length && (
            <div className="empty-state text-center p-5">
              <i className="bi bi-search text-teal fs-2 mb-3 d-block" />
              <h4 className="fw-bold text-ink mb-2">{isArabic ? "لا توجد معامل مطابقة" : "No matching labs"}</h4>
              <p className="small text-secondary mb-0">{isArabic ? "جرب البحث بكلمة مختلفة، أو تغيير تصفية المحافظة والأسعار." : "Try another lab name, governorate, or adjust your price filters."}</p>
            </div>
          )}

          {bookingStatus && (
            <div className="alert alert-info py-2 px-3 rounded-xl small fw-semibold mt-2 mb-0 d-flex align-items-center gap-2">
              <i className="bi bi-info-circle-fill" />
              {bookingStatus}
            </div>
          )}
        </div>

        {/* Right Side: Map panel with interactive glowing marker pins */}
        <section className="map-panel">
          {mapSrc && <iframe className="map-iframe" title="Egypt provider map" loading="lazy" src={mapSrc} />}
          
          {filteredLabs.slice(0, 3).map((lab, index) => (
            <button 
              className={`map-marker marker-${index + 1} ${selectedLab?.id === lab.id ? "active" : ""}`} 
              key={lab.id} 
              type="button" 
              onClick={() => setSelectedLabId(lab.id)}
            >
              <i className="bi bi-geo-alt-fill" />
              <span>{lab.name.split(" ").slice(0, 2).join(" ")}</span>
              <strong>{lab.priceRange.split("-")[0].trim()}</strong>
            </button>
          ))}

          {/* Premium Glassmorphic details overlay */}
          {selectedLab && (
            <div className="selected-lab-panel">
              <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
                <h4 className="h6 text-ink mb-0 fw-bold">{selectedLab.name}</h4>
                <span className="rating-badge" style={{ flexShrink: 0 }}>
                  <i className="bi bi-star-fill" />
                  {selectedLab.rating.toFixed(1)}
                </span>
              </div>
              <p className="small text-secondary mb-2">
                <i className="bi bi-geo-alt me-1" />{selectedLab.location}
              </p>
              <div className="d-flex flex-wrap gap-1.5 mb-3">
                {selectedLab.specialties.slice(0, 3).map((specialty) => (
                  <span className="tag-badge" key={specialty}>{specialty}</span>
                ))}
              </div>
              <div className="d-grid">
                <button 
                  className="btn btn-teal btn-sm rounded-pill" 
                  type="button"
                  onClick={() => handleBook(selectedLab)}
                >
                  <i className="bi bi-calendar2-check me-2" />
                  {isArabic ? "تأكيد حجز سريع" : "Confirm Fast Booking"}
                </button>
              </div>
            </div>
          )}

          {/* Map legend */}
          <div className="map-legend">
            <span><i className="legend-dot premium" /> {isArabic ? "شريك مميز" : "Premium Partner"}</span>
            <span><i className="legend-dot insurance" /> {isArabic ? "تأمين مقبول" : "Insurance Accepted"}</span>
            <span><i className="legend-dot home" /> {isArabic ? "زيارة منزلية" : "Home Sample"}</span>
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
}