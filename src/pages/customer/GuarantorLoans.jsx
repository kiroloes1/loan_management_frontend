
import React, { useCallback, useEffect, useState } from "react";
import {
  User,
  Phone,
  CreditCard,
  HandCoins,
  Wallet,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Eye,
  Printer,
  CalendarDays,
  FileText,
  ArrowRight,
  ShieldCheck,
  Users,
} from "lucide-react";

import { useParams, useNavigate } from "react-router-dom";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useSystemSettings } from "../../context/shareInfo";
import { CopticCross } from "../../services/cross";

// ======================================================
// Styles
// ======================================================

const fontStyles = `
@import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;500;600;700;800&display=swap');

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

    --s30: color-mix(in srgb, var(--s) 30%, transparent);
    --s10: color-mix(in srgb, var(--s) 10%, transparent);

    font-family: 'Cairo', sans-serif;
    color: var(--p);
}

.church-root .church-heading {
    font-family: 'Amiri', serif;
}
`;

// ======================================================
// Helpers
// ======================================================

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-EG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const statusLabels = {
  active: "نشط",
  pending: "قيد الانتظار",
  completed: "مكتمل",
  overdue: "متأخر",
  cancelled: "ملغي",
};

const initialSummary = {
  totalLoans: 0,
  totalAmount: 0,
  totalPaid: 0,
  totalRemaining: 0,
};

// ======================================================
// Main Component
// ======================================================

export default function GuarantorLoans() {
  const { customerId } = useParams();

  const navigate = useNavigate();

  const { settings } = useSystemSettings();

  // ======================================================
  // States
  // ======================================================

  const [guarantor, setGuarantor] = useState(null);

  const [loans, setLoans] = useState([]);

  const [summary, setSummary] = useState(initialSummary);

  const [loading, setLoading] = useState(true);

  // ======================================================
  // Get Guaranteed Loans
  // ======================================================

  const getGuarantorLoans = useCallback(async () => {
    if (!customerId) return;

    try {
      setLoading(true);

      const response = await api.get(
        `/customer/${customerId}/guaranteed-loans`
      );

      if (response.data.success) {
        setGuarantor(
          response.data.guarantor ||
          response.data.customer ||
          null
        );

        setLoans(response.data.loans || []);

        setSummary({
          ...initialSummary,
          ...(response.data.summary || {}),
        });
      } else {
        setLoans([]);
        setSummary(initialSummary);
      }
    } catch (error) {
      console.error("Get Guarantor Loans Error:", error);

      showAlert({
        title:
          error.response?.data?.message ||
          "حدث خطأ أثناء تحميل القروض المرتبطة بالضامن",
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    getGuarantorLoans();
  }, [getGuarantorLoans]);

  // ======================================================
  // View Loan
  // ======================================================

  const viewLoan = (loan) => {
    navigate(`/loans/${loan._id}`);
  };

  // ======================================================
  // Print Loan
  // ======================================================

  const printLoan = (loan) => {
    navigate(`/loans/invoice/${loan._id}`);
  };

  // ======================================================
  // Render
  // ======================================================

  return (
    <div
      className="w-full min-w-0 church-root min-h-screen p-3 sm:p-4 md:p-7"
      dir="rtl"
    >
      <style>{fontStyles}</style>

      {/* ================================================== */}
      {/* Header */}
      {/* ================================================== */}

      <div className="bg-[color:var(--p)] text-[color:var(--bg)] rounded-lg overflow-hidden shadow-lg mb-5 sm:mb-7">

        <div className="p-4 sm:p-6 md:p-8 flex flex-col sm:flex-row justify-between sm:items-center gap-4">

          <div className="flex items-center gap-3 sm:gap-4 min-w-0">

            <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-lg bg-white/10 flex items-center justify-center">
              <ShieldCheck
                size={26}
                className="text-[color:var(--s)]"
              />
            </div>

            <div className="min-w-0">

              <h1 className="church-heading text-2xl sm:text-3xl font-bold">
                القروض المرتبطة بالضامن
              </h1>

              <p className="text-xs sm:text-sm opacity-75 mt-1">
                {settings?.churchName || "نظام إدارة القروض"}
              </p>

            </div>

          </div>

          <div className="flex flex-col sm:flex-row gap-2">

            <button
              onClick={() => navigate(-1)}
              className="flex items-center justify-center gap-2 bg-white/10 px-4 py-3 rounded-lg font-bold hover:bg-white/20 transition"
            >
              <ArrowRight size={18} />
              رجوع
            </button>

            <button
              onClick={getGuarantorLoans}
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-[color:var(--bg)] text-[color:var(--p)] px-5 py-3 rounded-lg font-bold hover:opacity-90 transition disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
              تحديث البيانات
            </button>

          </div>

        </div>

        

      </div>

      {/* ================================================== */}
      {/* Loading */}
      {/* ================================================== */}

      {loading ? (

        <div className="bg-white rounded-lg border border-[color:var(--p15)] p-12 text-center">

          <RefreshCw
            className="animate-spin mx-auto mb-3 text-[color:var(--s)]"
            size={30}
          />

          <p className="text-sm text-[color:var(--p60)]">
            جاري تحميل بيانات الضامن والقروض...
          </p>

        </div>

      ) : !guarantor ? (

        <div className="bg-white rounded-lg border border-[color:var(--p15)] p-12 text-center">

          <AlertCircle
            size={40}
            className="mx-auto mb-3 text-red-500"
          />

          <p className="font-bold">
            لم يتم العثور على بيانات الضامن
          </p>

        </div>

      ) : (

        <>

          {/* ================================================== */}
          {/* Guarantor Information */}
          {/* ================================================== */}

          <div className="bg-white rounded-lg border border-[color:var(--p15)] shadow-sm p-4 sm:p-6 mb-5 sm:mb-7">

            <div className="flex items-center gap-3 mb-5">

              <div className="w-11 h-11 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
                <ShieldCheck size={22} />
              </div>

              <div>
                <h2 className="church-heading text-xl sm:text-2xl font-bold">
                  بيانات الضامن
                </h2>

                <p className="text-xs text-[color:var(--p60)]">
                  المعلومات الشخصية للضامن
                </p>
              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">

              <InfoItem label="اسم الضامن" icon={<User size={17} />}>
                {guarantor.Name || "-"}
              </InfoItem>

              <InfoItem label="رقم الهاتف" icon={<Phone size={17} />}>
                <span dir="ltr" className="inline-block">
                  {guarantor.Phone || "-"}
                </span>
              </InfoItem>

              <InfoItem label="الرقم القومي" icon={<CreditCard size={17} />}>
                <span dir="ltr" className="inline-block">
                  {guarantor.NationalID || "-"}
                </span>
              </InfoItem>

              <InfoItem label="النشاط" icon={<FileText size={17} />}>
                {guarantor.Activity || "-"}
              </InfoItem>

            </div>

          </div>

          {/* ================================================== */}
          {/* Statistics */}
          {/* ================================================== */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-5 sm:mb-7">

            <StatCard
              title="إجمالي القروض المضمونة"
              value={summary.totalLoans}
              icon={<HandCoins size={23} />}
              type="number"
            />

            <StatCard
              title="إجمالي مبالغ القروض"
              value={summary.totalAmount}
              icon={<Wallet size={23} />}
            />

            <StatCard
              title="إجمالي المبالغ المسددة"
              value={summary.totalPaid}
              icon={<CheckCircle size={23} />}
            />

            <StatCard
              title="إجمالي المبالغ المتبقية"
              value={summary.totalRemaining}
              icon={<Clock size={23} />}
            />

          </div>

          {/* ================================================== */}
          {/* Guaranteed Loans List */}
          {/* ================================================== */}

          <div className="bg-white rounded-lg border border-[color:var(--p15)] shadow-sm overflow-hidden">

            <div className="p-4 sm:p-6 border-b border-[color:var(--p10)]">

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
                  <Users size={21} />
                </div>

                <div>
                  <h2 className="church-heading text-xl sm:text-2xl font-bold">
                    سجل القروض المضمونة
                  </h2>

                  <p className="text-xs sm:text-sm text-[color:var(--p60)] mt-1">
                    جميع القروض التي قام {guarantor.Name} بضمانها
                  </p>
                </div>

              </div>

            </div>

            {loans.length === 0 ? (

              <div className="text-center p-10 sm:p-12">

                <HandCoins
                  size={42}
                  className="mx-auto mb-3 text-[color:var(--p25)]"
                />

                <p className="font-bold">
                  لا توجد قروض مرتبطة بهذا الضامن
                </p>

                <p className="text-sm text-[color:var(--p50)] mt-1">
                  لم يتم تسجيل أي قرض يكون هذا الشخص ضامنًا فيه حتى الآن
                </p>

              </div>

            ) : (

              <>

                {/* Desktop Table */}

                <div className="hidden xl:block overflow-x-auto">

                  <table className="w-full min-w-[1200px] text-right">

                    <thead className="bg-[color:var(--p04)] text-[color:var(--p70)] text-sm">

                      <tr>
                        <th className="p-4">رقم القرض</th>
                        <th className="p-4">اسم العميل المقترض</th>
                        <th className="p-4">هاتف العميل</th>
                        <th className="p-4">الخدمة</th>
                        <th className="p-4">مبلغ القرض</th>
                        <th className="p-4">إجمالي المستحق</th>
                        <th className="p-4">المدفوع</th>
                        <th className="p-4">المتبقي</th>
                        <th className="p-4">تاريخ البداية</th>
                        <th className="p-4">الحالة</th>
                        <th className="p-4 text-center">الإجراءات</th>
                      </tr>

                    </thead>

                    <tbody className="divide-y divide-[color:var(--p10)]">

                      {loans.map((loan) => (

                        <tr
                          key={loan._id}
                          className="hover:bg-[color:var(--p04)] transition"
                        >

                          <td className="p-4 font-extrabold text-[color:var(--s)]">
                            #{loan.loanNumber}
                          </td>

                          <td className="p-4 font-bold">
                            {loan.customer?.Name || "-"}
                          </td>

                          <td className="p-4">
                            <span dir="ltr" className="inline-block">
                              {loan.customer?.Phone || "-"}
                            </span>
                          </td>

                          <td className="p-4 font-semibold">
                            {loan.service?.name || "-"}
                          </td>

                          <td className="p-4">
                            {formatMoney(loan.amount)} ج.م
                          </td>

                          <td className="p-4 font-bold">
                            {formatMoney(loan.totalAmount)} ج.م
                          </td>

                          <td className="p-4 text-green-700 font-bold">
                            {formatMoney(loan.paidAmount)} ج.م
                          </td>

                          <td className="p-4 text-red-700 font-bold">
                            {formatMoney(loan.remainingAmount)} ج.م
                          </td>

                          <td className="p-4 text-sm">
                            {formatDate(loan.startDate)}
                          </td>

                          <td className="p-4">
                            <LoanStatusBadge status={loan.status} />
                          </td>

                          <td className="p-4">
                            <LoanActions
                              loan={loan}
                              onView={viewLoan}
                              onPrint={printLoan}
                            />
                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

                {/* Mobile / Tablet Cards */}

                <div className="xl:hidden p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">

                  {loans.map((loan) => (

                    <div
                      key={loan._id}
                      className="rounded-lg border border-[color:var(--p10)] p-4 flex flex-col gap-4"
                    >

                      {/* Card Header */}

                      <div className="flex justify-between items-center gap-3">

                        <div className="flex items-center gap-3 min-w-0">

                          <div className="w-10 h-10 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
                            <HandCoins size={20} />
                          </div>

                          <div className="min-w-0">
                            <p className="font-extrabold text-[color:var(--s)]">
                              قرض رقم #{loan.loanNumber}
                            </p>

                            <p className="text-xs text-[color:var(--p60)] mt-1">
                              {loan.service?.name || "بدون خدمة"}
                            </p>
                          </div>

                        </div>

                        <LoanStatusBadge status={loan.status} />

                      </div>

                      {/* Borrower Information */}

                      <div className="rounded-lg bg-[color:var(--p04)] p-3">

                        <p className="text-xs text-[color:var(--p60)] mb-2 flex items-center gap-2">
                          <User size={15} />
                          العميل المقترض
                        </p>

                        <p className="font-bold">
                          {loan.customer?.Name || "-"}
                        </p>

                        <p className="text-sm text-[color:var(--p60)] mt-1" dir="ltr">
                          {loan.customer?.Phone || "-"}
                        </p>

                        <p className="text-xs text-[color:var(--p60)] mt-1" dir="ltr">
                          {loan.customer?.NationalID || ""}
                        </p>

                      </div>

                      {/* Financial Details */}

                      <div className="grid grid-cols-2 gap-3">

                        <InfoItem label="مبلغ القرض">
                          {formatMoney(loan.amount)} ج.م
                        </InfoItem>

                        <InfoItem label="إجمالي المستحق">
                          {formatMoney(loan.totalAmount)} ج.م
                        </InfoItem>

                        <InfoItem label="المدفوع">
                          <span className="text-green-700 font-bold">
                            {formatMoney(loan.paidAmount)} ج.م
                          </span>
                        </InfoItem>

                        <InfoItem label="المتبقي">
                          <span className="text-red-700 font-bold">
                            {formatMoney(loan.remainingAmount)} ج.م
                          </span>
                        </InfoItem>

                        <InfoItem label="القسط الشهري">
                          {formatMoney(loan.monthlyInstallment)} ج.م
                        </InfoItem>

                        <InfoItem label="مدة القرض">
                          {loan.duration || 0} شهر
                        </InfoItem>

                      </div>

                      {/* Dates */}

                      <div className="grid grid-cols-2 gap-3">

                        <InfoItem label="تاريخ البداية">
                          <span className="flex items-center gap-2">
                            <CalendarDays size={15} />
                            {formatDate(loan.startDate)}
                          </span>
                        </InfoItem>

                        <InfoItem label="تاريخ الانتهاء">
                          <span className="flex items-center gap-2">
                            <CalendarDays size={15} />
                            {formatDate(loan.endDate)}
                          </span>
                        </InfoItem>

                      </div>

                      {/* Actions */}

                      <div className="pt-3 border-t border-[color:var(--p10)] flex justify-end gap-2">

                        <LoanActions
                          loan={loan}
                          onView={viewLoan}
                          onPrint={printLoan}
                        />

                      </div>

                    </div>

                  ))}

                </div>

              </>

            )}

          </div>

        </>

      )}

    </div>
  );
}

// ======================================================
// Info Item
// ======================================================

function InfoItem({ label, children, icon }) {
  return (
    <div className="p-3 rounded-lg bg-[color:var(--p04)] min-w-0">

      <p className="text-xs text-[color:var(--p60)] mb-1 flex items-center gap-1.5">
        {icon}
        {label}
      </p>

      <div className="text-sm font-semibold text-[color:var(--p)] break-words">
        {children}
      </div>

    </div>
  );
}

// ======================================================
// Statistics Card
// ======================================================

function StatCard({ title, value, icon, type }) {
  return (
    <div className="bg-white rounded-lg border border-[color:var(--p15)] p-4 sm:p-5 shadow-sm">

      <div className="flex justify-between items-center gap-3">

        <div className="min-w-0">

          <p className="text-sm text-[color:var(--p60)]">
            {title}
          </p>

          <h3 className="text-xl sm:text-2xl font-extrabold text-[color:var(--p)] mt-2">
            {type === "number"
              ? Number(value || 0).toLocaleString("en-EG")
              : `${formatMoney(value)} ج.م`}
          </h3>

        </div>

        <div className="w-11 h-11 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
          {icon}
        </div>

      </div>

      <div className="h-1 bg-[color:var(--s30)] rounded-md mt-4" />

    </div>
  );
}

// ======================================================
// Loan Status Badge
// ======================================================

function LoanStatusBadge({ status }) {

  const styles = {
    active: "bg-green-50 text-green-700",
    completed: "bg-blue-50 text-blue-700",
    overdue: "bg-red-50 text-red-700",
    pending: "bg-yellow-50 text-yellow-700",
    cancelled: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {statusLabels[status] || "غير معروف"}
    </span>
  );
}

// ======================================================
// Loan Actions
// ======================================================

function LoanActions({ loan, onView, onPrint }) {
  return (
    <div className="flex justify-center gap-2">

      <button
        onClick={() => onView(loan)}
        title="تفاصيل القرض"
        className="p-2.5 rounded-lg bg-[color:var(--p10)] text-[color:var(--p)] hover:bg-[color:var(--p20)] transition"
      >
        <Eye size={18} />
      </button>

      <button
        onClick={() => onPrint(loan)}
        title="معاينة وطباعة الفاتورة"
        className="p-2.5 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] hover:bg-[color:var(--s30)] transition"
      >
        <Printer size={18} />
      </button>

    </div>
  );
}
