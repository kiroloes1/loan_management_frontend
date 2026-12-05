
import React, { useCallback, useEffect, useState } from "react";

import {
    Activity,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Clock,
    FileText,
    RefreshCw,
    Server,
    Eye,
    XCircle,
    ClipboardList,
    CalendarDays,
    Hash,
    ShieldCheck,
    Terminal,
} from "lucide-react";

import api from "../../../services/api";
import { CopticCross } from "../../../services/cross";

// ========================================
// Parse Log
// ========================================
const parseLog = (item) => {
    if (typeof item === "object" && item !== null) {
        return item;
    }

    try {
        return JSON.parse(item);
    } catch {
        return { message: item };
    }
};

// ========================================
// Format Number
// ========================================
const formatNumber = (value) => {
    return Number(value || 0).toLocaleString("en-US");
};

// ========================================
// Main Component
// ========================================
const LogsTable = ({ type }) => {
    const isError = type === "error";

    // ==============================
    // States
    // ==============================
    const [logs, setLogs] = useState([]);
    const [pagination, setPagination] = useState(null);

    const [page, setPage] = useState(1);
    const [limit] = useState(20);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ==============================
    // Page Information
    // ==============================
    const title = isError ? "سجل الأخطاء" : "سجل العمليات";

    const description = isError
        ? "مراجعة الأخطاء والاستثناءات المسجلة داخل النظام."
        : "متابعة ومراجعة العمليات والأحداث المسجلة داخل النظام.";

    const PageIcon = isError ? AlertCircle : Activity;

    // ==============================
    // Fetch Logs
    // ==============================
    const fetchLogs = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(`/logs/${type}`, {
                params: {
                    page,
                    limit,
                },
            });

            setLogs(response.data.data || []);
            setPagination(response.data.pagination || null);

        } catch (err) {
            setLogs([]);

            setError(
                err.response?.data?.message ||
                "حدث خطأ أثناء تحميل السجلات"
            );

        } finally {
            setLoading(false);
        }
    }, [type, page, limit]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    // ==============================
    // Refresh
    // ==============================
    const handleRefresh = () => {
        fetchLogs();
    };

    // ==============================
    // Status Badge
    // ==============================
    const getLevelStyle = (level) => {
        switch (String(level || "").toLowerCase()) {
            case "error":
                return "bg-red-50 text-red-700 border-red-200";

            case "warn":
            case "warning":
                return "bg-amber-50 text-amber-700 border-amber-200";

            case "info":
                return "bg-blue-50 text-blue-700 border-blue-200";

            default:
                return "bg-gray-50 text-gray-600 border-gray-200";
        }
    };

    // ==============================
    // UI
    // ==============================
    return (
        <div
            dir="rtl"
            className="logs-root min-h-screen p-3 sm:p-5 lg:p-7 space-y-6"
        >
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;500;600;700;800&display=swap');

                .logs-root {
                    --p: var(--primary, #0A2947);
                    --s: var(--secondary, #8B5E3C);
                    --bg: var(--background, #F3E4C9);

                    font-family: 'Cairo', sans-serif;
                    color: var(--p);
                }

                .logs-root .logs-heading {
                    font-family: 'Amiri', serif;
                }

                .logs-root button,
                .logs-root input {
                    font-family: 'Cairo', sans-serif;
                }

                .logs-root button:focus-visible {
                    outline: 2px solid var(--s);
                    outline-offset: 3px;
                }

                .logs-root .logs-scrollbar::-webkit-scrollbar {
                    width: 6px;
                    height: 6px;
                }

                .logs-root .logs-scrollbar::-webkit-scrollbar-thumb {
                    background: var(--p);
                    border-radius: 10px;
                }

                .logs-root .logs-scrollbar::-webkit-scrollbar-track {
                    background: #f1f1f1;
                }
            `}</style>

            {/* ================================== */}
            {/* PAGE HEADER */}
            {/* ================================== */}

            <div className="bg-[color:var(--p)] text-[color:var(--bg)] rounded-2xl overflow-hidden shadow-lg">

                <div className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">

                    <div className="flex items-center gap-4">

            <div className="w-14 h-14 sm:w-14 sm:h-14 shrink-0 rounded-xl bg-white/10 flex items-center justify-center">
                        <CopticCross size={24} className="text-[color:var(--s)]" />
            </div>

                        <div>
                            <h1 className="logs-heading text-2xl sm:text-3xl font-bold">
                                {title}
                            </h1>

                            <p className="text-sm opacity-70 mt-1">
                                {description}
                            </p>
                        </div>

                    </div>

                    <div className="flex items-center gap-3">

                        <div className="hidden sm:flex items-center gap-2 text-sm bg-white/10 px-4 py-2.5 rounded-xl">
                            <ShieldCheck size={17} />
                            <span>
                                {isError ? "ERROR LOGS" : "INFO LOGS"}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={loading}
                            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white text-[color:var(--p)] font-bold text-sm hover:bg-[color:var(--bg)] transition disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />

                            تحديث
                        </button>

                    </div>

                </div>

                <div className="h-1.5 bg-[color:var(--s)]" />

            </div>

            {/* ================================== */}
            {/* SUMMARY CARDS */}
            {/* ================================== */}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                {/* Total Logs */}
                <SummaryCard
                    label="إجمالي السجلات"
                    value={
                        pagination
                            ? formatNumber(pagination.totalLogs)
                            : "--"
                    }
                    icon={<FileText size={21} />}
                />

                {/* Current Page */}
                <SummaryCard
                    label="الصفحة الحالية"
                    value={
                        pagination?.currentPage ?? page
                    }
                    icon={<Activity size={21} />}
                />

                {/* Total Pages */}
                <SummaryCard
                    label="عدد الصفحات"
                    value={
                        pagination
                            ? formatNumber(pagination.totalPages)
                            : "--"
                    }
                    icon={<Server size={21} />}
                />

            </div>

            {/* ================================== */}
            {/* LOGS TABLE */}
            {/* ================================== */}

            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-[color:var(--p15)]">

                {/* Table Header */}
                <div className="p-4 sm:p-5 border-b border-[color:var(--p10)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">

                    <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-xl bg-[color:var(--p10)] text-[color:var(--p)] flex items-center justify-center">
                            <ClipboardList size={20} />
                        </div>

                        <div>
                            <h2 className="logs-heading text-xl font-bold">
                                تفاصيل السجلات
                            </h2>

                            <p className="text-xs text-[color:var(--p60)] mt-1">
                                مراجعة تفاصيل الأحداث المسجلة داخل النظام
                            </p>
                        </div>

                    </div>

                    <span
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-bold ${
                            isError
                                ? "bg-red-50 text-red-700 border-red-200"
                                : "bg-blue-50 text-blue-700 border-blue-200"
                        }`}
                    >
                        <span className={`w-2 h-2 rounded-full ${
                            isError ? "bg-red-500" : "bg-blue-500"
                        }`} />

                        {isError ? "ERROR LOGS" : "INFO LOGS"}
                    </span>

                </div>

                {/* Loading */}
                {loading ? (

                    <div className="py-24 flex flex-col items-center justify-center gap-4 text-[color:var(--p60)]">

                        <div className="w-14 h-14 rounded-2xl bg-[color:var(--p04)] flex items-center justify-center">
                            <RefreshCw
                                size={28}
                                className="animate-spin text-[color:var(--s)]"
                            />
                        </div>

                        <p className="text-sm font-bold">
                            جاري تحميل السجلات...
                        </p>

                    </div>

                ) : error ? (

                    /* Error State */
                    <div className="py-20 flex flex-col items-center justify-center gap-4">

                        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
                            <XCircle size={30} />
                        </div>

                        <div className="text-center">
                            <h3 className="font-bold text-red-700">
                                تعذر تحميل السجلات
                            </h3>

                            <p className="text-sm text-gray-500 mt-2">
                                {error}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleRefresh}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[color:var(--p)] text-white text-sm font-bold hover:opacity-90 transition"
                        >
                            <RefreshCw size={16} />
                            إعادة المحاولة
                        </button>

                    </div>

                ) : logs.length === 0 ? (

                    /* Empty State */
                    <div className="py-24 flex flex-col items-center justify-center gap-4">

                        <div className="w-16 h-16 rounded-2xl bg-[color:var(--p04)] text-[color:var(--p50)] flex items-center justify-center">
                            <FileText size={32} />
                        </div>

                        <div className="text-center">
                            <h3 className="font-bold text-[color:var(--p)]">
                                لا توجد سجلات
                            </h3>

                            <p className="text-sm text-[color:var(--p60)] mt-2">
                                لا توجد بيانات مسجلة في هذا القسم حتى الآن.
                            </p>
                        </div>

                    </div>

                ) : (

                    /* Data Table */
                    <div className="overflow-x-auto logs-scrollbar">

                        <table className="w-full text-sm text-right">

                            <thead className="bg-[color:var(--p04)] text-[color:var(--p)]">

                                <tr>

                                    <th className="px-5 py-4 font-bold whitespace-nowrap">
                                        النوع
                                    </th>

                                    <th className="px-5 py-4 font-bold min-w-56">
                                        الرسالة
                                    </th>

                                    <th className="px-5 py-4 font-bold whitespace-nowrap">
                                        HTTP Method
                                    </th>

                                    <th className="px-5 py-4 font-bold min-w-48">
                                        Endpoint
                                    </th>

                                    <th className="px-5 py-4 font-bold whitespace-nowrap">
                                        التاريخ
                                    </th>

                                    <th className="px-5 py-4 font-bold text-center whitespace-nowrap">
                                        التفاصيل
                                    </th>

                                </tr>

                            </thead>

                            <tbody className="divide-y divide-[color:var(--p10)]">

                                {logs.map((item, index) => {

                                    const log = parseLog(item);

                                    const level =
                                        log.level || (isError ? "error" : "info");

                                    return (

                                        <tr
                                            key={log.timestamp ? `${log.timestamp}-${index}` : index}
                                            className="hover:bg-[color:var(--p04)]/60 transition-colors"
                                        >

                                            {/* Level */}
                                            <td className="px-5 py-4">

                                                <span
                                                    className={`inline-flex items-center px-3 py-1.5 rounded-lg border text-xs font-bold ${getLevelStyle(level)}`}
                                                >
                                                    {String(level).toUpperCase()}
                                                </span>

                                            </td>

                                            {/* Message */}
                                            <td className="px-5 py-4">

                                                <div className="flex items-start gap-2">

                                                    <div className="mt-0.5 text-[color:var(--s)]">
                                                        <FileText size={16} />
                                                    </div>

                                                    <span className="font-semibold text-[color:var(--p)] leading-6 break-words">
                                                        {log.message || "—"}
                                                    </span>

                                                </div>

                                            </td>

                                            {/* Method */}
                                            <td className="px-5 py-4">

                                                <span
                                                    dir="ltr"
                                                    className="inline-flex px-2.5 py-1 rounded-md bg-[color:var(--p04)] text-[color:var(--p)] border border-[color:var(--p10)] font-mono text-xs font-bold"
                                                >
                                                    {log.method || "—"}
                                                </span>

                                            </td>

                                            {/* Endpoint */}
                                            <td
                                                dir="ltr"
                                                className="px-5 py-4 text-left"
                                            >

                                                <span className="font-mono text-xs text-gray-600 break-all">
                                                    {log.url || "—"}
                                                </span>

                                            </td>

                                            {/* Timestamp */}
                                            <td className="px-5 py-4 whitespace-nowrap">

                                                <div className="flex items-center gap-2 text-gray-600 text-xs">

                                                    <Clock
                                                        size={15}
                                                        className="text-[color:var(--s)]"
                                                    />

                                                    {log.timestamp || "—"}

                                                </div>

                                            </td>

                                            {/* Details */}
                                            <td className="px-5 py-4 text-center">

                                                {log.stack ? (

                                                    <details className="relative inline-block text-right">

                                                        <summary className="list-none cursor-pointer inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[color:var(--p20)] text-[color:var(--p)] bg-white hover:bg-[color:var(--p04)] transition text-xs font-bold">

                                                            <Eye size={15} />

                                                            عرض التفاصيل

                                                        </summary>

                                                        <div className="absolute left-0 top-full z-30 mt-2 w-[min(85vw,520px)] rounded-xl border border-[color:var(--p20)] bg-white shadow-xl overflow-hidden">

                                                            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[color:var(--p)] text-white">

                                                                <div className="flex items-center gap-2">
                                                                    <Terminal size={17} />

                                                                    <span className="text-sm font-bold">
                                                                        تفاصيل الخطأ
                                                                    </span>
                                                                </div>

                                                                <span className="text-xs opacity-70">
                                                                    Stack Trace
                                                                </span>

                                                            </div>

                                                            <pre
                                                                dir="ltr"
                                                                className="logs-scrollbar max-h-72 overflow-auto whitespace-pre-wrap break-words p-4 bg-slate-950 text-slate-100 text-xs leading-6 text-left"
                                                            >
                                                                {log.stack}
                                                            </pre>

                                                        </div>

                                                    </details>

                                                ) : (

                                                    <span className="text-gray-300">
                                                        —
                                                    </span>

                                                )}

                                            </td>

                                        </tr>

                                    );

                                })}

                            </tbody>

                        </table>

                    </div>

                )}

                {/* ================================== */}
                {/* PAGINATION */}
                {/* ================================== */}

                {!loading && !error && logs.length > 0 && (

                    <div className="p-4 sm:p-5 border-t border-[color:var(--p10)] flex flex-col sm:flex-row items-center justify-between gap-4 bg-white">

                        <div className="flex items-center gap-2 text-sm text-[color:var(--p60)]">

                            <CalendarDays size={16} className="text-[color:var(--s)]" />

                            <span>
                                الصفحة
                            </span>

                            <strong className="text-[color:var(--p)]">
                                {pagination?.currentPage ?? page}
                            </strong>

                            <span>
                                من
                            </span>

                            <strong className="text-[color:var(--p)]">
                                {pagination?.totalPages ?? 1}
                            </strong>

                            <span className="hidden sm:inline mx-1">|</span>

                            <span className="hidden sm:inline">
                                إجمالي السجلات:
                            </span>

                            <strong className="text-[color:var(--p)]">
                                {formatNumber(
                                    pagination?.totalLogs ?? logs.length
                                )}
                            </strong>

                        </div>

                        <div className="flex items-center gap-2">

                            <button
                                type="button"
                                disabled={!pagination?.hasPrevPage || loading}
                                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[color:var(--p20)] text-[color:var(--p)] text-sm font-bold hover:bg-[color:var(--p04)] disabled:opacity-40 disabled:cursor-not-allowed transition"
                            >

                                <ChevronRight size={17} />

                                السابق

                            </button>

                            <div className="min-w-10 h-10 px-3 flex items-center justify-center rounded-xl bg-[color:var(--p)] text-white font-bold text-sm">
                                {page}
                            </div>

                            <button
                                type="button"
                                disabled={!pagination?.hasNextPage || loading}
                                onClick={() => setPage((prev) => prev + 1)}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[color:var(--p20)] text-[color:var(--p)] text-sm font-bold hover:bg-[color:var(--p04)] disabled:opacity-40 disabled:cursor-not-allowed transition"
                            >

                                التالي

                                <ChevronLeft size={17} />

                            </button>

                        </div>

                    </div>

                )}

            </div>

            {/* ================================== */}
            {/* FOOTER NOTE */}
            {/* ================================== */}

            <div className="rounded-xl bg-white border border-[color:var(--p10)] p-4 flex items-start gap-3">

                <div className="shrink-0 text-[color:var(--s)] mt-0.5">
                    <ShieldCheck size={19} />
                </div>

                <p className="text-xs leading-6 text-[color:var(--p60)]">
                    يتم عرض سجلات النظام وفقاً للصلاحيات الممنوحة للمستخدم.
                    سجلات العمليات توضح الأحداث المسجلة، بينما سجلات الأخطاء
                    تساعد في مراجعة المشكلات والاستثناءات الفنية.
                </p>

            </div>

        </div>
    );
};

// ========================================
// SUMMARY CARD
// ========================================
function SummaryCard({ label, value, icon }) {
    return (
        <div className="bg-white rounded-2xl border border-[color:var(--p15)] shadow-sm p-5">

            <div className="flex items-center justify-between">

                <p className="text-sm font-semibold text-[color:var(--p60)]">
                    {label}
                </p>

                <div className="w-10 h-10 rounded-xl bg-[color:var(--p10)] text-[color:var(--s)] flex items-center justify-center">
                    {icon}
                </div>

            </div>

            <h2 className="text-2xl font-extrabold text-[color:var(--p)] mt-4">
                {value}
            </h2>

        </div>
    );
}

export default LogsTable;
