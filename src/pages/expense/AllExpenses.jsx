
import React, { useEffect, useState, useCallback } from "react";
import {
    Wallet,
    Receipt,
    Plus,
    Search,
    RefreshCw,
    Loader2,
    Calendar,
    FileText,
    Pencil,
    Trash2,
    Eye,
    X,
    ChevronRight,
    ChevronLeft,
    TrendingDown,
    Banknote,
    AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import { showAlertConfirm } from "../../services/alertConfirm";

// ======================================================
// Helpers
// ======================================================

const formatMoney = (value) =>
    new Intl.NumberFormat("en-EG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(value || 0));

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-EG", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const initialForm = {
    amount: "",
    notes: "",
};

// ======================================================
// Component
// ======================================================

export default function AllExpenses() {
    const [expenses, setExpenses] = useState([]);
    const [treasury, setTreasury] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    });
    const [totalExpenses, setTotalExpenses] = useState(0);

    const [search, setSearch] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [detailsOpen, setDetailsOpen] = useState(false);

    const [editingExpense, setEditingExpense] = useState(null);
    const [selectedExpense, setSelectedExpense] = useState(null);

    const [form, setForm] = useState(initialForm);
    const [alert, setAlert] = useState(null);

    // ==================================================
    // Alert
    // ==================================================

    const showMessage = (type, message) => {
        setAlert({ type, message });

        setTimeout(() => {
            setAlert(null);
        }, 3500);
    };

    // ==================================================
    // GET ALL EXPENSES
    // ==================================================

    const fetchExpenses = useCallback(async () => {
        try {
            setLoading(true);

            const response = await api.get("/treasury/expenses", {
                params: {
                    page,
                    limit,
                },
            });

            setExpenses(response.data.data || []);
            setTreasury(response.data.treasury || null);
            setTotalExpenses(response.data.totalExpenses || 0);

            setPagination(
                response.data.pagination || {
                    total: 0,
                    page: 1,
                    limit,
                    totalPages: 0,
                }
            );
        } catch (error) {
            console.error("Fetch expenses error:", error);

            showMessage(
                "error",
                error.response?.data?.message ||
                    "حدث خطأ أثناء تحميل المصروفات"
            );
        } finally {
            setLoading(false);
        }
    }, [page, limit]);

    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses]);

    // ==================================================
    // OPEN CREATE MODAL
    // ==================================================

    const openCreateModal = () => {
        setEditingExpense(null);
        setForm(initialForm);
        setModalOpen(true);
    };

    // ==================================================
    // OPEN UPDATE MODAL
    // ==================================================

    const openEditModal = (expense) => {
        setEditingExpense(expense);

        setForm({
            amount: expense.amount || "",
            notes: expense.description || "",
        });

        setModalOpen(true);
    };

    // ==================================================
    // FORM CHANGE
    // ==================================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // ==================================================
    // CREATE / UPDATE EXPENSE
    // ==================================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        const amount = Number(form.amount);

        if (!Number.isFinite(amount) || amount <= 0) {
            showMessage("error", "من فضلك أدخل مبلغًا صحيحًا");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                amount,
                notes: form.notes.trim(),
            };

            if (editingExpense) {
                await api.patch(
                    `/treasury/expenses/${editingExpense._id}`,
                    payload
                );

                showMessage("success", "تم تعديل المصروف بنجاح");
            } else {
                await api.post("/treasury/expenses", payload);

                showMessage("success", "تم تسجيل المصروف بنجاح");

                // Return to first page to see the latest expense
                setPage(1);
            }

            setModalOpen(false);
            setForm(initialForm);
            setEditingExpense(null);

            // Refresh current page
            if (!editingExpense && page !== 1) {
                return;
            }

            await fetchExpenses();
        } catch (error) {
            console.error("Save expense error:", error);

            showMessage(
                "error",
                error.response?.data?.message ||
                    "حدث خطأ أثناء حفظ المصروف"
            );
        } finally {
            setSaving(false);
        }
    };

    // ==================================================
    // GET EXPENSE BY ID
    // ==================================================

    const handleViewDetails = async (id) => {
        try {
            setSelectedExpense(null);
            setDetailsOpen(true);

            const response = await api.get(
                `/treasury/expenses/${id}`
            );

            setSelectedExpense(response.data.data);
        } catch (error) {
            setDetailsOpen(false);

            showMessage(
                "error",
                error.response?.data?.message ||
                    "حدث خطأ أثناء جلب تفاصيل المصروف"
            );
        }
    };

    // ==================================================
    // DELETE EXPENSE
    // ==================================================

    const handleDelete = async (expense) => {
        const confirmed =await showAlertConfirm({
            title: "هل أنت متأكد؟",
            text: "سيتم حذف المصروف وإرجاع المبلغ للخزنة",
            icon: "warning",
            confirmButtonText: "نعم، احذف المصروف",
            cancelButtonText: "إلغاء",
        })

        if (!confirmed.isConfirmed) return;

        try {
            setDeletingId(expense._id);

            await api.delete(
                `/treasury/expenses/${expense._id}`
            );

            showMessage(
                "success",
                "تم حذف المصروف وإرجاع المبلغ للخزنة"
            );

            // If last item on page, go to previous page
            if (expenses.length === 1 && page > 1) {
                setPage((prev) => prev - 1);
                return;
            }

            await fetchExpenses();
        } catch (error) {
            console.error("Delete expense error:", error);

            showMessage(
                "error",
                error.response?.data?.message ||
                    "حدث خطأ أثناء حذف المصروف"
            );
        } finally {
            setDeletingId(null);
        }
    };

    // ==================================================
    // SEARCH
    // ==================================================

    const filteredExpenses = expenses.filter((expense) => {
        const value = search.trim().toLowerCase();

        if (!value) return true;

        return (
            String(expense.description || "")
                .toLowerCase()
                .includes(value) ||
            String(expense.amount || "").includes(value)
        );
    });

    // ==================================================
    // UI
    // ==================================================

    return (
        <div
            dir="rtl"
            className="church-root min-h-screen space-y-6"
        >
            {/* ================================================== */}
            {/* ALERT */}
            {/* ================================================== */}

            {alert && (
                <div
                    className={`fixed top-5 left-5 z-[100] flex items-center gap-3 rounded-lg border p-4 -xl ${
                        alert.type === "success"
                            ? "border-green-200 bg-green-50 text-green-800"
                            : "border-red-200 bg-red-50 text-red-800"
                    }`}
                >
                    {alert.type === "success" ? (
                        <Receipt size={20} />
                    ) : (
                        <AlertCircle size={20} />
                    )}

                    <span className="font-bold">
                        {alert.message}
                    </span>

                    <button
                        onClick={() => setAlert(null)}
                        className="mr-2"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* ================================================== */}
            {/* HEADER */}
            {/* ================================================== */}

            <div className="overflow-hidden  border border-[color:var(--secondary)] bg-[color:var(--background)] -sm">
                <div className="bg-[color:var(--primary)] p-5 text-white sm:p-7">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                            <div className="rounded-lg bg-white/10 p-3">
                                <Receipt size={30} />
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold sm:text-3xl">
                                    إدارة المصروفات
                                </h1>

                                <p className="mt-2 text-sm text-white/70">
                                    متابعة وإدارة جميع المصروفات
                                    المسجلة على الخزنة الرئيسية
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={openCreateModal}
                            className="flex items-center justify-center gap-2 rounded-lg bg-[color:var(--secondary)] px-5 py-3 font-bold text-white transition hover:opacity-90"
                        >
                            <Plus size={20} />
                            إضافة مصروف جديد
                        </button>
                    </div>
                </div>

            </div>

            {/* ================================================== */}
            {/* STATISTICS */}
            {/* ================================================== */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {/* Treasury Balance */}

                <div className="rounded-lg border border-[color:var(--secondary)]/30 bg-white p-5 -sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">
                                رصيد الخزنة الرئيسية
                            </p>

                            <h2 className="mt-3 text-2xl font-bold text-[color:var(--primary)]">
                                {formatMoney(treasury?.balance)}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-blue-50 p-3 text-[color:var(--primary)]">
                            <Wallet size={25} />
                        </div>
                    </div>
                </div>

                {/* Total Expenses Count */}

                <div className="rounded-lg border border-[color:var(--secondary)]/30 bg-white p-5 -sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">
                                إجمالي عدد المصروفات
                            </p>

                            <h2 className="mt-3 text-2xl font-bold text-[color:var(--primary)]">
                                {pagination.total || 0}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-orange-50 p-3 text-orange-600">
                            <Receipt size={25} />
                        </div>
                    </div>
                </div>
                
                <div className="rounded-lg border border-[color:var(--secondary)]/30 bg-white p-5 -sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">
                                اجمالي المصروفات
                            </p>

                            <h2 className="mt-3 text-2xl font-bold text-red-600">
                                        {formatMoney(totalExpenses)} ج.م
                            </h2>
                        </div>

                        <div className="rounded-lg bg-red-50 p-3 text-red-600">
                            <TrendingDown size={25} />
                        </div>
                    </div>
                </div>

                {/* Current Page Expenses */}

                <div className="rounded-lg border border-[color:var(--secondary)]/30 bg-white p-5 -sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">
                                مصروفات الصفحة الحالية
                            </p>

                            <h2 className="mt-3 text-2xl font-bold text-red-600">
                                {formatMoney(
                                    expenses.reduce(
                                        (sum, item) =>
                                            sum + Number(item.amount || 0),
                                        0
                                    )
                                )}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-red-50 p-3 text-red-600">
                            <TrendingDown size={25} />
                        </div>
                    </div>
                </div>
            </div>

            {/* ================================================== */}
            {/* TABLE CONTAINER */}
            {/* ================================================== */}

            <div className="overflow-hidden rounded-lg border border-[color:var(--secondary)]/30 bg-white -sm">
                {/* Table Header */}

                <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-bold text-[color:var(--primary)]">
                            سجل المصروفات
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            جميع حركات المصروفات المسجلة
                        </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={18}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                placeholder="بحث بالمبلغ أو الملاحظات..."
                                className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pr-10 pl-4 outline-none transition focus:border-[color:var(--secondary)] sm:w-64"
                            />
                        </div>

                        <button
                            onClick={fetchExpenses}
                            disabled={loading}
                            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-gray-600 transition hover:bg-gray-50"
                        >
                            <RefreshCw
                                size={17}
                                className={
                                    loading ? "animate-spin" : ""
                                }
                            />
                            تحديث
                        </button>
                    </div>
                </div>

                {/* ================================================== */}
                {/* LOADING */}
                {/* ================================================== */}

                {loading ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
                        <Loader2
                            size={35}
                            className="animate-spin text-[color:var(--secondary)]"
                        />

                        <p className="text-sm text-gray-500">
                            جاري تحميل المصروفات...
                        </p>
                    </div>
                ) : filteredExpenses.length === 0 ? (
                    /* ================================================== */
                    /* EMPTY STATE */
                    /* ================================================== */

                    <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 p-6 text-center">
                        <div className="rounded-md bg-gray-100 p-5 text-gray-400">
                            <Receipt size={35} />
                        </div>

                        <h3 className="text-lg font-bold text-gray-700">
                            لا توجد مصروفات
                        </h3>

                        <p className="text-sm text-gray-400">
                            {search
                                ? "لا توجد نتائج مطابقة للبحث"
                                : "لم يتم تسجيل أي مصروف حتى الآن"}
                        </p>

                        {!search && (
                            <button
                                onClick={openCreateModal}
                                className="mt-2 flex items-center gap-2 rounded-lg bg-[color:var(--primary)] px-5 py-2.5 text-white"
                            >
                                <Plus size={18} />
                                إضافة أول مصروف
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* ================================================== */}
                        {/* DESKTOP TABLE */}
                        {/* ================================================== */}

                        <div className="hidden overflow-x-auto xl:block">
                            <table className="w-full text-right">
                                <thead className="bg-gray-50 text-sm text-gray-600">
                                    <tr>
                                        <th className="px-5 py-4">#</th>
                                        <th className="px-5 py-4">المبلغ</th>
                                        <th className="px-5 py-4">الملاحظات</th>
                                        <th className="px-5 py-4">الرصيد قبل</th>
                                        <th className="px-5 py-4">الرصيد بعد</th>
                                        <th className="px-5 py-4">التاريخ</th>
                                        <th className="px-5 py-4">بواسطة</th>
                                        <th className="px-5 py-4 text-center">الإجراءات</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {filteredExpenses.map((expense, index) => (
                                        <tr
                                            key={expense._id}
                                            className="transition hover:bg-gray-50/80"
                                        >
                                            <td className="px-5 py-4 text-gray-500">
                                                {(page - 1) * limit + index + 1}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="font-bold text-red-600">
                                                    {formatMoney(expense.amount)}
                                                </span>
                                                <span className="mr-1 text-xs text-gray-400">
                                                    ج.م
                                                </span>
                                            </td>

                                            <td className="max-w-[220px] px-5 py-4">
                                                <p className="truncate text-sm text-gray-700">
                                                    {expense.description || "بدون ملاحظات"}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-600">
                                                {formatMoney(expense.balanceBefore)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-bold text-[color:var(--primary)]">
                                                {formatMoney(expense.balanceAfter)}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                                                {formatDate(expense.createdAt)}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-600">
                                                {expense.createdBy?.username ||
                                                    expense.createdBy?.name ||
                                                    "-"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() =>
                                                            handleViewDetails(expense._id)
                                                        }
                                                        title="التفاصيل"
                                                        className="rounded-lg bg-blue-50 p-2 text-blue-700 transition hover:bg-blue-100"
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            openEditModal(expense)
                                                        }
                                                        title="تعديل"
                                                        className="rounded-lg bg-orange-50 p-2 text-orange-700 transition hover:bg-orange-100"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleDelete(expense)
                                                        }
                                                        disabled={deletingId === expense._id}
                                                        title="حذف"
                                                        className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                                                    >
                                                        {deletingId === expense._id ? (
                                                            <Loader2
                                                                size={17}
                                                                className="animate-spin"
                                                            />
                                                        ) : (
                                                            <Trash2 size={17} />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* ================================================== */}
                        {/* MOBILE CARDS */}
                        {/* ================================================== */}

                        <div className="grid grid-cols-1 gap-4 p-4 xl:hidden">
                            {filteredExpenses.map((expense, index) => (
                                <div
                                    key={expense._id}
                                    className="rounded-lg border border-gray-200 bg-white p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="rounded-lg bg-red-50 p-3 text-red-600">
                                                <TrendingDown size={21} />
                                            </div>

                                            <div>
                                                <p className="text-xs text-gray-400">
                                                    مصروف رقم{" "}
                                                    {(page - 1) * limit + index + 1}
                                                </p>

                                                <h3 className="mt-1 font-bold text-red-600">
                                                    {formatMoney(expense.amount)} ج.م
                                                </h3>
                                            </div>
                                        </div>

                                        <span className="rounded-lg bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                                            مصروف
                                        </span>
                                    </div>

                                    <div className="my-4 space-y-3 border-y border-gray-100 py-3">
                                        <div className="flex items-center justify-between gap-3 text-sm">
                                            <span className="text-gray-500">
                                                الملاحظات
                                            </span>

                                            <span className="max-w-[65%] text-left text-gray-800">
                                                {expense.description || "-"}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500">
                                                الرصيد قبل
                                            </span>

                                            <span className="font-semibold text-gray-700">
                                                {formatMoney(expense.balanceBefore)}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500">
                                                الرصيد بعد
                                            </span>

                                            <span className="font-bold text-[color:var(--primary)]">
                                                {formatMoney(expense.balanceAfter)}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500">
                                                التاريخ
                                            </span>

                                            <span className="text-gray-700">
                                                {formatDate(expense.createdAt)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() =>
                                                handleViewDetails(expense._id)
                                            }
                                            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-50 py-2.5 text-sm font-bold text-blue-700"
                                        >
                                            <Eye size={17} />
                                            التفاصيل
                                        </button>

                                        <button
                                            onClick={() =>
                                                openEditModal(expense)
                                            }
                                            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-orange-50 py-2.5 text-sm font-bold text-orange-700"
                                        >
                                            <Pencil size={17} />
                                            تعديل
                                        </button>

                                        <button
                                            onClick={() =>
                                                handleDelete(expense)
                                            }
                                            disabled={deletingId === expense._id}
                                            className="flex items-center justify-center rounded-lg bg-red-50 px-4 py-2.5 text-red-600"
                                        >
                                            {deletingId === expense._id ? (
                                                <Loader2
                                                    size={17}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <Trash2 size={17} />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* ================================================== */}
                        {/* PAGINATION */}
                        {/* ================================================== */}

                        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 p-5 sm:flex-row">
                            <p className="text-sm text-gray-500">
                                إجمالي النتائج:{" "}
                                <span className="font-bold text-[color:var(--primary)]">
                                    {pagination.total}
                                </span>
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    disabled={page <= 1}
                                    onClick={() =>
                                        setPage((prev) => prev - 1)
                                    }
                                    className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronRight size={20} />
                                </button>

                                <span className="min-w-[100px] text-center text-sm font-bold text-[color:var(--primary)]">
                                    صفحة {page} من{" "}
                                    {pagination.totalPages || 1}
                                </span>

                                <button
                                    disabled={
                                        page >= pagination.totalPages
                                    }
                                    onClick={() =>
                                        setPage((prev) => prev + 1)
                                    }
                                    className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* ================================================== */}
            {/* CREATE / UPDATE MODAL */}
            {/* ================================================== */}

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white -2xl">
                        <div className="flex items-center justify-between bg-[color:var(--primary)] p-5 text-white">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-white/10 p-2">
                                    {editingExpense ? (
                                        <Pencil size={21} />
                                    ) : (
                                        <Plus size={21} />
                                    )}
                                </div>

                                <div>
                                    <h2 className="text-lg font-bold">
                                        {editingExpense
                                            ? "تعديل المصروف"
                                            : "إضافة مصروف جديد"}
                                    </h2>

                                    <p className="mt-1 text-xs text-white/70">
                                        {editingExpense
                                            ? "سيتم تحديث رصيد الخزنة تلقائيًا"
                                            : "سيتم خصم المبلغ من الخزنة الرئيسية"}
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={() => setModalOpen(false)}
                                className="rounded-lg p-2 transition hover:bg-white/10"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5 p-5"
                        >
                            {/* Amount */}

                            <div>
                                <label className="mb-2 block text-sm font-bold text-gray-700">
                                    مبلغ المصروف
                                    <span className="mr-1 text-red-500">*</span>
                                </label>

                                <div className="relative">
                                    <Banknote
                                        size={19}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <input
                                        type="number"
                                        name="amount"
                                        value={form.amount}
                                        onChange={handleChange}
                                        min="0.01"
                                        step="0.01"
                                        required
                                        placeholder="أدخل المبلغ"
                                        className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pr-11 pl-4 outline-none transition focus:border-[color:var(--secondary)] focus:bg-white"
                                    />
                                </div>
                            </div>

                            {/* Notes */}

                            <div>
                                <label className="mb-2 block text-sm font-bold text-gray-700">
                                    الملاحظات
                                </label>

                                <div className="relative">
                                    <FileText
                                        size={19}
                                        className="absolute right-3 top-4 text-gray-400"
                                    />

                                    <textarea
                                        name="notes"
                                        value={form.notes}
                                        onChange={handleChange}
                                        rows={4}
                                        maxLength={1000}
                                        placeholder="اكتب تفاصيل المصروف..."
                                        className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 py-3 pr-11 pl-4 outline-none transition focus:border-[color:var(--secondary)] focus:bg-white"
                                    />
                                </div>

                                <p className="mt-1 text-left text-xs text-gray-400">
                                    {form.notes.length}/1000
                                </p>
                            </div>

                            {/* Treasury Notice */}

                            <div className="flex gap-3 rounded-lg border border-orange-200 bg-orange-50 p-4">
                                <AlertCircle
                                    size={21}
                                    className="shrink-0 text-orange-600"
                                />

                                <p className="text-sm leading-6 text-orange-800">
                                    {editingExpense
                                        ? "عند حفظ التعديل سيتم احتساب الفرق بين المبلغ القديم والجديد وتحديث رصيد الخزنة."
                                        : "سيتم خصم مبلغ المصروف مباشرة من رصيد الخزنة الرئيسية بعد التأكد من كفاية الرصيد."}
                                </p>
                            </div>

                            {/* Buttons */}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    disabled={saving}
                                    className="flex-1 rounded-lg border border-gray-200 py-3 font-bold text-gray-600 transition hover:bg-gray-50"
                                >
                                    إلغاء
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[color:var(--primary)] py-3 font-bold text-white transition hover:opacity-90 disabled:opacity-60"
                                >
                                    {saving ? (
                                        <Loader2
                                            size={19}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Receipt size={19} />
                                    )}

                                    {saving
                                        ? "جاري الحفظ..."
                                        : editingExpense
                                            ? "حفظ التعديلات"
                                            : "تسجيل المصروف"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ================================================== */}
            {/* EXPENSE DETAILS MODAL */}
            {/* ================================================== */}

            {detailsOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg overflow-hidden rounded-lg bg-white -2xl">
                        <div className="flex items-center justify-between bg-[color:var(--primary)] p-5 text-white">
                            <div className="flex items-center gap-3">
                                <Receipt size={23} />

                                <h2 className="text-lg font-bold">
                                    تفاصيل المصروف
                                </h2>
                            </div>

                            <button
                                onClick={() => {
                                    setDetailsOpen(false);
                                    setSelectedExpense(null);
                                }}
                                className="rounded-lg p-2 hover:bg-white/10"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        {!selectedExpense ? (
                            <div className="flex min-h-[220px] items-center justify-center">
                                <Loader2
                                    size={30}
                                    className="animate-spin text-[color:var(--secondary)]"
                                />
                            </div>
                        ) : (
                            <div className="space-y-4 p-5">
                                <div className="rounded-lg bg-red-50 p-5 text-center">
                                    <p className="text-sm text-red-500">
                                        مبلغ المصروف
                                    </p>

                                    <h3 className="mt-2 text-3xl font-bold text-red-600">
                                        {formatMoney(selectedExpense.amount)}
                                    </h3>

                                    <span className="text-sm text-red-500">
                                        جنيه مصري
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-lg bg-gray-50 p-4">
                                        <p className="text-xs text-gray-500">
                                            الرصيد قبل
                                        </p>

                                        <p className="mt-2 font-bold text-gray-800">
                                            {formatMoney(
                                                selectedExpense.balanceBefore
                                            )}
                                        </p>
                                    </div>

                                    <div className="rounded-lg bg-gray-50 p-4">
                                        <p className="text-xs text-gray-500">
                                            الرصيد بعد
                                        </p>

                                        <p className="mt-2 font-bold text-[color:var(--primary)]">
                                            {formatMoney(
                                                selectedExpense.balanceAfter
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-3 rounded-lg border border-gray-100 p-4">
                                    <div>
                                        <p className="text-xs text-gray-400">
                                            الملاحظات
                                        </p>

                                        <p className="mt-1 font-semibold text-gray-800">
                                            {selectedExpense.description ||
                                                "لا توجد ملاحظات"}
                                        </p>
                                    </div>

                                    <div className="border-t border-gray-100 pt-3">
                                        <p className="text-xs text-gray-400">
                                            التاريخ
                                        </p>

                                        <p className="mt-1 font-semibold text-gray-800">
                                            {formatDate(
                                                selectedExpense.createdAt
                                            )}
                                        </p>
                                    </div>

                                    <div className="border-t border-gray-100 pt-3">
                                        <p className="text-xs text-gray-400">
                                            تم التسجيل بواسطة
                                        </p>

                                        <p className="mt-1 font-semibold text-gray-800">
                                            {selectedExpense.createdBy?.username ||
                                                selectedExpense.createdBy?.name ||
                                                "-"}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => {
                                        setDetailsOpen(false);
                                        setSelectedExpense(null);
                                    }}
                                    className="w-full rounded-lg bg-[color:var(--primary)] py-3 font-bold text-white"
                                >
                                    إغلاق
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
