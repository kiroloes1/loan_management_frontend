
import React, { useEffect, useState } from "react";

import {
  Cloud,
  RefreshCw,
  ShieldCheck,
  Database,
  Lock,
  CheckCircle2,
  Loader2,
  ExternalLink,
  HardDrive,
  CalendarClock,
  Download,
  AlertTriangle,
} from "lucide-react";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useSystemSettings } from "../../context/shareInfo";
import { isLastBackupValid } from "../../services/lastBackupNotification";

// ======================================================
// Theme Styles
// ======================================================

const fontStyles = `
@import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');

.church-root {
  --p: var(--primary, #0A2947);
  --s: var(--secondary, #8B5E3C);
  --a: var(--accent, #8B5E3C);
  --bg: var(--background, #F3E4C9);

  --p80: color-mix(in srgb, var(--p) 80%, transparent);
  --p70: color-mix(in srgb, var(--p) 70%, transparent);
  --p60: color-mix(in srgb, var(--p) 60%, transparent);
  --p50: color-mix(in srgb, var(--p) 50%, transparent);
  --p25: color-mix(in srgb, var(--p) 25%, transparent);
  --p20: color-mix(in srgb, var(--p) 20%, transparent);
  --p15: color-mix(in srgb, var(--p) 15%, transparent);
  --p10: color-mix(in srgb, var(--p) 10%, transparent);
  --p04: color-mix(in srgb, var(--p) 4%, transparent);
  --p02: color-mix(in srgb, var(--p) 2%, transparent);

  --s50: color-mix(in srgb, var(--s) 50%, transparent);
  --s30: color-mix(in srgb, var(--s) 30%, transparent);
  --s10: color-mix(in srgb, var(--s) 10%, transparent);

  --bg70: color-mix(in srgb, var(--bg) 70%, transparent);
}


.church-root button:focus-visible {
  outline: 2px solid var(--a);
  outline-offset: 2px;
}
`;

// ======================================================
// Cross Icon
// ======================================================

function Cross({ size = 24, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="currentColor"
    >
      <rect x="10" y="2" width="4" height="20" />
      <rect x="2" y="10" width="20" height="4" />
    </svg>
  );
}

// ======================================================
// Component
// ======================================================

const BackupSettings = () => {
  const { settings } = useSystemSettings();

  const [loading, setLoading] = useState(false);
  const [loadingMan, setLoadingMan] = useState(false);

  const [lastBackup, setLastBackup] = useState("جاري تحميل البيانات...");
  const [lastBackupManual, setLastBackupManual] = useState(
    localStorage.getItem("lastBackup") || "لم يتم إنشاء نسخة بعد"
  );

  const [isLastBackup, setIsLastBackup] = useState(false);

  const [googleAccount, setGoogleAccount] = useState({
    email: "",
    name: "",
    picture: "",
  });

  // ======================================================
  // Google Authentication
  // ======================================================

  const handleGoogleAuth = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      showAlert({
        title: "يجب تسجيل الدخول أولاً",
        icon: "warning",
      });
      return;
    }

    const url = `https://loan-management-lemon.vercel.app/v1/auth/google?token=${token}`;

    const popup = window.open(
      url,
      "_blank",
      "width=500,height=600"
    );

    if (!popup) {
      showAlert({
        title: "تعذر فتح نافذة Google",
        text: "يرجى السماح بفتح النوافذ المنبثقة من المتصفح",
        icon: "warning",
      });
    }
  };

  // ======================================================
  // Manual Backup
  // ======================================================

  const handleManualBackup = async () => {
    setLoadingMan(true);

    try {
      const response = await api.get("/backupMaual");

      if (!response.data.success) {
        throw new Error(
          response.data.error || "حدث خطأ أثناء إنشاء النسخة الاحتياطية"
        );
      }

      const dataStr = JSON.stringify(
        response.data.data,
        null,
        2
      );

      const blob = new Blob(
        [dataStr],
        { type: "application/json" }
      );

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download = `backup-${Date.now()}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      const backupDate = new Date().toLocaleString("en-EG");

      localStorage.setItem("lastBackup", backupDate);

      setLastBackupManual(backupDate);

      showAlert({
        title: "تم تنزيل النسخة الاحتياطية",
        text: "تم حفظ ملف النسخة الاحتياطية على جهازك",
        icon: "success",
      });

    } catch (error) {
      console.error("Manual Backup Error:", error);

      showAlert({
        title: "فشل النسخ الاحتياطي",
        text:
          error.response?.data?.error ||
          "حدث خطأ أثناء تحميل النسخة الاحتياطية",
        icon: "error",
      });

    } finally {
      setLoadingMan(false);
    }
  };

  // ======================================================
  // Google Drive Backup
  // ======================================================

  const handleGoogleDriveBackup = async () => {
    setLoading(true);

    try {
      const response = await api.get("/backup");

      if (!response.data.success) {
        throw new Error(
          response.data.error || "حدث خطأ غير متوقع"
        );
      }

      await lastUpdate();
      await MakeSureIsLastBackup();

      showAlert({
        title: "تم النسخ الاحتياطي بنجاح",
        text: "تم تحديث ملف البيانات على Google Drive",
        icon: "success",
      });

    } catch (error) {
      console.error("Backup Error:", error);

      showAlert({
        title: "فشل النسخ السحابي",
        text:
          error.response?.data?.error ||
          error.message ||
          "تأكد من ربط حساب Google Drive واتصال الإنترنت",
        icon: "error",
      });

    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // Get Last Cloud Backup
  // ======================================================

  const lastUpdate = async () => {
    try {
      const response = await api.get("/lastUpdate");

      if (response.data.updatedAt) {
        setLastBackup(
          new Date(response.data.updatedAt).toLocaleString("en-EG")
        );
      } else {
        setLastBackup("لا توجد نسخة احتياطية");
      }

    } catch (error) {
      console.error("Last Backup Error:", error);
      setLastBackup("تعذر تحميل تاريخ النسخ");
    }
  };

  // ======================================================
  // Get Google Account
  // ======================================================

  const backupLocation = async () => {
    try {
      const response = await api.get("/google-account");

      setGoogleAccount({
        email: response.data.email || "",
        name: response.data.name || "",
        picture: response.data.picture || "",
      });

    } catch (error) {
      console.error("Google Account Error:", error);
    }
  };

  // ======================================================
  // Check Backup Status
  // ======================================================

  const MakeSureIsLastBackup = async () => {
    try {
      const result = await isLastBackupValid();
      setIsLastBackup(result);
    } catch (error) {
      console.error("Backup Validation Error:", error);
      setIsLastBackup(false);
    }
  };

  // ======================================================
  // Initial Data
  // ======================================================

  useEffect(() => {
    lastUpdate();
    MakeSureIsLastBackup();
    backupLocation();
  }, []);

  // ======================================================
  // UI
  // ======================================================

  return (
    <div
      className="church-root min-h-screen bg-[color:var(--bg)]"
      dir="rtl"
    >
      <style>{fontStyles}</style>

      {/* ==================== Header ==================== */}

      <header className="bg-[color:var(--p)] text-[color:var(--bg)] border-b-4 border-double border-[color:var(--s)]">
        <div className="px-4 md:px-8 py-7 flex flex-col md:flex-row md:items-center justify-between gap-5">

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 shrink-0 rounded-md border border-[color:var(--bg70)] flex items-center justify-center">
              <Database size={27} />
            </div>

            <div>
              <h1 className="church-heading text-3xl md:text-4xl font-bold leading-tight">
                إعدادات النسخ الاحتياطي
              </h1>

              <p className="text-sm text-[color:var(--bg70)] mt-1">
                {settings?.churchName ||
                  "إدارة وحماية النسخ الاحتياطية لبيانات النظام"}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              lastUpdate();
              MakeSureIsLastBackup();
              backupLocation();
            }}
            className="flex items-center justify-center gap-2 bg-[color:var(--bg)] text-[color:var(--p)] px-6 py-3 rounded-md font-bold hover:brightness-95 transition"
          >
            <RefreshCw size={18} />
            تحديث البيانات
          </button>

        </div>
      </header>

      <main className="px-4 md:px-8 py-8">

        {/* ==================== Summary Cards ==================== */}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 bg-white border border-[color:var(--p15)] rounded-md divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[color:var(--p15)] mb-6">

          {/* Cloud Status */}

          <div className="p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-[color:var(--p70)]">
                حالة النسخ السحابي
              </p>

              <p className="church-heading text-2xl font-bold text-[color:var(--p)] mt-2">
                {isLastBackup ? "النسخ محدث" : "يحتاج مراجعة"}
              </p>
            </div>

            <ShieldCheck
              size={30}
              className="text-[color:var(--s)] shrink-0"
            />
          </div>

          {/* Google Account */}

          <div className="p-5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-[color:var(--p70)]">
                حساب Google Drive
              </p>

              <p className="text-sm font-bold text-[color:var(--p)] mt-2 truncate">
                {googleAccount.email || "غير متصل"}
              </p>
            </div>

            <Cloud
              size={30}
              className="text-[color:var(--s)] shrink-0"
            />
          </div>

          {/* Manual Backup */}

          <div className="p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-[color:var(--p70)]">
                النسخ المحلي
              </p>

              <p className="church-heading text-2xl font-bold text-[color:var(--p)] mt-2">
                {localStorage.getItem("lastBackup") ? "متوفر" : "غير متوفر"}
              </p>
            </div>

            <HardDrive
              size={30}
              className="text-[color:var(--s)] shrink-0"
            />
          </div>

        </section>

        {/* ==================== Main Layout ==================== */}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          {/* ==================== Main Content ==================== */}

          <div className="xl:col-span-2 space-y-6">

            {/* Backup Status */}

            <section className="bg-white border border-[color:var(--p15)] rounded-md overflow-hidden">

              <div className="px-5 py-4 border-b-2 border-[color:var(--s)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Database
                    size={21}
                    className="text-[color:var(--s)]"
                  />

                  <h2 className="church-heading text-2xl font-bold text-[color:var(--p)]">
                    حالة النسخ الاحتياطي
                  </h2>
                </div>

                <span
                  className={`flex items-center gap-2 px-3 py-2 rounded-md border text-xs font-bold ${
                    isLastBackup
                      ? "border-emerald-700/30 text-emerald-800 bg-emerald-50"
                      : "border-amber-700/30 text-amber-800 bg-amber-50"
                  }`}
                >
                  <ShieldCheck size={16} />

                  {isLastBackup
                    ? "النسخ الاحتياطي محدث"
                    : "يجب مراجعة النسخ الاحتياطي"}
                </span>
              </div>

              <div className="p-5 space-y-4">

                {/* Cloud Backup Date */}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 bg-[color:var(--p04)] border border-[color:var(--p15)] rounded-md">
                  <div className="flex items-center gap-3">
                    <Cloud
                      size={20}
                      className="text-[color:var(--s)]"
                    />

                    <span className="text-sm font-semibold text-[color:var(--p)]">
                      آخر نسخة احتياطية سحابية
                    </span>
                  </div>

                  <span className="text-sm font-bold text-[color:var(--p)]">
                    {lastBackup}
                  </span>
                </div>

                {/* Manual Backup Date */}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 bg-[color:var(--p04)] border border-[color:var(--p15)] rounded-md">
                  <div className="flex items-center gap-3">
                    <HardDrive
                      size={20}
                      className="text-[color:var(--s)]"
                    />

                    <span className="text-sm font-semibold text-[color:var(--p)]">
                      آخر نسخة احتياطية محلية
                    </span>
                  </div>

                  <span className="text-sm font-bold text-[color:var(--p)]">
                    {lastBackupManual}
                  </span>
                </div>

                {/* Storage Location */}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 bg-[color:var(--p04)] border border-[color:var(--p15)] rounded-md">
                  <div className="flex items-center gap-3">
                    <Cloud
                      size={20}
                      className="text-[color:var(--s)]"
                    />

                    <span className="text-sm font-semibold text-[color:var(--p)]">
                      مكان التخزين الحالي
                    </span>
                  </div>

                  <span className="text-sm font-bold text-[color:var(--p)] break-all">
                    {googleAccount.email
                      ? `${googleAccount.email} | ${googleAccount.name}`
                      : "غير متصل"}
                  </span>
                </div>

                {/* Google Profile */}

                {googleAccount.picture && (
                  <div className="flex items-center justify-between gap-4 p-4 bg-[color:var(--p04)] border border-[color:var(--p15)] rounded-md">

                    <div>
                      <p className="text-xs text-[color:var(--p60)] mb-1">
                        الحساب المرتبط
                      </p>

                      <p className="font-bold text-[color:var(--p)]">
                        {googleAccount.name || "Google Account"}
                      </p>
                    </div>

                    <img
                      src={googleAccount.picture}
                      alt="Google Account"
                      className="w-14 h-14 rounded-md border-2 border-[color:var(--s)] object-cover"
                    />

                  </div>
                )}

                {/* Actions */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">

                  <button
                    onClick={handleManualBackup}
                    disabled={loadingMan}
                    className="flex items-center justify-center gap-2 bg-[color:var(--p)] text-[color:var(--bg)] p-4 rounded-md font-bold hover:brightness-110 transition disabled:opacity-50"
                  >
                    {loadingMan ? (
                      <Loader2 size={19} className="animate-spin" />
                    ) : (
                      <Download size={19} />
                    )}

                    {loadingMan
                      ? "جاري تجهيز النسخة..."
                      : "تحميل نسخة احتياطية محلية"}
                  </button>

                  <button
                    onClick={handleGoogleDriveBackup}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 bg-[color:var(--s)] text-[color:var(--bg)] p-4 rounded-md font-bold hover:brightness-110 transition disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 size={19} className="animate-spin" />
                    ) : (
                      <Cloud size={19} />
                    )}

                    {loading
                      ? "جاري رفع النسخة..."
                      : "بدء النسخ السحابي"}
                  </button>

                </div>
              </div>
            </section>

            {/* ==================== Backup Information ==================== */}

            <section className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* Manual Backup Information */}

              <div className="bg-white border border-[color:var(--p15)] rounded-md overflow-hidden">

                <div className="p-5 border-b-2 border-[color:var(--s)] flex items-center gap-3">
                  <Download
                    size={21}
                    className="text-[color:var(--s)]"
                  />

                  <h3 className="church-heading text-2xl font-bold text-[color:var(--p)]">
                    النسخ الاحتياطي المحلي
                  </h3>
                </div>

                <div className="p-5">

                  <p className="text-sm text-[color:var(--p70)] leading-7">
                    عند الضغط على زر تحميل النسخة الاحتياطية، سيتم استخراج
                    بيانات النظام من قاعدة البيانات وتحويلها إلى ملف بصيغة
                    JSON، ثم تحميله مباشرة على جهازك.
                  </p>

                  <div className="mt-5 p-4 bg-[color:var(--p04)] border border-[color:var(--p15)] rounded-md flex items-start gap-3">
                    <CheckCircle2
                      size={19}
                      className="text-[color:var(--s)] shrink-0 mt-0.5"
                    />

                    <p className="text-xs font-semibold text-[color:var(--p70)] leading-6">
                      يُنصح بالاحتفاظ بنسخة احتياطية محلية بشكل دوري،
                      لضمان توفر نسخة إضافية من بيانات النظام.
                    </p>
                  </div>

                </div>
              </div>

              {/* Cloud Backup Information */}

              <div className="bg-white border border-[color:var(--p15)] rounded-md overflow-hidden">

                <div className="p-5 border-b-2 border-[color:var(--s)] flex items-center gap-3">
                  <Cloud
                    size={21}
                    className="text-[color:var(--s)]"
                  />

                  <h3 className="church-heading text-2xl font-bold text-[color:var(--p)]">
                    النسخ الاحتياطي السحابي
                  </h3>
                </div>

                <div className="p-5">

                  <p className="text-sm text-[color:var(--p70)] leading-7">
                    يتم حفظ النسخة الاحتياطية على Google Drive، ويمكن
                    للنظام تحديث ملف النسخة الاحتياطية الموجود بدلاً من
                    إنشاء ملف جديد في كل مرة.
                  </p>

                  <div className="mt-5 p-4 bg-[color:var(--p04)] border border-[color:var(--p15)] rounded-md flex items-start gap-3">
                    <CalendarClock
                      size={19}
                      className="text-[color:var(--s)] shrink-0 mt-0.5"
                    />

                    <p className="text-xs font-semibold text-[color:var(--p70)] leading-6">
                      موعد النسخ التلقائي المحدد في النظام هو الساعة
                      <span className="font-black text-[color:var(--p)] mx-1">
                        06:00 مساءً
                      </span>
                      يومياً.
                    </p>
                  </div>

                </div>
              </div>

            </section>

          </div>

          {/* ==================== Side Panel ==================== */}

          <aside className="space-y-6">

            {/* Google Drive Connection */}

            <section className="bg-white border border-[color:var(--p15)] rounded-md overflow-hidden">

              <div className="p-5 border-b-2 border-[color:var(--s)]">
                <h3 className="church-heading text-2xl font-bold text-[color:var(--p)]">
                  ربط Google Drive
                </h3>

                <p className="text-xs text-[color:var(--p60)] mt-1">
                  إدارة حساب التخزين السحابي
                </p>
              </div>

              <div className="p-5 text-center">

                <div className="w-20 h-20 bg-[color:var(--p04)] border border-[color:var(--p15)] rounded-md flex items-center justify-center mx-auto mb-4">
                  <Cloud
                    size={38}
                    className="text-[color:var(--s)]"
                  />
                </div>

                <h4 className="font-bold text-[color:var(--p)] text-lg mb-2">
                  {googleAccount.email
                    ? "الحساب متصل"
                    : "الحساب غير متصل"}
                </h4>

                <p className="text-sm text-[color:var(--p60)] leading-6 mb-5">
                  {googleAccount.email
                    ? "تم ربط النظام بحساب Google Drive."
                    : "يجب ربط النظام بحساب Google حتى تتمكن من حفظ النسخ الاحتياطية سحابياً."}
                </p>

                {googleAccount.email && (
                  <div className="mb-5 p-3 bg-[color:var(--p04)] border border-[color:var(--p15)] rounded-md">
                    <p className="text-xs text-[color:var(--p60)] mb-1">
                      البريد الإلكتروني
                    </p>

                    <p className="text-sm font-bold text-[color:var(--p)] break-all">
                      {googleAccount.email}
                    </p>
                  </div>
                )}

                <button
                  onClick={handleGoogleAuth}
                  className="w-full flex items-center justify-center gap-2 bg-[color:var(--s)] text-[color:var(--bg)] p-3 rounded-md font-bold hover:brightness-110 transition"
                >
                  <ExternalLink size={18} />

                  {googleAccount.email
                    ? "إعادة ربط الحساب"
                    : "ربط Google Drive"}
                </button>

              </div>
            </section>

            {/* Important Notice */}

            <section className="bg-white border border-[color:var(--p15)] rounded-md overflow-hidden">

              <div className="p-4 border-b border-[color:var(--p15)] flex items-center gap-2">
                <AlertTriangle
                  size={19}
                  className="text-[color:var(--s)]"
                />

                <h4 className="font-bold text-[color:var(--p)]">
                  تنبيه هام
                </h4>
              </div>

              <div className="p-5">
                <p className="text-xs text-[color:var(--p70)] font-semibold leading-7">
                  يجب التأكد من تحديث النسخ الاحتياطية بشكل دوري.
                  في حالة عدم وجود نسخة حديثة، يُرجى مراجعة اتصال
                  Google Drive وإعادة ربط الحساب عند الحاجة.
                </p>
              </div>

            </section>

            {/* Security Notice */}

            <section className="bg-white border border-[color:var(--p15)] rounded-md overflow-hidden">

              <div className="p-4 border-b border-[color:var(--p15)] flex items-center gap-2">
                <Lock
                  size={19}
                  className="text-[color:var(--s)]"
                />

                <h4 className="font-bold text-[color:var(--p)]">
                  حماية البيانات
                </h4>
              </div>

              <div className="p-5">
                <p className="text-xs text-[color:var(--p70)] font-semibold leading-7">
                  تحتوي النسخ الاحتياطية على بيانات النظام وسجلاته
                  ومعلوماته المالية. يجب الاحتفاظ بالملفات في مكان آمن،
                  وعدم مشاركتها مع أشخاص غير مخولين.
                </p>
              </div>

            </section>

          </aside>

        </div>
      </main>
    </div>
  );
};

export default BackupSettings;
