import { Link } from "react-router-dom";
import SiteChrome from "../components/SiteChrome";

const features = [
  {
    icon: "bi-folder2-open",
    title: { en: "Lifelong Medical Archive", ar: "أرشيف طبي مدى الحياة" },
    desc: { en: "Every lab and radiology report organized in one clean, searchable timeline — always yours, always accessible.", ar: "كل نتيجة تحليل أو أشعة منظمة في خط زمني واحد — دائماً متاح لك." },
    className: "",
  },
  {
    icon: "bi-hospital",
    title: { en: "Lab Owner Portal", ar: "بوابة المعمل" },
    desc: { en: "Upload patient results with normal ranges, manage your lab profile, and reach more patients.", ar: "ارفع نتائج المرضى مع النطاقات الطبيعية وادر ملف معملك." },
    className: "dark-card",
  },
  {
    icon: "bi-geo-alt",
    title: { en: "Find a Trusted Lab", ar: "ابحث عن معمل موثوق" },
    desc: { en: "Filter by governorate, price range, and specialty. Book an appointment in seconds.", ar: "فلتر حسب المحافظة والسعر والتخصص واحجز موعدك في ثوانٍ." },
    className: "accent-card",
  },
  {
    icon: "bi-shield-check",
    title: { en: "Privacy First", ar: "الخصوصية أولاً" },
    desc: { en: "Your health data is encrypted and only accessible to you. No third-party selling — ever.", ar: "بياناتك الطبية مشفرة ولا يصل إليها أحد غيرك." },
    className: "",
  },
  {
    icon: "bi-activity",
    title: { en: "Real-time Health Tracking", ar: "متابعة صحية فورية" },
    desc: { en: "Visualize trends across your results over time to catch patterns before they become problems.", ar: "تابع اتجاهات نتائجك عبر الزمن لاكتشاف الأنماط مبكراً." },
    className: "",
  },
  {
    icon: "bi-diagram-3",
    title: { en: "Admin Control Panel", ar: "لوحة تحكم الإدارة" },
    desc: { en: "Admins can activate, suspend, and manage lab subscriptions from a single smart dashboard.", ar: "الأدمن يدير اشتراكات المعامل ويفعّلها أو يوقفها من لوحة واحدة." },
    className: "",
  },
];

const steps = [
  {
    n: "01",
    icon: "bi-person-plus",
    title: { en: "Create Your Account", ar: "أنشئ حسابك" },
    desc: { en: "Sign up as a patient or lab owner in under two minutes.", ar: "سجل كمريض أو صاحب معمل في أقل من دقيقتين." },
  },
  {
    n: "02",
    icon: "bi-cloud-arrow-up",
    title: { en: "Upload or Receive Results", ar: "ارفع أو استقبل النتائج" },
    desc: { en: "Labs upload directly; patients receive instantly.", ar: "المعامل ترفع مباشرة، والمريض يستلم فوراً." },
  },
  {
    n: "03",
    icon: "bi-graph-up-arrow",
    title: { en: "Track & Analyze", ar: "تابع وحلّل" },
    desc: { en: "Watch your health data evolve on clean visual charts.", ar: "تابع بياناتك الصحية على رسوم بيانية واضحة." },
  },
];

const pricingPlans = [
  {
    badge: "Patient",
    title: "Basic",
    titleAr: "أساسي",
    price: "Free",
    priceAr: "مجاني",
    desc: { en: "Full archive access, lab finder, and health timeline for individual patients.", ar: "أرشيف كامل وبحث عن معامل وخط زمني صحي للمرضى." },
    cta: "Sign Up Free",
    ctaAr: "سجل مجاناً",
    to: "/signup",
  },
  {
    badge: "Lab Owner",
    title: "Pro Lab",
    titleAr: "معمل برو",
    price: "$149/mo",
    priceAr: "149$/شهر",
    desc: { en: "Unlimited result uploads, lab profile listing, appointment management, and analytics.", ar: "رفع نتائج غير محدود وملف معمل وإدارة مواعيد وتحليلات." },
    cta: "Start Lab Portal",
    ctaAr: "ابدأ بوابة المعمل",
    to: "/signup",
    featured: true,
  },
  {
    badge: "Admin",
    title: "Operations",
    titleAr: "العمليات",
    price: "Internal",
    priceAr: "داخلي",
    desc: { en: "Full dashboard to manage all lab subscriptions, activation status, and system health.", ar: "لوحة تحكم كاملة لإدارة اشتراكات المعامل وحالة التفعيل." },
    cta: "Login",
    ctaAr: "تسجيل الدخول",
    to: "/login",
  },
];

export default function LandingPage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";

  return (
    <SiteChrome locale={locale} onToggleLocale={onToggleLocale} variant="landing">

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="hero-v2">
        {/* Animated background orbs */}
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />
        {/* Grid overlay */}
        <div className="hero-grid-overlay" />

        <div className="container hero-v2-inner">
          {/* ── Top badge ── */}
          <div className="text-center mb-4">
            <span className="hero-badge">
              <span className="hero-badge-dot" />
              {isArabic ? "يُستخدم من 50,000+ مريض في مصر" : "Trusted by 50,000+ patients across Egypt"}
            </span>
          </div>

          {/* ── Headline ── */}
          <h1 className="hero-v2-heading">
            {isArabic ? (
              <>
                <span className="hero-heading-white">رحلتك التشخيصية </span>
                <span className="hero-heading-gradient">كلها في مكان واحد</span>
              </>
            ) : (
              <>
                <span className="hero-heading-white">Your Complete </span>
                <span className="hero-heading-gradient">Medical Journey</span>
              </>
            )}
          </h1>

          {/* ── Sub-copy ── */}
          <p className="hero-v2-sub mx-auto">
            {isArabic
              ? "تحليلي يجمع نتائج تحاليلك وأشعتك في أرشيف طبي آمن وواضح، ويساعدك تلاقي أقرب معمل موثوق في ثوانٍ."
              : "Tahlili unifies your lab results and radiology reports in one secure archive, and helps you find verified labs nearby in seconds."}
          </p>

          {/* ── CTAs ── */}
          <div className="hero-v2-ctas">
            <Link className="btn hero-cta-primary" to="/signup">
              <i className="bi bi-rocket-takeoff" />
              {isArabic ? "ابدأ مجاناً الآن" : "Start For Free"}
            </Link>
            <Link className="btn hero-cta-ghost" to="/login">
              <i className="bi bi-play-circle" />
              {isArabic ? "شاهد كيف يعمل" : "See How It Works"}
            </Link>
          </div>

          {/* ── Floating dashboard cards ── */}
          <div className="hero-v2-dashboard">

            {/* Sidebar pill */}
            <div className="hd-sidebar">
              {[
                { icon: "bi-grid", active: true },
                { icon: "bi-folder2-open", active: false },
                { icon: "bi-geo-alt", active: false },
                { icon: "bi-bell", active: false },
                { icon: "bi-person", active: false },
              ].map(({ icon, active }, i) => (
                <div key={i} className={`hd-sidebar-item ${active ? "active" : ""}`}>
                  <i className={`bi ${icon}`} />
                </div>
              ))}
            </div>

            {/* Main content area */}
            <div className="hd-main">

              {/* Topbar */}
              <div className="hd-topbar">
                <div className="hd-topbar-left">
                  <div className="hd-avatar">AH</div>
                  <div>
                    <div className="hd-name">Ahmed Hassan</div>
                    <div className="hd-role">{isArabic ? "مريض مسجل" : "Registered Patient"}</div>
                  </div>
                </div>
                <div className="hd-topbar-right">
                  <div className="hd-live-dot" />
                  <span>{isArabic ? "مباشر" : "Live"}</span>
                </div>
              </div>

              {/* Stats row */}
              <div className="hd-stats">
                <div className="hd-stat-card hd-stat-blue">
                  <div className="hd-stat-icon"><i className="bi bi-file-earmark-medical" /></div>
                  <div className="hd-stat-num">48</div>
                  <div className="hd-stat-label">{isArabic ? "نتيجة محفوظة" : "Saved Results"}</div>
                </div>
                <div className="hd-stat-card hd-stat-cyan">
                  <div className="hd-stat-icon"><i className="bi bi-heart-pulse" /></div>
                  <div className="hd-stat-num">92<span style={{ fontSize: "0.7rem", opacity: 0.7 }}>/100</span></div>
                  <div className="hd-stat-label">{isArabic ? "مؤشر الصحة" : "Health Score"}</div>
                </div>
                <div className="hd-stat-card hd-stat-green">
                  <div className="hd-stat-icon"><i className="bi bi-check-circle" /></div>
                  <div className="hd-stat-num">3</div>
                  <div className="hd-stat-label">{isArabic ? "هذا الشهر" : "This Month"}</div>
                </div>
              </div>

              {/* Chart + recent */}
              <div className="hd-body">

                {/* Chart */}
                <div className="hd-chart-card">
                  <div className="hd-chart-header">
                    <span className="hd-chart-title">{isArabic ? "اتجاه الصحة" : "Health Trend"}</span>
                    <span className="hd-chart-badge">+8.2%</span>
                  </div>
                  <div className="hd-chart-area">
                    {/* SVG line chart */}
                    <svg viewBox="0 0 260 80" preserveAspectRatio="none" style={{ width: "100%", height: "100%", overflow: "visible" }}>
                      <defs>
                        <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#1e6ff0" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#1e6ff0" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d="M0,64 L26,58 L52,52 L78,45 L104,50 L130,38 L156,30 L182,22 L208,28 L234,14 L260,8" fill="none" stroke="#1e6ff0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M0,64 L26,58 L52,52 L78,45 L104,50 L130,38 L156,30 L182,22 L208,28 L234,14 L260,8 L260,80 L0,80 Z" fill="url(#chartFill)" />
                      {[[234,14],[182,22],[130,38],[78,45]].map(([x,y],i) => (
                        <circle key={i} cx={x} cy={y} r="4" fill="#fff" stroke="#1e6ff0" strokeWidth="2.5" />
                      ))}
                    </svg>
                  </div>
                  <div className="hd-chart-labels">
                    {(isArabic ? ["يناير","مارس","مايو","يونيو"] : ["Jan","Mar","May","Jun"]).map(l => <span key={l}>{l}</span>)}
                  </div>
                </div>

                {/* Recent results */}
                <div className="hd-recent-card">
                  <div className="hd-chart-title mb-2">{isArabic ? "آخر النتائج" : "Recent Results"}</div>
                  {[
                    { name: "Lipid Profile", lab: "Alfa Lab", status: isArabic ? "طبيعي" : "Normal", color: "#10b981" },
                    { name: "CBC", lab: "Cairo Lab", status: isArabic ? "تحت المراجعة" : "Review", color: "#f59e0b" },
                    { name: "HbA1c", lab: "Alfa Lab", status: isArabic ? "طبيعي" : "Normal", color: "#10b981" },
                  ].map((r, i) => (
                    <div key={i} className="hd-result-row">
                      <div className="hd-result-dot" style={{ background: r.color }} />
                      <div className="hd-result-info">
                        <div className="hd-result-name">{r.name}</div>
                        <div className="hd-result-lab">{r.lab}</div>
                      </div>
                      <span className="hd-result-badge" style={{ background: `${r.color}18`, color: r.color }}>{r.status}</span>
                    </div>
                  ))}
                </div>

              </div>
            </div>
          </div>

          {/* ── Trust bar ── */}
          <div className="hero-v2-trust">
            {[
              { icon: "bi-shield-lock", text: isArabic ? "تشفير كامل" : "End-to-end encryption" },
              { icon: "bi-hospital", text: isArabic ? "1,200+ معمل معتمد" : "1,200+ verified labs" },
              { icon: "bi-clock-history", text: isArabic ? "أرشيف مدى الحياة" : "Lifelong archive" },
              { icon: "bi-person-check", text: isArabic ? "خصوصيتك أولاً" : "Privacy first" },
            ].map((t, i) => (
              <div key={i} className="hero-trust-item">
                <i className={`bi ${t.icon}`} />
                <span>{t.text}</span>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────────── */}
      <section className="py-5 py-lg-6" id="journey" style={{ background: "var(--surface-2)" }}>
        <div className="container">
          <div className="text-center mb-5">
            <span className="section-label mb-2">
              {isArabic ? "كيف يعمل" : "How it works"}
            </span>
            <h2 className="h2 fw-semibold text-ink mb-3" style={{ letterSpacing: "-0.02em" }}>
              {isArabic ? "ثلاث خطوات بسيطة" : "Three Simple Steps"}
            </h2>
            <p className="text-muted-navy mx-auto" style={{ maxWidth: "36rem", fontSize: "1.05rem" }}>
              {isArabic
                ? "ابدأ رحلتك الصحية الرقمية في دقائق."
                : "Start your digital health journey in minutes."}
            </p>
          </div>

          <div className="steps-grid">
            {steps.map((s) => (
              <div className="step-card" key={s.n}>
                <div className="step-number">{s.n}</div>
                <i className={`bi ${s.icon} mb-3 d-block`} style={{ fontSize: "1.75rem", color: "var(--blue)" }} />
                <h3 className="h5 fw-bold text-ink mb-2">{isArabic ? s.title.ar : s.title.en}</h3>
                <p className="text-muted-navy mb-0" style={{ fontSize: "0.93rem", lineHeight: 1.65 }}>
                  {isArabic ? s.desc.ar : s.desc.en}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────── */}
      <section className="py-5 py-lg-6 solutions-section" id="solutions">
        <div className="container">
          <div className="text-center mb-5">
            <span className="section-label mb-2">
              {isArabic ? "المميزات" : "Features"}
            </span>
            <h2 className="h2 fw-semibold text-ink mb-3" style={{ letterSpacing: "-0.02em" }}>
              {isArabic ? "كل ما تحتاجه في منصة واحدة" : "Everything You Need in One Platform"}
            </h2>
            <p className="text-muted-navy mx-auto" style={{ maxWidth: "36rem", fontSize: "1.05rem" }}>
              {isArabic
                ? "مصمم للمرضى وأصحاب المعامل والمسؤولين — في تجربة واحدة متكاملة."
                : "Built for patients, lab owners, and administrators — in one seamless experience."}
            </p>
          </div>

          <div className="features-grid">
            {features.map((f) => (
              <div key={f.icon} className={`feature-card ${f.className}`}>
                <div className="feature-icon-wrap">
                  <i className={`bi ${f.icon}`} />
                </div>
                <h3 className="h5 fw-bold mb-2" style={{ color: f.className ? "#fff" : "var(--ink)" }}>
                  {isArabic ? f.title.ar : f.title.en}
                </h3>
                <p className="mb-0" style={{ fontSize: "0.92rem", lineHeight: 1.65, color: f.className ? "rgba(255,255,255,0.7)" : "var(--ink-muted)" }}>
                  {isArabic ? f.desc.ar : f.desc.en}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────────────── */}
      <section className="py-5 py-lg-6" id="pricing" style={{ background: "var(--surface-2)" }}>
        <div className="container">
          <div className="text-center mb-5">
            <span className="section-label mb-2">
              {isArabic ? "الأسعار" : "Pricing"}
            </span>
            <h2 className="h2 fw-semibold text-ink mb-3" style={{ letterSpacing: "-0.02em" }}>
              {isArabic ? "باقات شفافة وواضحة" : "Transparent Pricing"}
            </h2>
            <p className="text-muted-navy mx-auto" style={{ maxWidth: "32rem", fontSize: "1.05rem" }}>
              {isArabic
                ? "باقة لكل نوع مستخدم — بدون رسوم مخفية."
                : "A plan for every user type — no hidden fees."}
            </p>
          </div>

          <div className="row g-4 justify-content-center align-items-stretch">
            {pricingPlans.map((plan) => (
              <div className="col-md-6 col-xl-4" key={plan.title}>
                <div className={`pricing-card h-100 ${plan.featured ? "featured" : ""}`}>
                  {plan.featured && (
                    <span className="popular-pill">
                      {isArabic ? "الأكثر طلبًا" : "Most popular"}
                    </span>
                  )}
                  <div className="pricing-badge mb-3">{plan.badge}</div>
                  <h3 className="h4 fw-bold mb-1 text-ink">{isArabic ? plan.titleAr : plan.title}</h3>
                  <div className="pricing-price mb-3 text-ink">
                    {isArabic ? plan.priceAr : plan.price}
                  </div>
                  <p className="text-secondary mb-4" style={{ fontSize: "0.93rem", lineHeight: 1.65 }}>
                    {isArabic ? plan.desc.ar : plan.desc.en}
                  </p>
                  <Link
                    className={`btn rounded-pill py-3 w-100 fw-semibold ${plan.featured ? "btn-aqua" : "btn-outline-soft"}`}
                    to={plan.to}
                  >
                    {isArabic ? plan.ctaAr : plan.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>



    </SiteChrome>
  );
}