import React, { useEffect, useState } from "react";
import {
  Search,
  Trash2,
  Eye,
  User,
  Phone,
  Wallet,
  CalendarDays,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  X,
  HandCoins,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  Filter,
  Printer,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useSystemSettings } from "../../context/shareInfo";
import { showAlertConfirm } from "../../services/alertConfirm";
import { CopticCross } from "../../services/cross";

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

    --s50: color-mix(in srgb, var(--s) 50%, transparent);
    --s30: color-mix(in srgb, var(--s) 30%, transparent);
    --s10: color-mix(in srgb, var(--s) 10%, transparent);

    --bg70: color-mix(in srgb, var(--bg) 70%, transparent);

    font-family: 'Cairo', sans-serif;
    color: var(--p);
}

.church-root .church-heading {
    font-family: 'Amiri', serif;
}

.church-root input,
.church-root select {
    font-family: 'Cairo', sans-serif;
}

.church-root input:focus,
.church-root select:focus {
    outline: none;
    border-color: var(--s);
    box-shadow: 0 0 0 3px var(--s10);
}
`;

const inputBase =
  "w-full pr-11 pl-4 py-3 rounded-lg border border-[color:var(--p20)] bg-[color:var(--p04)] text-base sm:text-sm";

const statusOptions = [
  { value: "", label: "كل الحالات" },
  { value: "active", label: "نشط" },
  { value: "pending", label: "قيد الانتظار" },
  { value: "completed", label: "مكتمل" },
  { value: "overdue", label: "متأخر" },
  { value: "cancelled", label: "ملغي" },
];

const statusLabels = {
  active: "نشط",
  pending: "قيد الانتظار",
  completed: "مكتمل",
  overdue: "متأخر",
  cancelled: "ملغي",
};

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-EG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-EG", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

export default function LoanManagement() {
  const { settings } = useSystemSettings();
  const navigate = useNavigate();

  // ================================
  // States
  // ================================
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    completed: 0,
    overdue: 0,
  });

  const [deletingId, setDeletingId] = useState(null);

  // ================================
  // Get Loans
  // ================================
  const getLoans = async () => {
    try {
      setLoading(true);

      const endpoint = search.trim()
        ? "/loan/search"
        : "/loan";

      const response = await api.get(endpoint, {
        params: {
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(status ? { status } : {}),
          page,
          limit: 10,
        },
      });

      if (response.data.success) {
        setLoans(response.data.data || []);

        const paginationData = response.data.pagination || {};

        setPagination({
          total: paginationData.total || 0,
          page: paginationData.page || paginationData.currentPage || page,
          limit: paginationData.limit || paginationData.pageLimit || 10,
          totalPages: paginationData.totalPages || 0,
        });
      }
    } catch (error) {
      console.error("Get Loans Error:", error);

      showAlert({
        title: "حدث خطأ أثناء تحميل القروض",
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getLoans();
  }, [page, search, status]);

  // ================================
  // Get Statistics
  // ================================
  const getStats = async () => {
    try {
      const statuses = ["active", "completed", "overdue"];

      const requests = statuses.map((loanStatus) =>
        api.get("/loan", {
          params: {
            page: 1,
            limit: 1,
            status: loanStatus,
          },
        })
      );

      const [activeRes, completedRes, overdueRes] =
        await Promise.all(requests);

      setStats({
        total: activeRes.data.pagination?.total || 0,
        active: activeRes.data.pagination?.total || 0,
        completed: completedRes.data.pagination?.total || 0,
        overdue: overdueRes.data.pagination?.total || 0,
      });
    } catch (error) {
      console.error("Get Loan Stats Error:", error);
    }
  };

  useEffect(() => {
    getStats();
  }, []);

  // ================================
  // Search
  // ================================
  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  // ================================
  // Filter
  // ================================
  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  // ================================
  // Pagination
  // ================================
  const goToPage = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    setPage(newPage);
  };

  // ================================
  // View Loan
  // ================================
  const viewLoan = (loan) => {
    navigate(`/loans/${loan._id}`);
  };

  // ================================
  // Delete Loan
  // ================================
  const handleDeleteLoan = async (loan) => {
    const confirmed = await showAlertConfirm({
      title: `هل أنت متأكد من حذف القرض رقم ${loan.loanNumber}؟`,
      icon: "warning",
      confirmButtonText: "نعم، حذف القرض",
      cancelButtonText: "إلغاء",
    });

    if (!confirmed.isConfirmed) return;

    try {
      setDeletingId(loan._id);

      const response = await api.delete(`/loan/${loan._id}`);

      if (response.data.success) {
        showAlert({
          icon: "success",
          title: response.data.message || "تم حذف القرض بنجاح",
        });

        await getLoans();
        await getStats();
      }
    } catch (error) {
      console.error("Delete Loan Error:", error);

      showAlert({
        icon: "error",
        title:
          error.response?.data?.message ||
          "حدث خطأ أثناء حذف القرض",
      });
    } finally {
      setDeletingId(null);
    }
  };

  // ================================
  // Render
  // ================================
  return (
    <div
      className="w-full min-w-0 church-root min-h-screen "
      dir="rtl"
    >
      <style>{fontStyles}</style>

      {/* ================= HEADER ================= */}
      <div className="bg-[color:var(--p)] text-[color:var(--bg)]  overflow-hidden shadow-lg mb-5 sm:mb-7">
        <div className="p-4 sm:p-6 md:p-8 flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-11 h-11 sm:w-14 sm:h-14 shrink-0 rounded-lg bg-white/10 flex items-center justify-center">
              <CopticCross size={24} className="text-[color:var(--s)]" />
            </div>

            <div className="min-w-0">
              <h1 className="church-heading text-2xl sm:text-3xl font-bold">
                إدارة القروض
              </h1>

              <p className="text-xs sm:text-sm opacity-75 mt-1 truncate">
                {settings?.churchName ||
                  "نظام إدارة القروض والخدمات المالية"}
              </p>
            </div>
          </div>

          <button
            onClick={getLoans}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-[color:var(--bg)] text-[color:var(--p)] px-5 py-3 rounded-lg font-bold hover:opacity-90 transition"
          >
            <RefreshCw size={18} />
            تحديث البيانات
          </button>
        </div>

        
      </div>

      {/* ================= STATISTICS ================= */}
      <div className=" p-3 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-5 sm:mb-7">
        <StatCard
          title="إجمالي القروض"
          value={stats.total}
          icon={<HandCoins size={23} />}
        />

        <StatCard
          title="القروض النشطة"
          value={stats.active}
          icon={<Clock size={23} />}
        />

        <StatCard
          title="القروض المكتملة"
          value={stats.completed}
          icon={<CheckCircle size={23} />}
        />

        <StatCard
          title="القروض المتأخرة"
          value={stats.overdue}
          icon={<AlertCircle size={23} />}
        />
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="p-3 bg-white rounded-lg border border-[color:var(--p15)] shadow-sm overflow-hidden">

        {/* Search Header */}
        <div className="p-3 sm:p-5 md:p-6 border-b border-[color:var(--p10)] flex flex-col gap-4">

          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <h2 className="church-heading text-xl sm:text-2xl font-bold">
                سجل القروض
              </h2>

              <p className="text-xs sm:text-sm text-[color:var(--p60)] mt-1">
                عرض ومتابعة القروض وحالة السداد
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              {/* Search */}
              <div className="relative w-full md:w-80">
                <Search
                  size={19}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[color:var(--p50)]"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="رقم القرض أو اسم العميل أو الهاتف..."
                  className={inputBase}
                />
              </div>

              {/* Status Filter */}
              <div className="relative w-full sm:w-48">
                <Filter
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--p50)] pointer-events-none"
                />

                <select
                  value={status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className={`${inputBase} appearance-none cursor-pointer`}
                >
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {(search || status) && (
            <div className="flex flex-wrap items-center gap-2">
              {search && (
                <button
                  onClick={() => handleSearch("")}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[color:var(--p10)] text-[color:var(--p)] text-xs font-bold"
                >
                  البحث: {search}
                  <X size={14} />
                </button>
              )}

              {status && (
                <button
                  onClick={() => handleStatusChange("")}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] text-xs font-bold"
                >
                  الحالة: {statusLabels[status]}
                  <X size={14} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* ================= LOADING / EMPTY ================= */}
        {loading ? (
          <div className="text-center p-10 sm:p-12">
            <RefreshCw
              className="animate-spin mx-auto mb-3 text-[color:var(--s)]"
              size={28}
            />

            <p className="text-sm text-[color:var(--p60)]">
              جاري تحميل بيانات القروض...
            </p>
          </div>
        ) : loans.length === 0 ? (
          <div className="text-center p-10 sm:p-12">
            <HandCoins
              size={40}
              className="mx-auto mb-3 text-[color:var(--p25)]"
            />

            <p className="font-bold text-[color:var(--p)]">
              لا توجد قروض
            </p>

            <p className="text-sm text-[color:var(--p50)] mt-1">
              لم يتم العثور على قروض مطابقة للبحث
            </p>
          </div>
        ) : (
          <>
            {/* ===== Desktop Table ===== */}
            <div className="hidden xl:block overflow-x-auto">
              <table className="w-full min-w-[1100px] text-right">
                <thead className="bg-[color:var(--p04)] text-[color:var(--p70)] text-sm">
                  <tr>
                    <th className="p-4 font-bold">رقم القرض</th>
                    <th className="p-4 font-bold">العميل</th>
                    <th className="p-4 font-bold">الخدمة</th>
                    <th className="p-4 font-bold">مبلغ القرض</th>
                    <th className="p-4 font-bold">القسط الشهري</th>
                    <th className="p-4 font-bold">المدفوع</th>
                    <th className="p-4 font-bold">المتبقي</th>
                    <th className="p-4 font-bold">تاريخ البداية</th>
                    <th className="p-4 font-bold">الحالة</th>
                    <th className="p-4 font-bold text-center">الإجراءات</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[color:var(--p10)]">
                  {loans.map((loan) => (
                    <tr
                      key={loan._id}
                      className="hover:bg-[color:var(--p04)] transition"
                    >
                      <td className="p-4">
                        <span className="font-extrabold text-[color:var(--s)]">
                          #{loan.loanNumber}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
                            <User size={19} />
                          </div>

                          <div className="min-w-0">
                            <p className="font-bold text-[color:var(--p)]">
                              {loan.customer?.Name || "-"}
                            </p>

                            <p className="text-xs text-[color:var(--p50)] mt-1" dir="ltr">
                              {loan.customer?.Phone || "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 text-sm">
                        {loan.service?.name || "-"}
                      </td>

                      <td className="p-4 font-bold">
                        {formatMoney(loan.totalAmount)}
                      </td>

                      <td className="p-4 text-sm">
                        {formatMoney(loan.monthlyInstallment)}
                      </td>

                      <td className="p-4 text-sm text-green-700 font-bold">
                        {formatMoney(loan.paidAmount)}
                      </td>

                      <td className="p-4 text-sm text-red-700 font-bold">
                        {formatMoney(loan.remainingAmount)}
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
                          deletingId={deletingId}
                          onView={viewLoan}
                          onDelete={handleDeleteLoan}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ===== Tablet / Mobile Cards ===== */}
            <div className="xl:hidden p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {loans.map((loan) => (
                <div
                  key={loan._id}
                  className="rounded-lg border border-[color:var(--p10)] p-4 flex flex-col gap-4 hover:border-[color:var(--p20)] transition"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
                        <HandCoins size={20} />
                      </div>

                      <div className="min-w-0">
                        <p className="font-extrabold text-[color:var(--s)]">
                          قرض رقم #{loan.loanNumber}
                        </p>

                        <p className="font-bold text-[color:var(--p)] mt-1 break-words">
                          {loan.customer?.Name || "غير معروف"}
                        </p>
                      </div>
                    </div>

                    <LoanStatusBadge status={loan.status} />
                  </div>

                  {/* Financial Information */}
                  <div className="grid grid-cols-2 gap-3">
                    <InfoItem label="إجمالي القرض">
                      <span className="font-extrabold">
                        {formatMoney(loan.totalAmount)} ج.م
                      </span>
                    </InfoItem>

                    <InfoItem label="القسط الشهري">
                      <span className="font-bold">
                        {formatMoney(loan.monthlyInstallment)} ج.م
                      </span>
                    </InfoItem>

                    <InfoItem label="المدفوع">
                      <span className="font-bold text-green-700">
                        {formatMoney(loan.paidAmount)} ج.م
                      </span>
                    </InfoItem>

                    <InfoItem label="المتبقي">
                      <span className="font-bold text-red-700">
                        {formatMoney(loan.remainingAmount)} ج.م
                      </span>
                    </InfoItem>
                  </div>

                  {/* Customer + Service */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InfoItem label="رقم الهاتف">
                      <span dir="ltr" className="inline-block font-semibold">
                        {loan.customer?.Phone || "-"}
                      </span>
                    </InfoItem>

                    <InfoItem label="الخدمة">
                      <span className="font-semibold">
                        {loan.service?.name || "-"}
                      </span>
                    </InfoItem>

                    <InfoItem label="تاريخ بداية القرض">
                      <span className="font-semibold">
                        {formatDate(loan.startDate)}
                      </span>
                    </InfoItem>

                    <InfoItem label="تاريخ انتهاء القرض">
                      <span className="font-semibold">
                        {formatDate(loan.endDate)}
                      </span>
                    </InfoItem>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-[color:var(--p10)] flex justify-end gap-2">
                    <LoanActions
                      loan={loan}
                      deletingId={deletingId}
                      onView={viewLoan}
                      onDelete={handleDeleteLoan}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ================= PAGINATION ================= */}
        {!loading && pagination.totalPages > 0 && (
          <div className="p-3 sm:p-5 border-t border-[color:var(--p10)] flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4">
            <p className="text-sm text-[color:var(--p60)]">
              إجمالي النتائج:{" "}
              <span className="font-bold text-[color:var(--p)]">
                {pagination.total}
              </span>
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
                className="p-2.5 rounded-lg border border-[color:var(--p20)] disabled:opacity-40 hover:bg-[color:var(--p04)]"
              >
                <ChevronRight size={19} />
              </button>

              <span className="text-sm font-bold whitespace-nowrap">
                صفحة {page} من {pagination.totalPages}
              </span>

              <button
                onClick={() => goToPage(page + 1)}
                disabled={page >= pagination.totalPages}
                className="p-2.5 rounded-lg border border-[color:var(--p20)] disabled:opacity-40 hover:bg-[color:var(--p04)]"
              >
                <ChevronLeft size={19} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ========================================
// Loan Actions
// ========================================


function LoanActions({ loan, deletingId, onView, onDelete }) {
  const isDeleting = deletingId === loan._id;
  const navigate = useNavigate();

  return (
    <div className="flex justify-center gap-2">
      {/* View Loan */}
      <button
        onClick={() => onView(loan)}
        title="تفاصيل القرض"
        className="p-2.5 rounded-lg bg-[color:var(--p10)] text-[color:var(--p)] hover:bg-[color:var(--p20)] transition"
      >
        <Eye size={18} />
      </button>

      {/* Print Loan Invoice */}
      <button
        onClick={() => navigate(`/loans/invoice/${loan._id}`)}
        title="معاينة وطباعة الفاتورة"
        className="p-2.5 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] hover:bg-[color:var(--s30)] transition"
      >
        <Printer size={18} />
      </button>

      {/* Delete Loan */}
      <button
        onClick={() => onDelete(loan)}
        disabled={isDeleting}
        title="حذف القرض"
        className="p-2.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition disabled:opacity-50"
      >
        {isDeleting ? (
          <RefreshCw size={18} className="animate-spin" />
        ) : (
          <Trash2 size={18} />
        )}
      </button>
    </div>
  );
}


// ========================================
// Info Item
// ========================================

function InfoItem({ label, children }) {
  return (
    <div className="p-3 rounded-lg bg-[color:var(--p04)] min-w-0">
      <p className="text-xs text-[color:var(--p60)] mb-1">{label}</p>
      <div className="text-[color:var(--p)] break-words">{children}</div>
    </div>
  );
}

// ========================================
// Statistics Card
// ========================================

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-lg border border-[color:var(--p15)] p-4 sm:p-5 shadow-sm h-full">
      <div className="flex justify-between items-center gap-3">
        <div className="min-w-0">
          <p className="text-sm text-[color:var(--p60)]">{title}</p>

          <h3 className="text-2xl sm:text-3xl font-extrabold text-[color:var(--p)] mt-2">
            {Number(value || 0).toLocaleString("en-EG")}
          </h3>
        </div>

        <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
          {icon}
        </div>
      </div>

      <div className="h-1 bg-[color:var(--s30)] rounded-md mt-4 sm:mt-5" />
    </div>
  );
}

// ========================================
// Loan Status Badge
// ========================================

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
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {statusLabels[status] || status || "غير معروف"}
    </span>
  );
}