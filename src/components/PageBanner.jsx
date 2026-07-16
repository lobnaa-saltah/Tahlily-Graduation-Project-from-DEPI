export default function PageBanner({ title, subtitle, icon, rightElement, isArabic }) {
  return (
    <div className="welcome-banner mb-4 text-white">
      <div className="welcome-banner-bg">
        <div className="welcome-circle circle-1"></div>
        <div className="welcome-circle circle-2"></div>
      </div>
      <div className="welcome-content d-flex flex-column flex-md-row justify-content-between align-items-md-start gap-3">
        <div>
          {icon && (
            <span className="welcome-eyebrow px-3 py-1 rounded-pill mb-2 d-inline-block">
              {icon}
            </span>
          )}
          <h1 className="welcome-title mb-1 fw-bold">{title}</h1>
          {subtitle && (
            <p className="welcome-subtitle mb-0 text-white-50">{subtitle}</p>
          )}
        </div>
        {rightElement && (
          <div className="d-flex align-items-center gap-2">
            {rightElement}
          </div>
        )}
      </div>
    </div>
  );
}
