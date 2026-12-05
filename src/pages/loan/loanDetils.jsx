
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Banknote,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  UserRound,
  Users,
  Wallet,
  CircleDollarSign,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  Loader2,
  Phone,
  CreditCard,
  Receipt,
  Building2,
  Printer,
} from "lucide-react";

import api from "../../services/api";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const formatMoney = (value) => {
  return new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
};

const formatDate = (date) => {
  if (!date) return "غير محدد";

  return new Date(date).toLocaleDateString("en-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "غير محدد";

  return new Date(date).toLocaleString("en-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const loanStatusMap = {
  pending: {
    label: "قيد الانتظار",
    color: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  },
  active: {
    label: "نشط",
    color: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  },
  completed: {
    label: "مكتمل",
    color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  },
  overdue: {
    label: "متأخر",
    color: "bg-red-500/10 text-red-600 border-red-500/20",
  },
  cancelled: {
    label: "ملغي",
    color: "bg-gray-500/10 text-gray-500 border-gray-500/20",
  },
};

const installmentStatusMap = {
  paid: {
    label: "تم السداد",
    color: "bg-emerald-500/10 text-emerald-600",
  },
  partial: {
    label: "سداد جزئي",
    color: "bg-amber-500/10 text-amber-600",
  },
  unpaid: {
    label: "لم يسدد",
    color: "bg-blue-500/10 text-blue-600",
  },
  overdue: {
    label: "متأخر",
    color: "bg-red-500/10 text-red-600",
  },
};

const paymentMethodMap = {
  cash: "نقدي",
  bank_transfer: "تحويل بنكي",
  other: "أخرى",
};

// -----------------------------------------------------------------------------
// Reusable UI
// -----------------------------------------------------------------------------

const SectionTitle = ({ icon: Icon, title, description }) => (
  <div className="flex items-center gap-3 mb-5">
    <div className="w-10 h-10 rounded-lg bg-[color:var(--secondary)] flex items-center justify-center text-[color:var(--accent)]">
      <Icon size={20} />
    </div>

    <div>
      <h3 className="font-bold text-[color:var(--primary)] text-base">
        {title}
      </h3>

      {description && (
        <p className="text-xs text-gray-500 mt-1">{description}</p>
      )}
    </div>
  </div>
);

const InfoItem = ({ label, value, icon: Icon, dir }) => (
  <div className="flex items-start gap-3 p-3 rounded-lg bg-[color:var(--background)] border border-[color:var(--secondary)]">
    {Icon && (
      <div className="mt-0.5 text-[color:var(--primary)] opacity-70">
        <Icon size={17} />
      </div>
    )}

    <div className="min-w-0 flex-1">
      <p className="text-xs text-gray-500 mb-1">{label}</p>

      <p
        dir={dir}
        className="text-sm font-semibold text-[color:var(--primary)] break-words"
      >
        {value ?? "غير محدد"}
      </p>
    </div>
  </div>
);

const SummaryCard = ({
  title,
  value,
  icon: Icon,
  description,
  accent = false,
}) => (
  <div
    className={`rounded-lg border p-4 sm:p-5 transition-all ${
      accent
        ? "bg-[color:var(--primary)] text-white border-[color:var(--primary)]"
        : "bg-[color:var(--background)] border-[color:var(--secondary)]"
    }`}
  >
    <div className="flex items-center justify-between gap-3">
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          accent
            ? "bg-white/10 text-white"
            : "bg-[color:var(--secondary)] text-[color:var(--accent)]"
        }`}
      >
        <Icon size={20} />
      </div>

      <span
        className={`text-xs ${
          accent ? "text-white/70" : "text-gray-500"
        }`}
      >
        {title}
      </span>
    </div>

    <div className="mt-4">
      <p className="text-xl sm:text-2xl font-bold break-words" dir="rtl">
        {value}
      </p>

      {description && (
        <p
          className={`text-xs mt-2 ${
            accent ? "text-white/70" : "text-gray-500"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  </div>
);

const StatusBadge = ({ status, map = loanStatusMap }) => {
  const statusInfo = map[status] || {
    label: status || "غير محدد",
    color: "bg-gray-500/10 text-gray-500 border-gray-500/20",
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${statusInfo.color}`}
    >
      {statusInfo.label}
    </span>
  );
};

// -----------------------------------------------------------------------------
// Main Component
// -----------------------------------------------------------------------------

export default function LoanDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loanData, setLoanData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ---------------------------------------------------------------------------
  // Fetch Loan Details
  // ---------------------------------------------------------------------------

  const fetchLoanDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/loan/${id}`);

      if (!response.data.success) {
        throw new Error(response.data.message || "فشل تحميل بيانات القرض");
      }

      setLoanData(response.data.data);
    } catch (error) {
      console.error("Get loan details error:", error);

      setError(
        error.response?.data?.message ||
          error.message ||
          "حدث خطأ أثناء تحميل تفاصيل القرض"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoanDetails();
  }, [id]);

  // ---------------------------------------------------------------------------
  // Data
  // ---------------------------------------------------------------------------


    const calculateInterest = (loan) => {
    if (!loan) return 0;

    if (loan.interestType === "percentage") {
        return (Number(loan.amount || 0) * Number(loan.interestValue || 0)) / 100;
    }

    if (loan.interestType === "fixed") {
        return Number(loan.interestValue || 0);
    }

    return 0;
};
  const loan = loanData?.loan;
  const interestAmount = calculateInterest(loan);

const interestTypeLabel =
    loan?.interestType === "percentage"
        ? "فائدة نسبة مئوية"
        : loan?.interestType === "fixed"
            ? "فائدة ثابتة"
            : "غير محدد";

const interestDescription =
    loan?.interestType === "percentage"
        ? `${loan.interestValue}%`
        : loan?.interestType === "fixed"
            ? formatMoney(loan.interestValue)
            : "غير محدد";
  const payments = loanData?.payments || [];
  const installments = loanData?.installments || [];
  const financialSummary = loanData?.financialSummary || {};

  const interest = financialSummary.interest || {};
  const progress = Number(financialSummary.progress || 0);
const repayment = financialSummary.repayment || {};
  const paymentStats = useMemo(() => {
    return {
      count: payments.length,
      total: payments.reduce(
        (sum, payment) => sum + Number(payment.amount || 0),
        0
      ),
    };
  }, [payments]);

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------

  if (loading) {
    return (
      <div
        dir="rtl"
        className="church-root min-h-[70vh] flex flex-col items-center justify-center gap-4"
      >
        <Loader2
          size={42}
          className="animate-spin text-[color:var(--primary)]"
        />

        <p className="text-sm text-gray-500 font-medium">
          جاري تحميل تفاصيل القرض...
        </p>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Error
  // ---------------------------------------------------------------------------

  if (error || !loan) {
    return (
      <div
        dir="rtl"
        className="church-root min-h-[60vh] flex items-center justify-center p-4"
      >
        <div className="w-full max-w-md rounded-lg border border-red-500/20 bg-red-500/5 p-6 text-center">
          <AlertCircle size={42} className="mx-auto text-red-500 mb-4" />

          <h2 className="font-bold text-lg text-[color:var(--primary)]">
            تعذر تحميل تفاصيل القرض
          </h2>

          <p className="text-sm text-gray-500 mt-2">{error}</p>

          <div className="flex items-center justify-center gap-3 mt-6">
            <button
              onClick={fetchLoanDetails}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[color:var(--primary)] text-white text-sm font-semibold"
            >
              <RefreshCw size={16} />
              إعادة المحاولة
            </button>

            <button
              onClick={() => navigate(-1)}
              className="px-4 py-2.5 rounded-lg border border-[color:var(--secondary)] text-[color:var(--primary)] text-sm font-semibold"
            >
              رجوع
            </button>
          </div>
        </div>
      </div>
    );
  }




  // ---------------------------------------------------------------------------
  // Main UI
  // ---------------------------------------------------------------------------

  return (
    <div
      dir="rtl"
      className="church-root min-h-screen bg-[color:var(--background)] p-3 sm:p-5 lg:p-6"
    >
      <div className=" mx-auto space-y-5">
{/* ------------------------------------------------------------------ */}
{/* Header */}
{/* ------------------------------------------------------------------ */}

<div className="rounded-lg overflow-hidden  bg-[color:var(--background)] ">
  <div className="bg-[color:var(--primary)] text-white p-4 sm:p-6">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">

      {/* Loan Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 shrink-0 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition"
          title="رجوع"
        >
          <ArrowRight size={20} />
        </button>

        <div className="min-w-0">
          <h1 className="text-lg sm:text-2xl font-bold">
            تفاصيل القرض
          </h1>

          <p className="text-white/70 text-xs sm:text-sm mt-1">
            رقم القرض: #{loan.loanNumber || "—"}
          </p>
        </div>
      </div>

      {/* Actions & Date */}
      <div className="flex items-center justify-between sm:justify-end gap-4">

        {/* Creation Date */}
        <div className="flex items-center gap-2 text-xs sm:text-sm text-white/80">
          <CalendarDays size={17} className="shrink-0" />

          <div>
            <span className="text-white/60 block text-[10px] sm:text-xs">
              تاريخ الإنشاء
            </span>

            <span className="font-medium">
              {formatDate(loan.createdAt)}
            </span>
          </div>
        </div>

        {/* Print Loan Invoice */}
        <button
          onClick={() => navigate(`/loans/invoice/${loan._id}`)}
          title="معاينة وطباعة الفاتورة"
          className="w-11 h-11 shrink-0 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 transition"
        >
          <Printer size={21} />
        </button>

      </div>
    </div>
  </div>

  <div className="h-1.5 bg-[color:var(--secondary)]" />
</div>

        {/* ------------------------------------------------------------------ */}
        {/* Financial Summary */}
        {/* ------------------------------------------------------------------ */}

        <section>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">

            <SummaryCard
              title="إجمالي المبلغ المستحق"
              value={formatMoney(financialSummary.totalAmount)}
              icon={Wallet}
              description="إجمالي المبلغ المطلوب سداده"
              accent
            />

            <SummaryCard
              title="إجمالي المسدد"
              value={formatMoney(financialSummary.paidAmount)}
              icon={CheckCircle2}
              description="إجمالي عمليات السداد"
              
            />

            <SummaryCard
              title="المبلغ المتبقي"
              value={formatMoney(financialSummary.remainingAmount)}
              icon={CircleDollarSign}
              description="المبلغ المتبقي على العميل"
            />

            <SummaryCard
              title="القسط الشهري"
              value={formatMoney(financialSummary.monthlyInstallment)}
              icon={CalendarDays}
              description={`${financialSummary.duration || 2} شهر`}
            />

          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* Payment Progress */}
        {/* ------------------------------------------------------------------ */}

        <section className="rounded-lg border border-[color:var(--secondary)] bg-[color:var(--background)] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-sm font-bold text-[color:var(--primary)]">
                نسبة سداد القرض
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                {installments.length - installments.filter((item) => item.remainingAmount > 0).length || 0}من{" "}
                {installments.length || 0} قسط تم سداده
              </p>
            </div>

            <span className="text-xl font-bold text-[color:var(--primary)]">
{installments.length
  ? (
      ((installments.length -
        installments.filter((item) => item.remainingAmount > 0).length) /
        installments.length) *
      100
    ).toFixed(2)
  : 0}%             
            </span>
          </div>

          <div className="h-3 rounded-md bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-md bg-[color:var(--secondary)] transition-all duration-700"
              style={{ width: `${Math.min(Math.max( (
      ((installments.length -
        installments.filter((item) => item.remainingAmount > 0).length) /
        installments.length) *
      100
    ), 0), 100)}%` }}
            />
          </div>

          <div className="flex justify-between gap-3 mt-3 text-xs text-gray-500">
            <span>تم سداد {formatMoney(financialSummary.paidAmount)}</span>

            <span>
              متبقي {formatMoney(financialSummary.remainingAmount)}
            </span>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* Loan Information */}
        {/* ------------------------------------------------------------------ */}

        <section className="rounded-lg border border-[color:var(--secondary)] bg-[color:var(--background)] p-4 sm:p-5">
          <SectionTitle
            icon={FileText}
            title="بيانات القرض"
            description="المعلومات الأساسية والتفاصيل المالية للقرض"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">

            <InfoItem
              label="رقم القرض"
              value={`#${loan.loanNumber || "—"}`}
              icon={FileText}
            />

            <InfoItem
              label="حالة القرض"
              value={<StatusBadge status={loan.status} />}
              icon={CheckCircle2}
            />

            <InfoItem
              label="مبلغ القرض الأساسي"
              value={formatMoney(loan.amount)}
              icon={Banknote}
            />

            <InfoItem
              label="المصاريف الإدارية"
              value={formatMoney(loan.administrativeExpenses)}
              icon={Receipt}
            />
<InfoItem
    label="نوع الفائدة"
    value={interestTypeLabel}
    icon={Receipt}
/>

      <InfoItem
          label="قيمة الفائدة"
          value={formatMoney(interestAmount)}
          icon={TrendingUp}
      />

      <InfoItem
          label={
              loan.interestType === "percentage"
                  ? "نسبة الفائدة"
                  : "الفائدة الثابتة"
          }
          value={interestDescription}
          icon={CircleDollarSign}
      />


            <InfoItem
              label="صافي المبلغ المستلم"
              value={formatMoney(loan.netAmount)}
              icon={Wallet}
            />

            <InfoItem
              label="إجمالي المبلغ المطلوب"
              value={formatMoney(loan.totalAmount)}
              icon={TrendingUp}
            />

            <InfoItem
              label="مدة القرض"
              value={`${loan.duration || 0} شهر`}
              icon={Clock}
            />

            <InfoItem
              label="القسط الشهري"
              value={formatMoney(loan.monthlyInstallment)}
              icon={CalendarDays}
            />

            <InfoItem
              label="تاريخ بداية القرض"
              value={formatDate(loan.startDate)}
              icon={CalendarDays}
            />

            <InfoItem
              label="تاريخ نهاية القرض"
              value={formatDate(loan.endDate)}
              icon={CalendarDays}
            />

            <InfoItem
              label="تاريخ إنشاء القرض"
              value={formatDate(loan.createdAt)}
              icon={CalendarDays}
            />

            <InfoItem
              label="تم إنشاء القرض بواسطة"
              value={loan.createdBy?.username || "غير محدد"}
              icon={UserRound}
            />
          </div>

          {loan.notes && (
            <div className="mt-4 rounded-lg bg-[color:var(--background)] border border-[color:var(--secondary)] p-4">
              <p className="text-xs text-gray-500 mb-2">ملاحظات القرض</p>

              <p className="text-sm text-[color:var(--primary)] leading-7 whitespace-pre-wrap">
                {loan.notes}
              </p>
            </div>
          )}
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* Customer & Guarantor */}
        {/* ------------------------------------------------------------------ */}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

          {/* Customer */}
          <section className="rounded-lg border border-[color:var(--secondary)] bg-[color:var(--background)] p-4 sm:p-5">
            <SectionTitle
              icon={UserRound}
              title="بيانات العميل"
              description="صاحب القرض"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoItem
                label="اسم العميل"
                value={loan.customer?.Name}
                icon={UserRound}
              />

              <InfoItem
                label="رقم الهاتف"
                value={loan.customer?.Phone}
                icon={Phone}
                dir="ltr"
              />

              <InfoItem
                label="الرقم القومي"
                value={loan.customer?.NationalID}
                icon={CreditCard}
                dir="ltr"
              />

              <InfoItem
                label="القريه"
                value={loan.customer?.Country}
                icon={Building2}
              />
            </div>
          </section>

          {/* Guarantor */}
          <section className="rounded-lg border border-[color:var(--secondary)] bg-[color:var(--background)] p-4 sm:p-5">
            <SectionTitle
              icon={Users}
              title="بيانات الضامن"
              description="بيانات الشخص الضامن للقرض"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoItem
                label="اسم الضامن"
                value={loan.guarantor?.Name}
                icon={UserRound}
              />

              <InfoItem
                label="رقم الهاتف"
                value={loan.guarantor?.Phone}
                icon={Phone}
                dir="ltr"
              />

              <InfoItem
                label="الرقم القومي"
                value={loan.guarantor?.NationalID}
                icon={CreditCard}
                dir="ltr"
              />

              <InfoItem
                label="القريه"
                value={loan.guarantor?.Country}
                icon={Building2}
              />
            </div>
          </section>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Service */}
        {/* ------------------------------------------------------------------ */}

        <section className="rounded-lg border border-[color:var(--secondary)] bg-[color:var(--background)] p-4 sm:p-5">
          <SectionTitle
            icon={Building2}
            title="بيانات الخدمة"
            description="الخدمة التي تم صرف القرض منها"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <InfoItem
              label="اسم الخدمة"
              value={loan.service?.name}
              icon={Building2}
            />

            {/* <InfoItem
              label="رصيد الخدمة الحالي"
              value={formatMoney(loan.service?.currentBalance)}
              icon={Wallet}
            /> */}

            <InfoItem
              label="وصف الخدمة"
              value={loan.service?.description || "لا يوجد وصف"}
              icon={FileText}
            />
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* Installments */}
        {/* ------------------------------------------------------------------ */}

        <section className="rounded-lg border border-[color:var(--secondary)] bg-[color:var(--background)] overflow-hidden">
          <div className="p-4 sm:p-5">
            <SectionTitle
              icon={CalendarDays}
              title="جدول الأقساط"
              description="متابعة حالة كل قسط والمبلغ المتبقي منه"
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="rounded-lg bg-[color:var(--background)] border border-[color:var(--secondary)] p-3">
                <p className="text-xs text-gray-500">عدد الأقساط</p>
                <p className="text-lg font-bold text-[color:var(--primary)] mt-1">
                  {installments.length}
                </p>
              </div>

              <div className="rounded-lg bg-[color:var(--background)] border border-[color:var(--secondary)] p-3">
                <p className="text-xs text-gray-500">الأقساط المسددة</p>
                <p className="text-lg font-bold text-emerald-600 mt-1">
                  {installments.length - installments.filter((item) => item.remainingAmount > 0).length || 0}
                </p>
              </div>

              {/* <div className="rounded-lg bg-[color:var(--background)] border border-[color:var(--secondary)] p-3">
                <p className="text-xs text-gray-500">الأقساط المتأخرة</p>
                <p className="text-lg font-bold text-red-500 mt-1">
                  {financialSummary.overdueInstallments || 0}
                </p>
              </div> */}

              <div className="rounded-lg bg-[color:var(--background)] border border-[color:var(--secondary)] p-3">
                <p className="text-xs text-gray-500">المتبقي</p>
                <p className="text-lg font-bold text-[color:var(--primary)] mt-1">
                  {installments.filter((item) => item.remainingAmount > 0).length}
                </p>
              </div>
            </div>
          </div>

          {installments.length === 0 ? (
            <div className="p-10 text-center text-gray-500 text-sm">
              لا توجد أقساط لعرضها
            </div>
          ) : (
            <>
              {/* Desktop table */}

{/* Desktop table */}
<div className="hidden md:block max-h-96 overflow-auto">
  <table className="w-full min-w-[850px] border-collapse text-sm text-right">
    <thead className="sticky top-0 z-10 bg-slate-100">
      <tr className="border-b border-slate-200 text-xs font-bold text-slate-600">
        <th className="px-5 py-4">رقم القسط</th>
        <th className="px-5 py-4">تاريخ الاستحقاق</th>
        <th className="px-5 py-4">قيمة القسط</th>
        <th className="px-5 py-4">المبلغ المسدد</th>
        <th className="px-5 py-4">المبلغ المتبقي</th>
        <th className="px-5 py-4">حالة السداد</th>
      </tr>
    </thead>

    <tbody className="divide-y divide-slate-100">
      {installments.map((installment, index) => (
        <tr
          key={installment.installmentNumber ?? index}
          className="transition-colors hover:bg-slate-50"
        >
          <td className="px-5 py-4">
            <span className="inline-flex min-w-9 items-center justify-center rounded-md bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700">
              {installment.installmentNumber ?? index + 1}
            </span>
          </td>

          <td className="px-5 py-4 font-medium text-slate-600">
            {formatDate(installment.dueDate)}
          </td>

          <td className="px-5 py-4 font-semibold tabular-nums text-slate-800">
            {formatMoney(installment.amount)}
          </td>

          <td className="px-5 py-4 font-semibold tabular-nums text-emerald-700">
            {formatMoney(installment.paidAmount)}
          </td>

          <td className="px-5 py-4 font-semibold tabular-nums text-slate-700">
            {formatMoney(installment.remainingAmount)}
          </td>

          <td className="px-5 py-4">
            <StatusBadge
              status={installment.status}
              map={installmentStatusMap}
            />
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

{/* Mobile cards */}
<div className="md:hidden space-y-3 bg-slate-50/50 p-3">
  {installments.map((installment, index) => (
    <div
      key={installment.installmentNumber ?? index}
      className="overflow-hidden rounded-lg border border-slate-200 bg-white"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
        <span className="text-sm font-bold text-slate-800">
          القسط رقم {installment.installmentNumber ?? index + 1}
        </span>

        <StatusBadge
          status={installment.status}
          map={installmentStatusMap}
        />
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-4 p-4">
        <div>
          <p className="text-xs text-slate-400">تاريخ الاستحقاق</p>
          <p className="mt-1 text-sm font-semibold text-slate-700">
            {formatDate(installment.dueDate)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-400">قيمة القسط</p>
          <p className="mt-1 text-sm font-semibold text-slate-800">
            {formatMoney(installment.amount)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-400">المبلغ المسدد</p>
          <p className="mt-1 text-sm font-semibold text-emerald-700">
            {formatMoney(installment.paidAmount)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-400">المبلغ المتبقي</p>
          <p className="mt-1 text-sm font-semibold text-slate-700">
            {formatMoney(installment.remainingAmount)}
          </p>
        </div>
      </div>
    </div>
  ))}
</div>


              {/* Mobile cards */}
              <div className="md:hidden p-3 space-y-3">
                {installments.map((installment) => (
                  <div
                    key={installment.installmentNumber}
                    className="rounded-lg border border-[color:var(--secondary)] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-[color:var(--primary)]">
                        القسط #{installment.installmentNumber}
                      </h4>

                      <StatusBadge
                        status={installment.status}
                        map={installmentStatusMap}
                      />
                    </div>

                    <p className="text-xs text-gray-500">
                      تاريخ الاستحقاق: {formatDate(installment.dueDate)}
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      <InfoItem
                        label="قيمة القسط"
                        value={formatMoney(installment.amount)}
                      />

                      <InfoItem
                        label="المسدد"
                        value={formatMoney(installment.paidAmount)}
                      />

                      <InfoItem
                        label="المتبقي"
                        value={formatMoney(installment.remainingAmount)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* Payments History */}
        {/* ------------------------------------------------------------------ */}

        <section className="rounded-lg border border-[color:var(--secondary)] bg-[color:var(--background)] overflow-hidden">
          <div className="p-4 sm:p-5">
            <SectionTitle
              icon={Banknote}
              title="سجل عمليات السداد"
              description="جميع عمليات السداد المسجلة على هذا القرض"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <div className="rounded-lg border border-[color:var(--secondary)] p-4">
                <p className="text-xs text-gray-500">عدد عمليات السداد</p>

                <p className="text-xl font-bold text-[color:var(--primary)] mt-2">
                  {paymentStats.count}
                </p>
              </div>

              <div className="rounded-lg border border-[color:var(--secondary)] p-4">
                <p className="text-xs text-gray-500">إجمالي عمليات السداد</p>

                <p className="text-xl font-bold text-emerald-600 mt-2">
                  {formatMoney(paymentStats.total)}
                </p>
              </div>
            </div>
          </div>

          {payments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <Banknote size={35} className="opacity-30 mb-3" />

              <p className="text-sm">لم يتم تسجيل عمليات سداد حتى الآن</p>
            </div>
          ) : (
            <>
 
{/* Desktop payments table */}
<div className="hidden md:block max-h-96 overflow-auto">
  <table className="w-full min-w-[900px] border-collapse text-sm text-right">
    <thead className="sticky top-0 z-10 bg-slate-100">
      <tr className="border-b border-slate-200 text-xs font-bold text-slate-600">
        <th className="px-5 py-4">رقم العملية</th>
        <th className="px-5 py-4">تاريخ السداد</th>
        <th className="px-5 py-4">المبلغ المسدد</th>
        <th className="px-5 py-4">طريقة السداد</th>
        <th className="px-5 py-4">الموظف المسؤول</th>
        <th className="px-5 py-4">ملاحظات</th>
      </tr>
    </thead>

    <tbody className="divide-y divide-slate-100">
      {payments.map((payment, index) => (
        <tr
          key={payment._id}
          className="transition-colors hover:bg-slate-50"
        >
          <td className="px-5 py-4">
            <span className="inline-flex min-w-9 items-center justify-center rounded-md bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700">
              {index + 1}
            </span>
          </td>

          <td className="px-5 py-4 font-medium text-slate-600">
            {formatDateTime(payment.paymentDate)}
          </td>

          <td className="px-5 py-4 font-bold tabular-nums text-emerald-700">
            {formatMoney(payment.amount)}
          </td>

          <td className="px-5 py-4 text-slate-700">
            {paymentMethodMap[payment.paymentMethod] ||
              payment.paymentMethod ||
              "غير محدد"}
          </td>

          <td className="px-5 py-4 font-medium text-slate-700">
            {payment.receivedBy?.username || "غير محدد"}
          </td>

          <td className="px-5 py-4 text-slate-500 max-w-[220px]">
            <span className="block truncate" title={payment.note || "—"}>
              {payment.note || "—"}
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

{/* Mobile payments */}
<div className="md:hidden space-y-3 bg-slate-50/50 p-3">
  {payments.map((payment, index) => (
    <div
      key={payment._id}
      className="overflow-hidden rounded-lg border border-slate-200 bg-white"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
        <span className="text-sm font-bold text-slate-800">
          عملية السداد #{index + 1}
        </span>

        <span className="text-sm font-bold tabular-nums text-emerald-700">
          {formatMoney(payment.amount)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-4 p-4">
        <div>
          <p className="text-xs text-slate-400">تاريخ السداد</p>
          <p className="mt-1 text-sm font-semibold text-slate-700">
            {formatDateTime(payment.paymentDate)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-400">طريقة السداد</p>
          <p className="mt-1 text-sm font-semibold text-slate-700">
            {paymentMethodMap[payment.paymentMethod] ||
              payment.paymentMethod ||
              "غير محدد"}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-400">الموظف المسؤول</p>
          <p className="mt-1 text-sm font-semibold text-slate-700">
            {payment.receivedBy?.username || "غير محدد"}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-400">الملاحظات</p>
          <p className="mt-1 text-sm font-semibold text-slate-700 break-words">
            {payment.note || "—"}
          </p>
        </div>
      </div>
    </div>
  ))}
</div>


              {/* Mobile payments */}
              <div className="md:hidden p-3 space-y-3">
                {payments.map((payment, index) => (
                  <div
                    key={payment._id}
                    className="rounded-lg border border-[color:var(--secondary)] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        عملية السداد #{index + 1}
                      </span>

                      <span className="font-bold text-emerald-600">
                        {formatMoney(payment.amount)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <InfoItem
                        label="تاريخ السداد"
                        value={formatDateTime(payment.paymentDate)}
                        icon={CalendarDays}
                      />

                      <InfoItem
                        label="طريقة السداد"
                        value={
                          paymentMethodMap[payment.paymentMethod] ||
                          payment.paymentMethod
                        }
                        icon={CreditCard}
                      />

                      <InfoItem
                        label="الموظف"
                        value={payment.receivedBy?.username}
                        icon={UserRound}
                      />

                      <InfoItem
                        label="الملاحظات"
                        value={payment.note || "—"}
                        icon={FileText}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* Footer */}
        {/* ------------------------------------------------------------------ */}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-lg border border-[color:var(--secondary)] bg-[color:var(--background)] p-4">
          <div className="text-xs text-gray-500">
            آخر تحديث: {formatDateTime(loan.updatedAt)}
          </div>

          <button
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[color:var(--primary)] text-white font-semibold text-sm hover:opacity-90 transition"
          >
            <ArrowRight size={17} />
            العودة إلى القروض
          </button>
        </div>

      </div>
    </div>
  );
}
