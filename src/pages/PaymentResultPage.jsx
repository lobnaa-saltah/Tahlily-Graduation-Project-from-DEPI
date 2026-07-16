import { Link, useSearchParams } from "react-router-dom";
import WorkspaceLayout from "../components/WorkspaceLayout";

export default function PaymentResultPage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const [searchParams] = useSearchParams();
  const success = searchParams.get("success") === "true";

  return (
    <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="labOwner">
      <section className="content-card text-center p-5" style={{ maxWidth: 480, margin: "0 auto" }}>
        <i className={`bi ${success ? "bi-check-circle-fill text-teal" : "bi-x-circle-fill text-danger"} fs-1 mb-3`} />
        <h2 className="h4 fw-semibold text-ink mb-2">
          {success
            ? (isArabic ? "تم استلام الدفع" : "Payment received")
            : (isArabic ? "فشلت عملية الدفع" : "Payment failed")}
        </h2>
        <p className="text-secondary mb-4">
          {success
            ? (isArabic ? "جارٍ تفعيل باقتك، قد يستغرق ذلك دقيقة." : "Activating your plan — this can take a minute.")
            : (isArabic ? "لم يتم خصم أي مبلغ. حاول مرة أخرى." : "You have not been charged. Please try again.")}
        </p>
        <Link to="/provider" className="btn btn-aqua rounded-pill px-4">
          {isArabic ? "العودة للبوابة" : "Back to portal"}
        </Link>
      </section>
    </WorkspaceLayout>
  );
}
