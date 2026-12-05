
import React, { useCallback, useEffect, useState } from "react";
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    Landmark,
    Plus,
    ArrowUpFromLine,
    RefreshCw,
    Loader2,
    X,
    FileText,
    CheckCircle2,
    AlertCircle,
    ArrowDownToLine,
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

const initialForm = {
    amount: "",
    description: "",
};

// =====================================================
// Component
// =====================================================

export default function TreasuryManagement() {
    const [treasury, setTreasury] = useState(null);
    const [summary, setSummary] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [modalType, setModalType] = useState(null);
    const [form, setForm] = useState(initialForm);

    const [alert, setAlert] = useState(null);

    // =====================================================
    // Fetch Treasury
    // =====================================================

    const fetchTreasury = useCallback(async () => {
        try {
            setLoading(true);

            const response = await api.get("/mainTreasury");

            const result = response.data.data;

            setTreasury(result.treasury);
            setSummary(result.summary || {});
            
        } catch (error) {
            setAlert({
                type: "error",
                message:
                    error.response?.data?.message ||
                    "حدث خطأ أثناء تحميل بيانات الخزنة",
            });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTreasury();
    }, [fetchTreasury]);

    // =====================================================
    // Modal
    // =====================================================

    const openModal = (type) => {
        setModalType(type);
        setForm(initialForm);
        setAlert(null);
    };

    const closeModal = () => {
        if (saving) return;

        setModalType(null);
        setForm(initialForm);
    };

    // =====================================================
    // Handle Input
    // =====================================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // =====================================================
    // Submit Deposit / Export
    // =====================================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        const amount = Number(form.amount);

        if (!Number.isFinite(amount) || amount <= 0) {
            setAlert({
                type: "error",
                message: "من فضلك أدخل مبلغًا صحيحًا أكبر من صفر",
            });
            return;
        }

        if (!form.description.trim()) {
            setAlert({
                type: "error",
                message: "من فضلك أدخل وصف العملية",
            });
            return;
        }

        if (
            ["exports", "withdraw"].includes(modalType) &&
            amount > Number(treasury?.balance || 0)
        ) {
            setAlert({
                type: "error",
                message: "المبلغ أكبر من الرصيد المتاح بالخزنة",
            });
            return;
        }

        try {
            setSaving(true);
            setAlert(null);

            const endpoint =
                modalType === "deposit"
                    ? "/mainTreasury/deposit"
                    : "/mainTreasury/exports";

            await api.post(endpoint, {
                amount,
                description: form.description.trim(),
                 type: modalType, // deposit | exports | withdraw
            });

            setModalType(null);
            setForm(initialForm);

            setAlert({
                type: "success",
                message:
                    modalType === "deposit"
                        ? "تم إيداع الأموال في الخزنة بنجاح"
                        : "تم تصدير الأموال للمطرانية بنجاح",
            });

            await fetchTreasury();
        } catch (error) {
            setAlert({
                type: "error",
                message:
                    error.response?.data?.message ||
                    "حدث خطأ أثناء تنفيذ العملية",
            });
        } finally {
            setSaving(false);
        }
    };

    // =====================================================
    // Stats
    // =====================================================


const mainStats = [
    {
        title: "إجمالي الوارد",
        value: summary.totalIncoming,
        icon: TrendingUp,
        details: [
            {
                title: "الإيداعات",
                value: summary.totalDeposits,
                icon: ArrowDownToLine,
            },
            {
                title: "المصاريف الإدارية",
                value: summary.totalAdministrativeExpenses,
                icon: FileText,
            },
        ],
    },
    {
        title: "إجمالي الصادر",
        value: summary.totalOutgoing,
        icon: TrendingDown,
        details: [
            {
                title: "التصدير للمطرانية",
                value: summary.totalExports,
                icon: Landmark,
            },
            {
                title: "السحب من الخزنة",
                value: summary.totalWithdraws,
                icon: ArrowUpFromLine,
            },
            {
                title: "المصروفات الأخرى",
                value: summary.totalExpenses,
                icon: FileText,
            },

        ],
    },
];


    const stats = [
        {
            title: "إجمالي الوارد",
            value: summary.totalIncoming,
            icon: TrendingUp,
            color: "text-emerald-600",
            iconBg: "bg-emerald-50",
            border: "border-emerald-100",
            description: "إجمالي الأموال الداخلة للخزنة",
        },
        {
            title: "إجمالي الصادر",
            value: summary.totalOutgoing,
            icon: TrendingDown,
            color: "text-red-600",
            iconBg: "bg-red-50",
            border: "border-red-100",
            description: "إجمالي الأموال الخارجة من الخزنة",
        },
        {
            title: "إجمالي التصدير للمطرانية",
            value: summary.totalExports,
            icon: Landmark,
            color: "text-amber-700",
            iconBg: "bg-amber-50",
            border: "border-amber-100",
            description: "إجمالي المبالغ التي تم تصديرها",
        },
        {
            title: "إجمالي الإيداعات",
            value: summary.totalDeposits,
            icon: ArrowDownToLine,
            color: "text-blue-600",
            iconBg: "bg-blue-50",
            border: "border-blue-100",
            description: "إجمالي المبالغ المضافة يدويًا",
        },
    ];

    // =====================================================
    // Loading
    // =====================================================

    if (loading && !treasury) {
        return (
            <div
                dir="rtl"
                className="flex min-h-[400px] items-center justify-center"
            >
                <div className="flex flex-col items-center gap-3">
                    <Loader2
                        size={38}
                        className="animate-spin text-[color:var(--primary)]"
                    />
                    <p className="text-sm text-gray-500">
                        جاري تحميل بيانات الخزنة...
                    </p>
                </div>
            </div>
        );
    }

    // =====================================================
    // Render
    // =====================================================

    return (
        <div dir="rtl" className="space-y-6">

            {/* ================================================= */}
            {/* Header */}
            {/* ================================================= */}

            <div className="overflow-hidden  border border-[color:var(--secondary)]/30 bg-white -sm">

                <div className="bg-[color:var(--primary)] p-5 text-white sm:p-7">

                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                        <div className="flex items-center gap-4">

                            <div className="rounded-lg bg-white/15 p-3">
                                <Wallet size={30} />
                            </div>

                            <div>
                                <h1 className="text-xl font-bold sm:text-2xl">
                                    إدارة الخزنة الرئيسية
                                </h1>

                                <p className="mt-1 text-sm text-white/70">
                                    متابعة وإدارة جميع العمليات المالية للخزنة
                                </p>
                            </div>

                        </div>

                        <button
                            onClick={fetchTreasury}
                            disabled={loading}
                            className="flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/20 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />
                            تحديث البيانات
                        </button>

                    </div>

                </div>

                {/* Main Balance */}

<div className="relative overflow-hidden bg-gradient-to-l from-white to-[color:var(--background)] p-5 sm:p-7">

    <div className="absolute -left-10 -top-12 h-44 w-44 rounded-md bg-[color:var(--secondary)]/10 blur-3xl" />

    <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">

        {/* Treasury Balance */}
        <div>
            <div className="flex items-center gap-2 text-gray-500">
                <Wallet size={18} />
                <span className="text-sm font-semibold">
                    الرصيد الحالي للخزنة
                </span>
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-2">
                <h2 className="text-3xl font-extrabold tracking-tight text-[color:var(--primary)] sm:text-4xl">
                    {formatMoney(treasury?.balance)}
                </h2>

                <span className="text-sm font-bold text-gray-400">
                    جنيه مصري
                </span>
            </div>

            <p className="mt-2 text-xs text-gray-400">
                {treasury?.name || "الخزنة الرئيسية"}
            </p>
        </div>

        {/* Treasury Actions */}
        <div className="flex flex-wrap gap-3">

            <button
                onClick={() => openModal("deposit")}
                className="flex items-center justify-center gap-2 rounded-lg bg-[color:var(--primary)] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:opacity-90 hover:shadow-md active:scale-[0.98]"
            >
                <Plus size={18} />
                إيداع أموال
            </button>

            <button
                onClick={() => openModal("exports")}
                className="flex items-center justify-center gap-2 rounded-lg border border-[color:var(--primary)] bg-white px-5 py-3 text-sm font-bold text-[color:var(--primary)] shadow-sm transition-all duration-200 hover:bg-[color:var(--background)] hover:shadow-md active:scale-[0.98]"
            >
                <Landmark size={18} />
                تصدير للمطرانية
            </button>

            <button
                onClick={() => openModal("withdraw")}
                className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-bold text-gray-700 shadow-sm transition-all duration-200 hover:border-gray-400 hover:bg-gray-50 hover:shadow-md active:scale-[0.98]"
            >
                <ArrowUpFromLine size={18} />
                سحب من الخزنة
            </button>

        </div>

    </div>
</div>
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
            {/* Statistics */}
            {/* ================================================= */}


<div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

    {mainStats.map((item, index) => {
        const Icon = item.icon;

        return (
            <div
                key={index}
                className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition-all duration-300 "
            >
                {/* Main Summary */}
                <div className="flex items-start justify-between gap-4 p-5">

                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-500">
                            {item.title}
                        </p>

                        <h3 className="mt-3 break-words text-3xl font-extrabold tracking-tight text-[color:var(--primary)]">
                            {formatMoney(item.value)}
                        </h3>

                        <p className="mt-2 text-xs text-gray-400">
                            {index === 0
                                ? "إجمالي الأموال الداخلة إلى الخزنة"
                                : "إجمالي الأموال الخارجة من الخزنة"}
                        </p>
                    </div>

                    <div className="rounded-lg border border-gray-200 bg-[color:var(--background)] p-3 text-[color:var(--primary)]">
                        <Icon size={25} />
                    </div>

                </div>

                {/* Details */}
                <div className="border-t border-gray-100 bg-gray-50/70 p-4">

                    <p className="mb-3 text-xs font-bold text-gray-500">
                        تفاصيل {index === 0 ? "الوارد" : "الصادر"}
                    </p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                        {item.details.map((detail, detailIndex) => {
                            const DetailIcon = detail.icon;

                            return (
                                <div
                                    key={detailIndex}
                                    className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 bg-white p-3 transition-colors hover:border-[color:var(--secondary)]"
                                >
                                    <div className="flex min-w-0 items-center gap-2">

                                        <div className="shrink-0 rounded-md bg-[color:var(--background)] p-2 text-[color:var(--primary)]">
                                            <DetailIcon size={17} />
                                        </div>

                                        <span className="truncate text-xs font-semibold text-gray-600">
                                            {detail.title}
                                        </span>
                                    </div>

                                    <span className="shrink-0 text-sm font-extrabold text-gray-800">
                                        {formatMoney(detail.value)}
                                    </span>

                                </div>
                            );
                        })}

                    </div>
                </div>

            </div>
        );
    })}

</div>


            {/* ================================================= */}
            {/* Information */}
            {/* ================================================= */}

        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">

            {/* Header */}
            <div className="mb-5 flex items-center gap-3">

                <div className="rounded-lg border border-[color:var(--secondary)]/30 bg-[color:var(--background)] p-3 text-[color:var(--primary)]">
                    <FileText size={22} />
                </div>

                <div>
                    <h3 className="font-bold text-[color:var(--primary)]">
                        معلومات الخزنة
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                        بيانات الخزنة الرئيسية
                    </p>
                </div>

            </div>

            {/* Information */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                {/* Treasury Name */}
                <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-4 transition-colors hover:bg-gray-50">
                    <p className="text-xs font-medium text-gray-500">
                        اسم الخزنة
                    </p>

                    <p className="mt-2 font-bold text-gray-800">
                        {treasury?.name || "الخزنة الرئيسية"}
                    </p>
                </div>

                {/* Transactions Count */}
                <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-4 transition-colors hover:bg-gray-50">
                    <p className="text-xs font-medium text-gray-500">
                        عدد الحركات المالية
                    </p>

                    <p className="mt-2 text-xl font-extrabold text-[color:var(--primary)]">
                        {Number(summary.transactionsCount || 0).toLocaleString("en-EG")}
                    </p>
                </div>

                {/* Treasury Status */}
                <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-4 transition-colors hover:bg-gray-50">
                    <p className="text-xs font-medium text-gray-500">
                        حالة الخزنة
                    </p>

                    <div className="mt-2 flex items-center gap-2">

                        <span
                            className={`h-2.5 w-2.5 rounded-md ${
                                treasury?.isActive
                                    ? "bg-emerald-500"
                                    : "bg-red-500"
                            }`}
                        />

                        <span
                            className={`text-sm font-bold ${
                                treasury?.isActive
                                    ? "text-emerald-700"
                                    : "text-red-600"
                            }`}
                        >
                            {treasury?.isActive ? "نشطة" : "غير نشطة"}
                        </span>

                    </div>
                </div>

            </div>
        </div>

            {/* ================================================= */}
            {/* Deposit / Export Modal */}
            {/* ================================================= */}


        {modalType && (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                onMouseDown={(e) => {
                    if (e.target === e.currentTarget) closeModal();
                }}
            >
                <div className="w-full max-w-lg overflow-hidden rounded-lg border border-gray-200 bg-white shadow-2xl">

                    {/* Modal Header */}
                    <div className="flex items-center justify-between border-b border-gray-100 bg-[color:var(--background)] p-5">

                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-[color:var(--primary)] p-3 text-white">
                                {modalType === "deposit" ? (
                                    <Plus size={22} />
                                ) : modalType === "exports" ? (
                                    <Landmark size={22} />
                                ) : (
                                    <ArrowUpFromLine size={22} />
                                )}
                            </div>

                            <div>
                                <h2 className="text-lg font-extrabold text-[color:var(--primary)]">
                                    {modalType === "deposit"
                                        ? "إيداع أموال بالخزنة"
                                        : modalType === "exports"
                                            ? "تصدير أموال للمطرانية"
                                            : "سحب أموال من الخزنة"}
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    {modalType === "deposit"
                                        ? "إضافة مبلغ جديد إلى رصيد الخزنة"
                                        : modalType === "exports"
                                            ? "تسجيل مبلغ صادر من الخزنة للمطرانية"
                                            : "تسجيل مبلغ مسحوب من الخزنة"}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={closeModal}
                            disabled={saving}
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800 disabled:opacity-50"
                        >
                            <X size={21} />
                        </button>
                    </div>

                    {/* Modal Form */}
                    <form onSubmit={handleSubmit} className="space-y-5 p-5">

                        {/* Current Balance */}
                        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-semibold text-gray-500">
                                    الرصيد الحالي للخزنة
                                </p>

                                <Wallet size={19} className="text-[color:var(--primary)]" />
                            </div>

                            <p className="mt-2 text-2xl font-extrabold tracking-tight text-[color:var(--primary)]">
                                {formatMoney(treasury?.balance)} ج.م
                            </p>
                        </div>

                        {/* Amount */}
                        <div>
                            <label className="mb-2 block text-sm font-bold text-gray-700">
                                المبلغ (جنيه مصري)
                            </label>

                            <input
                                type="number"
                                name="amount"
                                value={form.amount}
                                onChange={handleChange}
                                min="0.01"
                                step="0.01"
                                placeholder="أدخل المبلغ"
                                disabled={saving}
                                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-lg font-bold text-gray-800 outline-none transition placeholder:text-sm placeholder:font-normal focus:border-[color:var(--primary)] focus:ring-2 focus:ring-[color:var(--primary)]/10"
                                required
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="mb-2 block text-sm font-bold text-gray-700">
                                وصف العملية
                            </label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={3}
                                placeholder={
                                    modalType === "deposit"
                                        ? "مثال: إيداع مبلغ نقدي..."
                                        : modalType === "exports"
                                            ? "مثال: تصدير مبلغ للمطرانية..."
                                            : "مثال: سحب مبلغ من الخزنة..."
                                }
                                disabled={saving}
                                className="w-full resize-none rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[color:var(--primary)] focus:ring-2 focus:ring-[color:var(--primary)]/10"
                                required
                            />
                        </div>

                        {/* Modal Error */}
                        {alert?.type === "error" && (
                            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                <AlertCircle size={18} className="shrink-0" />
                                {alert.message}
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row">

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="flex-1 rounded-lg border border-gray-200 px-4 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                            >
                                إلغاء
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[color:var(--primary)] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90 hover:shadow-md active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? (
                                    <>
                                        <Loader2 size={19} className="animate-spin" />
                                        جاري التنفيذ...
                                    </>
                                ) : (
                                    <>
                                        {modalType === "deposit" ? (
                                            <Plus size={19} />
                                        ) : modalType === "exports" ? (
                                            <Landmark size={19} />
                                        ) : (
                                            <ArrowUpFromLine size={19} />
                                        )}

                                        {modalType === "deposit"
                                            ? "تأكيد الإيداع"
                                            : modalType === "exports"
                                                ? "تأكيد التصدير"
                                                : "تأكيد السحب"}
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
