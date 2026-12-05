
import React, { useCallback, useEffect, useState } from "react";
import {
    Wallet,
    Search,
    RefreshCw,
    Loader2,
    Calendar,
    Eye,
    Pencil,
    Trash2,
    X,
    ChevronRight,
    ChevronLeft,
    TrendingUp,
    TrendingDown,
    ArrowDownToLine,
    ArrowUpFromLine,
    Landmark,
    Receipt,
    HandCoins,
    FileText,
    User,
    Clock,
    AlertCircle,
    CheckCircle2,
    Filter,
} from "lucide-react";

import api from "../../services/api";

// =====================================================
// Helpers
// =====================================================

const formatMoney = (value) =>
    new Intl.NumberFormat("en-EG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(value || 0));

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-EG", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const transactionTypes = {
    deposit: {
        label: "إيداع",
        color: "text-emerald-700",
        bg: "bg-emerald-50",
        border: "border-emerald-100",
        icon: ArrowDownToLine,
        direction: "in",
    },

    exports: {
        label: "تصدير للمطرانية",
        color: "text-red-700",
        bg: "bg-red-50",
        border: "border-red-100",
        icon: Landmark,
        direction: "out",
    },

    withdraw: {
        label: "سحب",
        color: "text-red-700",
        bg: "bg-red-50",
        border: "border-red-100",
        icon: TrendingDown,
        direction: "out",
    },

    administrative_expense: {
        label: "مصروف إداري",
        color: "text-emerald-700",
        bg: "bg-emerald-50",
        border: "border-emerald-100",
        icon: Receipt,
        direction: "in",
    },

    expense: {
        label: "مصروف",
        color: "text-red-700",
        bg: "bg-red-50",
        border: "border-red-100",
        icon: Receipt,
        direction: "out",
    },

    loan_disbursement: {
        label: "صرف قرض",
        color: "text-red-700",
        bg: "bg-red-50",
        border: "border-red-100",
        icon: HandCoins,
        direction: "out",
    },
};

const initialForm = {
    amount: "",
    type: "deposit",
    description: "",
};

// =====================================================
// Component
// =====================================================

export default function TreasuryTransactions() {
    const [transactions, setTransactions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [balance,setBalance]=useState(0)
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
    });

    const [filters, setFilters] = useState({
        search: "",
        type: "all",
        startDate: "",
        endDate: "",
    });

    const [searchInput, setSearchInput] = useState("");

    const [details, setDetails] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);

    const [form, setForm] = useState(initialForm);

    const [alert, setAlert] = useState(null);

    // =====================================================
    // Fetch Transactions
    // =====================================================

    const fetchTransactions = useCallback(async (page = 1) => {
        try {
            setLoading(true);

            const params = {
                page,
                limit: pagination.limit,
                ...filters,
            };

            const response = await api.get("/mainTreasury/transactions", {
                params,
            });

            setTransactions(response.data.data || []);
            setBalance(response.data.balance)
            setPagination((prev) => ({
                ...prev,
                ...response.data.pagination,
            }));
        } catch (error) {
            setAlert({
                type: "error",
                message:
                    error.response?.data?.message ||
                    "حدث خطأ أثناء تحميل حركات الخزنة",
            });
        } finally {
            setLoading(false);
        }
    }, [filters, pagination.limit]);

    useEffect(() => {
        fetchTransactions(1);
    }, [fetchTransactions]);

    // =====================================================
    // Search
    // =====================================================

    const handleSearch = (e) => {
        e.preventDefault();

        setFilters((prev) => ({
            ...prev,
            search: searchInput.trim(),
        }));
    };

    // =====================================================
    // Filters
    // =====================================================

    const handleFilterChange = (e) => {
        const { name, value } = e.target;

        setFilters((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const resetFilters = () => {
        setSearchInput("");

        setFilters({
            search: "",
            type: "all",
            startDate: "",
            endDate: "",
        });
    };

    // =====================================================
    // Details
    // =====================================================

    const openDetails = async (id) => {
        try {
            const response = await api.get(
                `/mainTreasury/transactions/${id}`
            );

            setDetails(response.data.data);
        } catch (error) {
            setAlert({
                type: "error",
                message:
                    error.response?.data?.message ||
                    "تعذر تحميل تفاصيل الحركة",
            });
        }
    };

    // =====================================================
    // Edit
    // =====================================================

    const openEditModal = (transaction) => {
        if (!["deposit", "exports" ,"withdraw"].includes(transaction.type)) {
            setAlert({
                type: "error",
                message: "لا يمكن تعديل الحركات التلقائية",
            });
            return;
        }

        setSelectedTransaction(transaction);

        setForm({
            amount: transaction.amount,
            type: transaction.type,
            description: transaction.description || "",
        });

        setAlert(null);
        setShowEditModal(true);
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        const amount = Number(form.amount);

        if (!Number.isFinite(amount) || amount <= 0) {
            setAlert({
                type: "error",
                message: "أدخل مبلغًا صحيحًا أكبر من صفر",
            });
            return;
        }

        if (!form.description.trim()) {
            setAlert({
                type: "error",
                message: "من فضلك أدخل وصف الحركة",
            });
            return;
        }

        try {
            setSaving(true);
            setAlert(null);

            await api.patch(
                `/mainTreasury/transactions/${selectedTransaction._id}`,
                {
                    amount,
                    type: form.type,
                    description: form.description.trim(),
                }
            );

            setShowEditModal(false);
            setSelectedTransaction(null);

            setAlert({
                type: "success",
                message: "تم تعديل الحركة بنجاح",
            });

            await fetchTransactions(pagination.page);
        } catch (error) {
            setAlert({
                type: "error",
                message:
                    error.response?.data?.message ||
                    "حدث خطأ أثناء تعديل الحركة",
            });
        } finally {
            setSaving(false);
        }
    };

    // =====================================================
    // Delete
    // =====================================================

    const handleDelete = async (transaction) => {
        if (!["deposit", "exports","withdraw"].includes(transaction.type)) {
            setAlert({
                type: "error",
                message: "لا يمكن حذف الحركات التلقائية",
            });
            return;
        }

        const confirmed = window.confirm(
            `هل أنت متأكد من حذف حركة ${
                transactionTypes[transaction.type]?.label || "الخزنة"
            } بقيمة ${formatMoney(transaction.amount)} جنيه؟`
        );

        if (!confirmed) return;

        try {
            setDeletingId(transaction._id);

            await api.delete(
                `/mainTreasury/transactions/${transaction._id}`
            );

            setAlert({
                type: "success",
                message: "تم حذف الحركة بنجاح وتحديث رصيد الخزنة",
            });

            const nextPage =
                transactions.length === 1 && pagination.page > 1
                    ? pagination.page - 1
                    : pagination.page;

            await fetchTransactions(nextPage);
        } catch (error) {
            setAlert({
                type: "error",
                message:
                    error.response?.data?.message ||
                    "حدث خطأ أثناء حذف الحركة",
            });
        } finally {
            setDeletingId(null);
        }
    };

    // =====================================================
    // Helpers
    // =====================================================

    const isManualTransaction = (type) =>
        ["deposit", "exports" ,"withdraw"].includes(type);

    const getTransactionType = (type) =>
        transactionTypes[type] || {
            label: type || "غير معروف",
            color: "text-gray-700",
            bg: "bg-gray-100",
            border: "border-gray-200",
            icon: Wallet,
            direction: "out",
        };

    // =====================================================
    // Summary
    // =====================================================

    const pageIncoming = transactions
        .filter((item) => getTransactionType(item.type).direction === "in")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const pageOutgoing = transactions
        .filter((item) => getTransactionType(item.type).direction === "out")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    // =====================================================
    // Render
    // =====================================================

    return (
        <div dir="rtl" className="space-y-6">

            {/* ================================================= */}
            {/* Header */}
            {/* ================================================= */}

            <div className="overflow-hidden  border border-[color:var(--secondary)]/30 bg-white shadow-sm">

                <div className="bg-[color:var(--primary)] p-5 text-white sm:p-7">

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                        <div className="flex items-center gap-4">

                            <div className="rounded-lg bg-white/15 p-3">
                                <Wallet size={30} />
                            </div>

                            <div>
                                <h1 className="text-xl font-bold sm:text-2xl">
                                    حركات الخزنة الرئيسية
                                </h1>

                                <p className="mt-1 text-sm text-white/70">
                                    متابعة جميع الأموال الواردة والصادرة من الخزنة
                                </p>
                            </div>

                        </div>

                        <button
                            onClick={() => fetchTransactions(pagination.page)}
                            disabled={loading}
                            className="flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/20 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />
                            تحديث الحركات
                        </button>

                    </div>

                </div>

                {/* Page Summary */}

                {/* <div className="my-5  mt-5 grid grid-cols-1 divide-y divide-gray-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:divide-x-reverse">

                    <div className="p-5 ">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <FileText size={17} />
                            عدد الحركات المعروضة
                        </div>

                        <p className="mt-2 text-2xl font-extrabold text-[color:var(--primary)]">
                            {transactions.length.toLocaleString("en-EG")}
                        </p>
                    </div>

                    <div className="p-5">
                        <div className="flex items-center gap-2 text-sm text-emerald-600">
                            <TrendingUp size={17} />
                            الوارد في الصفحة
                        </div>

                        <p className="mt-2 text-xl font-extrabold text-emerald-600">
                            +{formatMoney(pageIncoming)}
                            <span className="mr-1 text-xs font-medium">ج.م</span>
                        </p>
                    </div>

                    <div className="p-5">
                        <div className="flex items-center gap-2 text-sm text-red-600">
                            <TrendingDown size={17} />
                            الصادر في الصفحة
                        </div>

                        <p className="mt-2 text-xl font-extrabold text-red-600">
                            -{formatMoney(pageOutgoing)}
                            <span className="mr-1 text-xs font-medium">ج.م</span>
                        </p>
                    </div>

                </div> */}
            </div>

            {/* ================================================= */}
            {/* Alert */}
            {/* ================================================= */}

            {alert && (
                <div
                    className={`flex items-center justify-between gap-3 rounded-lg border p-4 ${
                        alert.type === "success"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-200 bg-red-50 text-red-700"
                    }`}
                >
                    <div className="flex items-center gap-2">
                        {alert.type === "success" ? (
                            <CheckCircle2 size={20} />
                        ) : (
                            <AlertCircle size={20} />
                        )}

                        <p className="text-sm font-semibold">
                            {alert.message}
                        </p>
                    </div>

                    <button
                        onClick={() => setAlert(null)}
                        className="rounded-lg p-1 transition hover:bg-black/5"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* ================================================= */}
            {/* Filters */}
            {/* ================================================= */}
<div className="flex items-center justify-between gap-4 rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-4">

    <div className="flex items-center gap-3">
        <div className="rounded-lg bg-emerald-100 p-2.5 text-emerald-700">
            <Wallet size={21} />
        </div>

        <div>
            <p className="text-xs font-semibold text-gray-500">
                الرصيد الحالي للخزنة
            </p>

            <p className="mt-1 text-xl font-extrabold text-emerald-700">
                {formatMoney(balance)}
                <span className="mr-1 text-xs font-semibold">ج.م</span>
            </p>
        </div>
    </div>

    <div className="text-xs font-semibold text-emerald-700">
        <span className="rounded-md bg-emerald-100 px-2.5 py-1">
            الرصيد المتاح
        </span>
    </div>

</div>
            <div className="rounded-lg border border-[color:var(--secondary)]/30 bg-white p-5 shadow-sm">

                <div className="mb-4 flex items-center gap-2">
                    <Filter size={19} className="text-[color:var(--primary)]" />

                    <h3 className="font-bold text-[color:var(--primary)]">
                        البحث وتصفية الحركات
                    </h3>
                </div>

                <form onSubmit={handleSearch} className="space-y-4">

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">

                        {/* Search */}



                        {/* Type */}

                        <select
                            name="type"
                            value={filters.type}
                            onChange={handleFilterChange}
                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-[color:var(--primary)]"
                        >
                            <option value="all">كل أنواع الحركات</option>
                            <option value="deposit">إيداع</option>
                            <option value="exports">تصدير للمطرانية</option>
                            <option value="withdraw">سحب اموال من الخزنه</option>
                            <option value="administrative_expense">
                                مصروف إداري
                            </option>
                            <option value="expense">مصروف</option>
                            <option value="loan_disbursement">صرف قرض</option>
                        </select>

                        {/* Start Date */}

                        <div className="relative">
                            <Calendar
                                size={17}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="date"
                                name="startDate"
                                value={filters.startDate}
                                onChange={handleFilterChange}
                                className="w-full rounded-lg border border-gray-200 py-3 pl-3 pr-10 text-sm outline-none focus:border-[color:var(--primary)]"
                            />
                        </div>

                        {/* End Date */}

                        <div className="relative">
                            <Calendar
                                size={17}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="date"
                                name="endDate"
                                value={filters.endDate}
                                onChange={handleFilterChange}
                                className="w-full rounded-lg border border-gray-200 py-3 pl-3 pr-10 text-sm outline-none focus:border-[color:var(--primary)]"
                            />
                        </div>

                    </div>

                    <div className="flex flex-wrap gap-2">

                        <button
                            type="submit"
                            className="flex items-center gap-2 rounded-lg bg-[color:var(--primary)] px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
                        >
                            <Search size={17} />
                            بحث
                        </button>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="flex items-center gap-2 rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
                        >
                            <RefreshCw size={16} />
                            إعادة تعيين
                        </button>

                    </div>

                </form>
            </div>

            {/* ================================================= */}
            {/* Transactions Table */}
            {/* ================================================= */}


<div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">

    {/* Header */}
    <div className="flex flex-col justify-between gap-3 border-b border-gray-200 bg-gray-50/70 p-5 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">
            <div className="rounded-lg border border-gray-200 bg-white p-2.5 text-[color:var(--primary)]">
                <FileText size={21} />
            </div>

            <div>
                <h3 className="font-bold text-[color:var(--primary)]">
                    سجل الحركات المالية
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                    إجمالي النتائج: {Number(pagination.total || 0).toLocaleString("en-EG")} حركة
                </p>
            </div>
        </div>

        <span className="w-fit rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600">
            الصفحة {pagination.page} من {pagination.totalPages || 1}
        </span>

    </div>

    {loading ? (
        <div className="flex min-h-[250px] flex-col items-center justify-center gap-3">
            <Loader2
                size={32}
                className="animate-spin text-[color:var(--primary)]"
            />
            <p className="text-sm text-gray-500">
                جاري تحميل الحركات...
            </p>
        </div>
    ) : transactions.length === 0 ? (
        <div className="flex min-h-[250px] flex-col items-center justify-center gap-3 px-4 text-center">

            <div className="rounded-lg border border-gray-200 bg-gray-50 p-5 text-gray-400">
                <Wallet size={32} />
            </div>

            <h3 className="font-bold text-gray-700">
                لا توجد حركات مالية
            </h3>

            <p className="text-sm text-gray-400">
                لم يتم العثور على حركات مطابقة لبيانات البحث
            </p>

        </div>
    ) : (
        <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">

                <table className="w-full min-w-[1000px] text-right">

                    <thead className="border-b border-gray-200 bg-gray-50 text-xs font-bold text-gray-600">
                        <tr>
                            <th className="px-5 py-4">نوع الحركة</th>
                            <th className="px-5 py-4">الوصف</th>
                            <th className="px-5 py-4">المبلغ</th>
                            <th className="px-5 py-4">الرصيد قبل</th>
                            <th className="px-5 py-4">الرصيد بعد</th>
                            <th className="px-5 py-4">بواسطة</th>
                            <th className="px-5 py-4">التاريخ</th>
                            <th className="px-5 py-4 text-center">الإجراءات</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">

                        {transactions.map((transaction) => {
                            const config = getTransactionType(transaction.type);
                            const Icon = config.icon;

                            return (
                                <tr
                                    key={transaction._id}
                                    className="transition-colors hover:bg-gray-50/70"
                                >

                                    {/* Type */}
                                    <td className={`px-5 py-4 `}>
                                        <span className={`inline-flex ${config.bg} items-center gap-2 whitespace-nowrap rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-bold text-gray-700 ${config.color}`}>
                                            <Icon size={15} className={`text-[color:var(--primary)] ${config.color}`} />
                                            {config.label}
                                        </span>
                                    </td>

                                    {/* Description */}
                                    <td className="max-w-[220px] px-5 py-4">
                                        <p className="truncate text-sm font-medium text-gray-700">
                                            {transaction.description || "-"}
                                        </p>
                                    </td>

                                    {/* Amount */}
                                    <td className="whitespace-nowrap px-5 py-4">
                                        <span className={ `${config.color} text-sm font-extrabold text-[color:var(--primary)]`}>
                                            {config.direction === "in" ? "+" : "-"}
                                            {formatMoney(transaction.amount)}
                                        </span>

                                        <span className="mr-1 text-[10px] text-gray-400">
                                            ج.م
                                        </span>
                                    </td>

                                    {/* Balance Before */}
                                    <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-gray-600">
                                        {formatMoney(transaction.balanceBefore)}
                                    </td>

                                    {/* Balance After */}
                                    <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-[color:var(--primary)]">
                                        {formatMoney(transaction.balanceAfter)}
                                    </td>

                                    {/* Created By */}
                                    <td className="px-5 py-4 text-sm text-gray-600">
                                        {transaction.createdBy?.name ||
                                            transaction.createdBy?.username ||
                                            "-"}
                                    </td>

                                    {/* Date */}
                                    <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">
                                        {formatDate(transaction.createdAt)}
                                    </td>

                                    {/* Actions */}
                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-center gap-1">

                                            <button
                                                onClick={() => openDetails(transaction._id)}
                                                title="التفاصيل"
                                                className="rounded-lg border border-transparent p-2 text-gray-500 transition hover:border-gray-200 hover:bg-gray-100 hover:text-[color:var(--primary)]"
                                            >
                                                <Eye size={17} />
                                            </button>

                                            {isManualTransaction(transaction.type) && (
                                                <>
                                                    <button
                                                        onClick={() => openEditModal(transaction)}
                                                        title="تعديل"
                                                        className="rounded-lg border border-transparent p-2 text-gray-500 transition hover:border-gray-200 hover:bg-gray-100 hover:text-[color:var(--primary)]"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(transaction)}
                                                        disabled={deletingId === transaction._id}
                                                        title="حذف"
                                                        className="rounded-lg border border-transparent p-2 text-gray-500 transition hover:border-gray-200 hover:bg-gray-100 hover:text-gray-800 disabled:opacity-50"
                                                    >
                                                        {deletingId === transaction._id ? (
                                                            <Loader2 size={17} className="animate-spin" />
                                                        ) : (
                                                            <Trash2 size={17} />
                                                        )}
                                                    </button>
                                                </>
                                            )}

                                        </div>
                                    </td>

                                </tr>
                            );
                        })}

                    </tbody>
                </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 lg:hidden">

                {transactions.map((transaction) => {
                    const config = getTransactionType(transaction.type);
                    const Icon = config.icon;

                    return (
                        <div
                            key={transaction._id}
                            className="rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:bg-gray-50/50"
                        >

                            <div className="flex items-start justify-between gap-3">

                                <div className="flex min-w-0 items-center gap-3">

                                    <div className="shrink-0 rounded-lg border border-gray-200 bg-gray-50 p-3 text-[color:var(--primary)]">
                                        <Icon size={20} />
                                    </div>

                                    <div className="min-w-0">

                                        <p className="text-sm font-bold text-gray-800">
                                            {config.label}
                                        </p>

                                        <p className="mt-1 truncate text-xs text-gray-500">
                                            {transaction.description || "-"}
                                        </p>

                                    </div>
                                </div>

                                <div className="shrink-0 text-left">
                                    <p className="text-sm font-extrabold text-[color:var(--primary)]">
                                        {config.direction === "in" ? "+" : "-"}
                                        {formatMoney(transaction.amount)}
                                    </p>
                                    <p className="mt-1 text-[10px] text-gray-400">
                                        جنيه مصري
                                    </p>
                                </div>

                            </div>

                            {/* Balance Information */}
                            <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-gray-100 bg-gray-50/70 p-3">

                                <div>
                                    <p className="text-[11px] font-medium text-gray-500">
                                        الرصيد قبل
                                    </p>

                                    <p className="mt-1 text-sm font-bold text-gray-700">
                                        {formatMoney(transaction.balanceBefore)}
                                    </p>
                                </div>

                                <div className="border-r border-gray-200 pr-3">
                                    <p className="text-[11px] font-medium text-gray-500">
                                        الرصيد بعد
                                    </p>

                                    <p className="mt-1 text-sm font-bold text-[color:var(--primary)]">
                                        {formatMoney(transaction.balanceAfter)}
                                    </p>
                                </div>

                            </div>

                            {/* Footer */}
                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">

                                <div>
                                    <p className="text-[11px] text-gray-500">
                                        {formatDate(transaction.createdAt)}
                                    </p>

                                    {transaction.createdBy && (
                                        <p className="mt-1 text-[11px] text-gray-400">
                                            بواسطة: {transaction.createdBy?.name ||
                                                transaction.createdBy?.username ||
                                                "-"}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-1">

                                    <button
                                        onClick={() => openDetails(transaction._id)}
                                        title="التفاصيل"
                                        className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-100 hover:text-[color:var(--primary)]"
                                    >
                                        <Eye size={16} />
                                    </button>

                                    {isManualTransaction(transaction.type) && (
                                        <>
                                            <button
                                                onClick={() => openEditModal(transaction)}
                                                title="تعديل"
                                                className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-100 hover:text-[color:var(--primary)]"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                onClick={() => handleDelete(transaction)}
                                                disabled={deletingId === transaction._id}
                                                title="حذف"
                                                className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50"
                                            >
                                                {deletingId === transaction._id ? (
                                                    <Loader2 size={16} className="animate-spin" />
                                                ) : (
                                                    <Trash2 size={16} />
                                                )}
                                            </button>
                                        </>
                                    )}

                                </div>

                            </div>

                        </div>
                    );
                })}

            </div>
        </>
    )}

    {/* Pagination */}
    {!loading && pagination.totalPages > 0 && (
        <div className="flex flex-col justify-between gap-3 border-t border-gray-200 bg-gray-50/50 p-4 sm:flex-row sm:items-center">

            <p className="text-xs font-medium text-gray-500">
                عرض {transactions.length} من أصل {pagination.total} حركة
            </p>

            <div className="flex items-center justify-center gap-2">

                <button
                    disabled={!pagination.hasPrevPage || loading}
                    onClick={() => fetchTransactions(pagination.page - 1)}
                    className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-600 transition hover:border-[color:var(--secondary)] hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ChevronRight size={16} />
                    السابق
                </button>

                <span className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-[color:var(--primary)]">
                    {pagination.page} / {pagination.totalPages}
                </span>

                <button
                    disabled={!pagination.hasNextPage || loading}
                    onClick={() => fetchTransactions(pagination.page + 1)}
                    className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-600 transition hover:border-[color:var(--secondary)] hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    التالي
                    <ChevronLeft size={16} />
                </button>

            </div>

        </div>
    )}

</div>


            {/* ================================================= */}
            {/* Details Modal */}
            {/* ================================================= */}

            {details && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) setDetails(null);
                    }}
                >

                    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg bg-white shadow-2xl">

                        <div className="flex items-center justify-between bg-[color:var(--primary)] p-5 text-white">

                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-white/15 p-2.5">
                                    <Receipt size={23} />
                                </div>

                                <div>
                                    <h2 className="font-bold">
                                        تفاصيل الحركة المالية
                                    </h2>

                                    <p className="mt-1 text-xs text-white/70">
                                        بيانات الحركة المسجلة بالخزنة
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={() => setDetails(null)}
                                className="rounded-lg p-2 transition hover:bg-white/15"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <div className="space-y-4 p-5">

                            {(() => {
                                const config = getTransactionType(details.type);
                                const Icon = config.icon;

                                return (
                                    <>
                                        <div className={`rounded-lg border ${config.border} ${config.bg} p-4`}>

                                            <div className="flex items-center gap-3">

                                                <div className={`rounded-lg bg-white p-3 ${config.color}`}>
                                                    <Icon size={24} />
                                                </div>

                                                <div>
                                                    <p className={`text-sm font-bold ${config.color}`}>
                                                        {config.label}
                                                    </p>

                                                    <h3 className={`mt-1 text-2xl font-extrabold ${config.color}`}>
                                                        {config.direction === "in" ? "+" : "-"}
                                                        {formatMoney(details.amount)}
                                                        <span className="mr-1 text-xs">ج.م</span>
                                                    </h3>
                                                </div>

                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                                            <div className="rounded-lg bg-gray-50 p-4">
                                                <p className="text-xs text-gray-400">
                                                    الرصيد قبل الحركة
                                                </p>

                                                <p className="mt-2 font-bold text-gray-700">
                                                    {formatMoney(details.balanceBefore)} ج.م
                                                </p>
                                            </div>

                                            <div className="rounded-lg bg-gray-50 p-4">
                                                <p className="text-xs text-gray-400">
                                                    الرصيد بعد الحركة
                                                </p>

                                                <p className="mt-2 font-bold text-[color:var(--primary)]">
                                                    {formatMoney(details.balanceAfter)} ج.م
                                                </p>
                                            </div>

                                        </div>

                                        <div className="space-y-3">

                                            <div className="flex items-start gap-3 rounded-lg border border-gray-100 p-3">
                                                <FileText size={18} className="mt-0.5 text-gray-400" />

                                                <div>
                                                    <p className="text-xs text-gray-400">
                                                        وصف الحركة
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold text-gray-700">
                                                        {details.description || "لا يوجد وصف"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
                                                <User size={18} className="text-gray-400" />

                                                <div>
                                                    <p className="text-xs text-gray-400">
                                                        المستخدم المسؤول
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold text-gray-700">
                                                        {details.createdBy?.name ||
                                                            details.createdBy?.username ||
                                                            "غير محدد"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
                                                <Clock size={18} className="text-gray-400" />

                                                <div>
                                                    <p className="text-xs text-gray-400">
                                                        تاريخ الحركة
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold text-gray-700">
                                                        {formatDate(details.createdAt)}
                                                    </p>
                                                </div>
                                            </div>

                                            {details.relatedLoan && (
                                                <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
                                                    <HandCoins size={18} className="text-gray-400" />

                                                    <div>
                                                        <p className="text-xs text-gray-400">
                                                            القرض المرتبط
                                                        </p>

                                                        <p className="mt-1 text-sm font-semibold text-gray-700">
                                                            {details.relatedLoan.loanNumber ||
                                                                details.relatedLoan._id}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="rounded-lg bg-gray-50 p-3">
                                                <p className="text-[11px] text-gray-400">
                                                    رقم الحركة
                                                </p>

                                                <p className="mt-1 break-all font-mono text-xs text-gray-600">
                                                    {details._id}
                                                </p>
                                            </div>

                                        </div>
                                    </>
                                );
                            })()}

                            <button
                                onClick={() => setDetails(null)}
                                className="w-full rounded-lg bg-[color:var(--primary)] px-4 py-3 text-sm font-bold text-white transition hover:opacity-90"
                            >
                                إغلاق
                            </button>

                        </div>
                    </div>
                </div>
            )}

            {/* ================================================= */}
            {/* Edit Modal */}
            {/* ================================================= */}

            {showEditModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget && !saving) {
                            setShowEditModal(false);
                        }
                    }}
                >

                    <div className="w-full max-w-lg overflow-hidden rounded-lg bg-white shadow-2xl">

                        <div className="flex items-center justify-between bg-[color:var(--primary)] p-5 text-white">

                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-white/15 p-2.5">
                                    <Pencil size={21} />
                                </div>

                                <div>
                                    <h2 className="font-bold">
                                        تعديل حركة الخزنة
                                    </h2>

                                    <p className="mt-1 text-xs text-white/70">
                                        تعديل الإيداع أو التصدير اليدوي
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowEditModal(false)}
                                disabled={saving}
                                className="rounded-lg p-2 transition hover:bg-white/15"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form onSubmit={handleUpdate} className="space-y-5 p-5">

                            <div>
                                <label className="mb-2 block text-sm font-bold text-gray-700">
                                    نوع الحركة
                                </label>

                                <select
                                    name="type"
                                    value={form.type}
                                    onChange={handleFormChange}
                                    disabled={saving}
                                    className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[color:var(--primary)]"
                                >
                                    <option value="deposit">إيداع</option>
                                    <option value="exports">تصدير للمطرانية</option>
                                    <option value="withdraw"> سحب اموال من الخزنه</option>

                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-bold text-gray-700">
                                    المبلغ
                                </label>

                                <input
                                    type="number"
                                    name="amount"
                                    value={form.amount}
                                    onChange={handleFormChange}
                                    min="0.01"
                                    step="0.01"
                                    disabled={saving}
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm font-bold outline-none focus:border-[color:var(--primary)]"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-bold text-gray-700">
                                    وصف الحركة
                                </label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleFormChange}
                                    rows={3}
                                    disabled={saving}
                                    className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[color:var(--primary)]"
                                    required
                                />
                            </div>

                            <div className="flex flex-col-reverse gap-3 sm:flex-row">

                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    disabled={saving}
                                    className="flex-1 rounded-lg border border-gray-200 px-4 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50"
                                >
                                    إلغاء
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[color:var(--primary)] px-4 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            جاري الحفظ...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 size={18} />
                                            حفظ التعديلات
                                        </>
                                    )}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
