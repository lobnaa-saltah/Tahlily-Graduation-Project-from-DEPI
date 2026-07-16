import { useEffect, useState, useRef } from "react";
import WorkspaceLayout from "../components/WorkspaceLayout";
import PageBanner from "../components/PageBanner";
import { useProfile } from "../hooks/useProfile";
import { supabase } from "../supabase";

export default function SettingsPage({ locale, onToggleLocale }) {
  const isArabic = locale === "ar";
  const { profile, userId, setProfile } = useProfile();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [prefs, setPrefs] = useState({ results_alert: true, appt_reminder: true, platform_updates: false });
  const [newPassword, setNewPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("");
  const [deleteConfirming, setDeleteConfirming] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState("");
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!profile) return;
    setName(profile.full_name ?? "");
    setEmail(profile.email ?? "");
    setPhone(profile.phone ?? "");
    setAvatarUrl(profile.avatar_url ?? null);
  }, [profile]);

  useEffect(() => {
    if (!userId) return;
    supabase.from("notification_preferences").select("*").eq("user_id", userId).single().then(({ data }) => {
      if (data) setPrefs(data);
    });
  }, [userId]);

  const avatarInitial = (name || "T").trim()[0]?.toUpperCase() || "T";

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await supabase.from("profiles").update({ full_name: name, phone }).eq("id", userId);
    setProfile((current) => ({ ...current, full_name: name, phone }));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !userId) return;

    const path = `${userId}/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) return;

    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    setAvatarUrl(data.publicUrl);
    await supabase.from("profiles").update({ avatar_url: data.publicUrl }).eq("id", userId);
    setProfile((current) => ({ ...current, avatar_url: data.publicUrl }));
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const togglePref = async (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    await supabase.from("notification_preferences").upsert({ user_id: userId, ...next });
  };

  const handleUpdatePassword = async () => {
    if (!newPassword) return;
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setPasswordStatus(error ? error.message : isArabic ? "تم تحديث كلمة المرور" : "Password updated");
    setNewPassword("");
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setDeleteStatus("");
    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData.session?.access_token;

    const { error } = await supabase.functions.invoke("delete-account", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    setDeleting(false);
    if (error) {
      setDeleteStatus(isArabic ? "فشل حذف الحساب. حاول مرة أخرى أو تواصل مع الدعم." : "Failed to delete account. Try again or contact support.");
      return;
    }

    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <WorkspaceLayout locale={locale} onToggleLocale={onToggleLocale} role="patient">

      {/* ── Page Banner ── */}
      <PageBanner
        isArabic={isArabic}
        icon={<><i className="bi bi-gear-fill me-1" />{isArabic ? "إدارة الحساب" : "Account Management"}</>}
        title={isArabic ? "الإعدادات" : "Settings"}
        subtitle={isArabic ? "تحكم في ملفك الشخصي، اللغة، الإشعارات والأمان." : "Control your profile, language, notifications, and security."}
      />

      {/* ── Sections ── */}
      <div className="settings-full-layout">

        {/* ── 1. Profile ── */}
        <section id="profile" className="sf-card">
          <div className="sf-card-header">
            <div className="sf-card-icon-wrap">
              <i className="bi bi-person-fill" />
            </div>
            <div>
              <h2 className="sf-card-title">{isArabic ? "الملف الشخصي" : "Profile"}</h2>
              <p className="sf-card-sub">{isArabic ? "معلوماتك الشخصية والصورة" : "Your personal info and avatar"}</p>
            </div>
          </div>

          <div className="sf-profile-top">
            <div className="sf-avatar">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="sf-avatar-img" />
              ) : (
                avatarInitial
              )}
            </div>
            <div className="flex-grow-1">
              <p className="sf-avatar-name">{name || (isArabic ? "مستخدم تحليلي" : "Tahlili User")}</p>
              <p className="sf-avatar-email">{email}</p>
              <div className="sf-avatar-actions">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  style={{ display: "none" }}
                />
                <button type="button" className="sf-btn-ghost" onClick={triggerFileInput}>
                  <i className="bi bi-camera me-1" />
                  {isArabic ? "تغيير الصورة" : "Change Photo"}
                </button>
              </div>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <div className="sf-form-grid">
              <div className="sf-field full">
                <label className="sf-label">{isArabic ? "الاسم الكامل" : "Full Name"}</label>
                <div className="sf-input-wrap">
                  <i className="bi bi-person sf-input-icon" />
                  <input
                    className="sf-input"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isArabic ? "اسمك الكامل" : "Your full name"}
                  />
                </div>
              </div>
              <div className="sf-field">
                <label className="sf-label">{isArabic ? "البريد الإلكتروني" : "Email"}</label>
                <div className="sf-input-wrap">
                  <i className="bi bi-envelope sf-input-icon" />
                  <input
                    className="sf-input"
                    type="email"
                    value={email}
                    readOnly
                    disabled
                    placeholder="email@example.com"
                  />
                </div>
              </div>
              <div className="sf-field">
                <label className="sf-label">{isArabic ? "رقم الهاتف" : "Phone"}</label>
                <div className="sf-input-wrap">
                  <i className="bi bi-telephone sf-input-icon" />
                  <input
                    className="sf-input"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+20 100 000 0000"
                  />
                </div>
              </div>
            </div>
            <div className="sf-card-footer">
              <button type="submit" className="sf-btn-primary">
                {saved
                  ? <><i className="bi bi-check-circle me-2" />{isArabic ? "تم الحفظ!" : "Saved!"}</>
                  : (isArabic ? "حفظ التغييرات" : "Save Changes")}
              </button>
            </div>
          </form>
        </section>

        {/* ── 2. Language ── */}
        <section id="language" className="sf-card">
          <div className="sf-card-header">
            <div className="sf-card-icon-wrap">
              <i className="bi bi-globe2" />
            </div>
            <div>
              <h2 className="sf-card-title">{isArabic ? "اللغة" : "Language"}</h2>
              <p className="sf-card-sub">{isArabic ? "لغة واجهة المنصة" : "Platform display language"}</p>
            </div>
          </div>

          <div className="sf-lang-grid">
            <button
              type="button"
              className={`sf-lang-btn ${!isArabic ? "active" : ""}`}
              onClick={() => { if (isArabic) onToggleLocale(); }}
            >
              <span className="sf-lang-flag">🇺🇸</span>
              <div>
                <p className="sf-lang-name">English</p>
                <p className="sf-lang-code">English (EN)</p>
              </div>
              {!isArabic && <i className="bi bi-check-circle-fill ms-auto sf-check" />}
            </button>

            <button
              type="button"
              className={`sf-lang-btn ${isArabic ? "active" : ""}`}
              onClick={() => { if (!isArabic) onToggleLocale(); }}
            >
              <span className="sf-lang-flag">🇪🇬</span>
              <div>
                <p className="sf-lang-name">العربية</p>
                <p className="sf-lang-code">Arabic (ع)</p>
              </div>
              {isArabic && <i className="bi bi-check-circle-fill ms-auto sf-check" />}
            </button>
          </div>
        </section>

        {/* ── 3. Notifications ── */}
        <section id="notifications" className="sf-card">
          <div className="sf-card-header">
            <div className="sf-card-icon-wrap">
              <i className="bi bi-bell-fill" />
            </div>
            <div>
              <h2 className="sf-card-title">{isArabic ? "الإشعارات" : "Notifications"}</h2>
              <p className="sf-card-sub">{isArabic ? "تحكم في تنبيهاتك" : "Control your alerts"}</p>
            </div>
          </div>

          <div className="sf-notif-list">
            {[
              { key: "results_alert", label: isArabic ? "تنبيهات نتائج التحاليل" : "Lab result alerts", desc: isArabic ? "إشعار فوري عند توفر نتيجة" : "Instant alert when a result is ready" },
              { key: "appt_reminder", label: isArabic ? "تذكير المواعيد" : "Appointment reminders",   desc: isArabic ? "تذكير قبل موعدك بساعة" : "Reminder 1 hour before your appointment" },
              { key: "platform_updates", label: isArabic ? "تحديثات المنصة" : "Platform updates",         desc: isArabic ? "أخبار وتحديثات التطبيق" : "App news and feature updates" },
            ].map((item) => (
              <div key={item.key} className="sf-notif-row">
                <div>
                  <p className="sf-notif-label">{item.label}</p>
                  <p className="sf-notif-desc">{item.desc}</p>
                </div>
                <div className="sf-toggle-wrap">
                  <input type="checkbox" id={`notif-${item.key}`} checked={!!prefs[item.key]} onChange={() => togglePref(item.key)} className="sf-toggle-input" />
                  <label htmlFor={`notif-${item.key}`} className="sf-toggle-label" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 4. Security ── */}
        <section id="security" className="sf-card">
          <div className="sf-card-header">
            <div className="sf-card-icon-wrap">
              <i className="bi bi-shield-lock-fill" />
            </div>
            <div>
              <h2 className="sf-card-title">{isArabic ? "الأمان" : "Security"}</h2>
              <p className="sf-card-sub">{isArabic ? "كلمة المرور والتحقق" : "Password and verification"}</p>
            </div>
          </div>

          <div className="sf-form-grid">
            <div className="sf-field">
              <label className="sf-label">{isArabic ? "كلمة المرور الحالية" : "Current Password"}</label>
              <div className="sf-input-wrap">
                <i className="bi bi-lock sf-input-icon" />
                <input className="sf-input" type="password" placeholder="••••••••" />
              </div>
            </div>
            <div className="sf-field">
              <label className="sf-label">{isArabic ? "كلمة المرور الجديدة" : "New Password"}</label>
              <div className="sf-input-wrap">
                <i className="bi bi-lock-fill sf-input-icon" />
                <input className="sf-input" type="password" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
            </div>
          </div>

          {passwordStatus && <p className="small text-teal fw-semibold mb-2">{passwordStatus}</p>}

          <div className="sf-card-footer">
            <button type="button" className="sf-btn-primary" onClick={handleUpdatePassword} disabled={!newPassword}>
              {isArabic ? "تحديث كلمة المرور" : "Update Password"}
            </button>
          </div>
        </section>

        {/* ── 5. Danger Zone ── */}
        <section id="danger" className="sf-card sf-danger">
          <div className="sf-card-header">
            <div className="sf-card-icon-wrap danger">
              <i className="bi bi-exclamation-triangle-fill" />
            </div>
            <div>
              <h2 className="sf-card-title">{isArabic ? "منطقة الخطر" : "Danger Zone"}</h2>
              <p className="sf-card-sub">{isArabic ? "إجراءات لا يمكن التراجع عنها" : "Irreversible actions"}</p>
            </div>
          </div>
          <p className="sf-danger-note">
            {isArabic
              ? "حذف الحساب سيؤدي إلى إزالة جميع بياناتك بشكل دائم ولا يمكن التراجع عن هذا الإجراء."
              : "Deleting your account will permanently remove all your data. This action cannot be undone."}
          </p>
          {deleteStatus && <p className="small text-danger mb-2">{deleteStatus}</p>}
          <div className="sf-card-footer">
            {deleteConfirming ? (
              <div className="d-flex gap-2">
                <button type="button" className="sf-btn-danger" onClick={handleDeleteAccount} disabled={deleting}>
                  <i className="bi bi-trash3 me-2" />
                  {deleting ? (isArabic ? "جارٍ الحذف..." : "Deleting...") : (isArabic ? "تأكيد الحذف نهائياً" : "Confirm Permanent Delete")}
                </button>
                <button type="button" className="sf-btn-ghost" onClick={() => setDeleteConfirming(false)} disabled={deleting}>
                  {isArabic ? "إلغاء" : "Cancel"}
                </button>
              </div>
            ) : (
              <button type="button" className="sf-btn-danger" onClick={() => setDeleteConfirming(true)}>
                <i className="bi bi-trash3 me-2" />
                {isArabic ? "حذف الحساب نهائياً" : "Delete Account Permanently"}
              </button>
            )}
          </div>
        </section>

      </div>
    </WorkspaceLayout>
  );
}
