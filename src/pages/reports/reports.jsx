
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    BarChart3,
    Search,
    Download,
    RefreshCw,
    CalendarDays,
    FileSpreadsheet,
    Loader2,
    Users,
    HandCoins,
    Wallet,
    Receipt,
    Layers,
    ChevronRight,
    ChevronLeft,
    Filter,
    X,
} from "lucide-react";

import * as XLSX from "xlsx";
import api from "../../services/api";

// =====================================================
// Helpers
// =====================================================

const formatMoney = (value) =>
    new Intl.NumberFormat("en-EG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(value || 0));

const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (isNaN(date.getTime())) return "-";

    return new Intl.DateTimeFormat("en-EG", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(date);
};

const getLocalDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const getDateRangeByPeriod = (period) => {
    const today = new Date();

    if (period === "daily") {
        const date = getLocalDateString(today);

        return {
            startDate: date,
            endDate: date,
        };
    }

    if (period === "monthly") {
        const firstDay = new Date(
            today.getFullYear(),
            today.getMonth(),
            1
        );

        const lastDay = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            0
        );

        return {
            startDate: getLocalDateString(firstDay),
            endDate: getLocalDateString(lastDay),
        };
    }

    if (period === "yearly") {
        return {
            startDate: `${today.getFullYear()}-01-01`,
            endDate: `${today.getFullYear()}-12-31`,
        };
    }

    return {
        startDate: "",
        endDate: "",
    };
};

const getValue = (object, path) => {
    if (!object || !path) return "-";

    return path.split(".").reduce((value, key) => {
        return value?.[key];
    }, object) ?? "-";
};

const getDisplayValue = (value, type) => {
    if (value === null || value === undefined || value === "") {
        return "-";
    }

    if (type === "money") {
        return `${formatMoney(value)} ج.م`;
    }

    if (type === "date") {
        return formatDate(value);
    }

    if (type === "boolean") {
        return value ? "نشط" : "غير نشط";
    }

    if (type === "status") {
        const statuses = {
            pending: "معلق",
            active: "نشط",
            completed: "مكتمل",
            overdue: "متأخر",
            cancelled: "ملغي",
        };

        return statuses[value] || value;
    }

    if (type === "paymentMethod") {
        const methods = {
            cash: "نقدي",
            bank_transfer: "تحويل بنكي",
            other: "أخرى",
        };

        return methods[value] || value;
    }

    if (typeof value === "object") {
        return value.Name || value.name || value.username || "-";
    }

    return value;
};

// =====================================================
// Reports Configuration
// =====================================================

const reportsConfig = [
    {
        key: "dashboard",
        title: "التقرير العام",
        description: "ملخص شامل عن النظام والوضع المالي",
        endpoint: "/reports/dashboard",
        icon: BarChart3,
        columns: [],
    },
    {
        key: "customers",
        title: "تقارير العملاء",
        description: "بيانات العملاء والضامنين والقروض المرتبطة بهم",
        endpoint: "/reports/customers",
        icon: Users,
        columns: [
            { key: "Name", label: "اسم العميل" },
            { key: "NationalID", label: "الرقم القومي" },
            { key: "Phone", label: "رقم الهاتف" },
            { key: "type", label: "النوع" },
            { key: "isActive", label: "الحالة", type: "boolean" },
            { key: "loanStats.loansCount", label: "عدد القروض" },
            { key: "loanStats.totalLoanAmount", label: "إجمالي القروض", type: "money" },
            { key: "loanStats.totalPaid", label: "إجمالي المسدد", type: "money" },
            { key: "loanStats.totalRemaining", label: "المتبقي", type: "money" },
            { key: "createdAt", label: "تاريخ التسجيل", type: "date" },
        ],
    },
    {
        key: "loans",
        title: "تقارير القروض",
        description: "القروض وحالاتها والمبالغ المصروفة والمتبقية",
        endpoint: "/reports/loans",
        icon: HandCoins,
        columns: [
            { key: "loanNumber", label: "رقم القرض" },
            { key: "customer.Name", label: "العميل" },
            { key: "guarantor.Name", label: "الضامن" },
            { key: "service.name", label: "الخدمة" },
            { key: "amount", label: "مبلغ القرض", type: "money" },
            { key: "netAmount", label: "صافي المبلغ", type: "money" },
            { key: "administrativeExpenses", label: "المصاريف الإدارية", type: "money" },
            { key: "totalAmount", label: "إجمالي المستحق", type: "money" },
            { key: "paidAmount", label: "المسدد", type: "money" },
            { key: "remainingAmount", label: "المتبقي", type: "money" },
            { key: "status", label: "الحالة", type: "status" },
            { key: "startDate", label: "تاريخ البداية", type: "date" },
            { key: "createdBy.username", label: "بواسطة" },
        ],
    },
    {
        key: "repayments",
        title: "تقارير السداد والتحصيل",
        description: "عمليات السداد والتحصيل ووسائل الدفع",
        endpoint: "/reports/repayments",
        icon: Receipt,
        columns: [
            { key: "loan.loanNumber", label: "رقم القرض" },
            { key: "loan.customer.Name", label: "اسم العميل" },
            { key: "amount", label: "مبلغ السداد", type: "money" },
            { key: "paymentDate", label: "تاريخ السداد", type: "date" },
            { key: "paymentMethod", label: "وسيلة الدفع", type: "paymentMethod" },
            { key: "receivedBy.username", label: "استلم بواسطة" },
            { key: "note", label: "ملاحظات" },
        ],
    },

    {
        key: "services",
        title: "تقارير الخدمات",
        description: "أرصدة الخدمات والقروض والتحصيلات المرتبطة بها",
        endpoint: "/reports/services",
        icon: Layers,
        columns: [
            { key: "name", label: "اسم الخدمة" },
            { key: "openingBalance", label: "الرصيد الافتتاحي", type: "money" },
            { key: "currentBalance", label: "الرصيد الحالي", type: "money" },
            { key: "report.loansCount", label: "عدد القروض" },
            { key: "report.totalLoanAmount", label: "إجمالي القروض", type: "money" },
            { key: "report.totalPaid", label: "إجمالي التحصيل", type: "money" },
            { key: "report.totalRemaining", label: "المتبقي", type: "money" },
            { key: "isActive", label: "الحالة", type: "boolean" },
        ],
    },

];

// =====================================================
// Component
// =====================================================

const Reports = () => {
    const [selectedReport, setSelectedReport] = useState("dashboard");

    const [period, setPeriod] = useState("monthly");
    const [startDate, setStartDate] = useState(
        getDateRangeByPeriod("monthly").startDate
    );
    const [endDate, setEndDate] = useState(
        getDateRangeByPeriod("monthly").endDate
    );

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [page, setPage] = useState(1);
    const [limit] = useState(20);

    const [reportData, setReportData] = useState([]);
    const [summary, setSummary] = useState({});
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
    });

    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState("");

    const currentReport = useMemo(
        () => reportsConfig.find((item) => item.key === selectedReport),
        [selectedReport]
    );

    // -------------------------------------------------
    // Date Period
    // -------------------------------------------------

    const handlePeriodChange = (value) => {
        setPeriod(value);

        if (value !== "custom") {
            const range = getDateRangeByPeriod(value);

            setStartDate(range.startDate);
            setEndDate(range.endDate);
        }

        setPage(1);
    };

    // -------------------------------------------------
    // Search Debounce
    // -------------------------------------------------

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    // -------------------------------------------------
    // API Params
    // -------------------------------------------------

    const getReportParams = useCallback(
        (currentPage = page, currentLimit = limit) => {
            const params = {
                page: currentPage,
                limit: currentLimit,
            };

            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;
            if (debouncedSearch) params.search = debouncedSearch;

            return params;
        },
        [page, limit, startDate, endDate, debouncedSearch]
    );

    // -------------------------------------------------
    // Fetch Report
    // -------------------------------------------------

    const fetchReport = useCallback(async () => {
        if (!currentReport) return;

        try {
            setLoading(true);
            setError("");

            const response = await api.get(currentReport.endpoint, {
                params: getReportParams(),
            });

            const result = response.data;

            if (selectedReport === "dashboard") {
                setSummary(result.data || {});
                setReportData([]);
            } else {
                setReportData(Array.isArray(result.data) ? result.data : []);
                setSummary(result.summary || {});

                setPagination(
                    result.pagination || {
                        total: 0,
                        page: 1,
                        limit,
                        totalPages: 0,
                    }
                );
            }
        } catch (err) {
            console.error("Reports Fetch Error:", err);

            setError(
                err.response?.data?.message ||
                "حدث خطأ أثناء تحميل التقرير"
            );

            setReportData([]);
            setSummary({});
        } finally {
            setLoading(false);
        }
    }, [
        currentReport,
        selectedReport,
        getReportParams,
        limit,
    ]);

    useEffect(() => {
        fetchReport();
    }, [fetchReport]);

    // -------------------------------------------------
    // Report Selection
    // -------------------------------------------------

    const handleReportChange = (key) => {
        setSelectedReport(key);
        setPage(1);
        setSearch("");
        setDebouncedSearch("");
        setSummary({});
        setReportData([]);
    };

    // -------------------------------------------------
    // Search Local Rows
    // -------------------------------------------------

    const filteredData = useMemo(() => {
        if (!debouncedSearch) return reportData;

        const query = debouncedSearch.toLowerCase();

        return reportData.filter((row) => {
            return currentReport.columns.some((column) => {
                const value = getValue(row, column.key);

                return String(value)
                    .toLowerCase()
                    .includes(query);
            });
        });
    }, [reportData, debouncedSearch, currentReport]);

    // -------------------------------------------------
    // Excel Export
    // -------------------------------------------------

    const exportToExcel = async () => {
        try {
            setExporting(true);

            let rows = [];

            if (selectedReport === "dashboard") {
                const dashboardRows = [
                    {
                        البيان: "إجمالي العملاء",
                        القيمة: summary.customers?.total || 0,
                    },
                    {
                        البيان: "العملاء النشطون",
                        القيمة: summary.customers?.active || 0,
                    },
                    {
                        البيان: "إجمالي الضامنين",
                        القيمة: summary.customers?.guarantors || 0,
                    },
                    {
                        البيان: "عدد القروض",
                        القيمة: summary.loans?.count || 0,
                    },
                    {
                        البيان: "إجمالي مبالغ القروض",
                        القيمة: summary.loans?.totalAmount || 0,
                    },
                    {
                        البيان: "صافي المبالغ المصروفة",
                        القيمة: summary.loans?.totalNetAmount || 0,
                    },
                    {
                        البيان: "إجمالي المستحق",
                        القيمة: summary.loans?.totalContracted || 0,
                    },
                    {
                        البيان: "إجمالي المسدد",
                        القيمة: summary.loans?.totalPaid || 0,
                    },
                    {
                        البيان: "إجمالي المتبقي",
                        القيمة: summary.loans?.totalRemaining || 0,
                    },
                    {
                        البيان: "إجمالي التحصيل",
                        القيمة: summary.payments?.totalCollected || 0,
                    },
                    {
                        البيان: "رصيد الخزينة",
                        القيمة: summary.treasury?.currentBalance || 0,
                    },
                    {
                        البيان: "رصيد الخدمات",
                        القيمة: summary.services?.totalCurrentBalance || 0,
                    },
                ];

                rows = dashboardRows;
            } else {
                const firstResponse = await api.get(currentReport.endpoint, {
                    params: getReportParams(1, 100),
                });

                const firstResult = firstResponse.data;

                rows = [...(firstResult.data || [])];

                const totalPages = firstResult.pagination?.totalPages || 1;

                for (let currentPage = 2; currentPage <= totalPages; currentPage++) {
                    const response = await api.get(currentReport.endpoint, {
                        params: getReportParams(currentPage, 100),
                    });

                    rows.push(...(response.data.data || []));
                }

                rows = rows.map((row) => {
                    const excelRow = {};

                    currentReport.columns.forEach((column) => {
                        const value = getValue(row, column.key);

                        excelRow[column.label] = getDisplayValue(
                            value,
                            column.type
                        );
                    });

                    return excelRow;
                });
            }

            const worksheet = XLSX.utils.json_to_sheet(rows);

            worksheet["!cols"] = Object.keys(rows[0] || {}).map((key) => ({
                wch: Math.max(
                    15,
                    Math.min(
                        35,
                        Math.max(
                            key.length,
                            ...rows.map((row) => String(row[key] ?? "").length)
                        ) + 3
                    )
                ),
            }));

            const workbook = XLSX.utils.book_new();

            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                currentReport.title.substring(0, 31)
            );

            const fileName = `تقرير_${currentReport.key}_${startDate || "all"}_${endDate || "all"}.xlsx`;

            XLSX.writeFile(workbook, fileName);

        } catch (err) {
            console.error("Excel Export Error:", err);

            alert(
                err.response?.data?.message ||
                "حدث خطأ أثناء تصدير ملف Excel"
            );
        } finally {
            setExporting(false);
        }
    };

    // -------------------------------------------------
    // Dashboard Cards
    // -------------------------------------------------

    const dashboardCards = [
        {
            title: "إجمالي العملاء",
            value: summary.customers?.total,
            icon: Users,
            color: "text-blue-600",
            bg: "bg-blue-50",
        },
        {
            title: "إجمالي القروض",
            value: summary.loans?.totalAmount,
            icon: HandCoins,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
            money: true,
        },
        {
            title: "إجمالي التحصيل",
            value: summary.payments?.totalCollected,
            icon: Receipt,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
            money: true,
        },
        {
            title: "المبالغ المتبقية",
            value: summary.loans?.totalRemaining,
            icon: Wallet,
            color: "text-red-600",
            bg: "bg-red-50",
            money: true,
        },
        {
            title: "رصيد الخزينة",
            value: summary.treasury?.currentBalance,
            icon: Wallet,
            color: "text-amber-600",
            bg: "bg-amber-50",
            money: true,
        },
        {
            title: "رصيد الخدمات",
            value: summary.services?.totalCurrentBalance,
            icon: Layers,
            color: "text-violet-600",
            bg: "bg-violet-50",
            money: true,
        },
    ];

    // =====================================================
    // Render
    // =====================================================

 
return (
    <div dir="rtl" className="space-y-5 pb-8">

        {/* Header */}
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">

            <div className="flex flex-col gap-4 border-b border-gray-200 bg-gray-50/70 p-5 lg:flex-row lg:items-center lg:justify-between">

                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[color:var(--primary)] text-white">
                        <BarChart3 size={23} />
                    </div>

                    <div>
                        <h1 className="text-xl font-bold text-gray-800">
                            التقارير والإحصائيات
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            متابعة وتحليل البيانات المالية والإدارية للنظام
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={fetchReport}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        تحديث البيانات
                    </button>

                    <button
                        onClick={exportToExcel}
                        disabled={exporting || loading}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[color:var(--primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {exporting ? (
                            <Loader2 size={17} className="animate-spin" />
                        ) : (
                            <Download size={17} />
                        )}
                        {exporting ? "جاري التصدير..." : "تصدير Excel"}
                    </button>
                </div>

            </div>

            {/* Report Types */}
            <div className="p-5">

                <div className="mb-4 flex items-center gap-2">
                    <Filter size={17} className="text-[color:var(--primary)]" />
                    <h2 className="text-sm font-bold text-gray-800">
                        نوع التقرير
                    </h2>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">

                    {reportsConfig.map((report) => {
                        const Icon = report.icon;
                        const active = selectedReport === report.key;

                        return (
                            <button
                                key={report.key}
                                onClick={() => handleReportChange(report.key)}
                                className={`flex min-h-[100px] flex-col items-start justify-between gap-3 rounded-lg border p-3 text-right transition ${
                                    active
                                        ? "border-[color:var(--primary)] bg-[color:var(--primary)]/5"
                                        : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                                }`}
                            >
                                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                                    active
                                        ? "bg-[color:var(--primary)] text-white"
                                        : "bg-gray-100 text-gray-600"
                                }`}>
                                    <Icon size={19} />
                                </div>

                                <div>
                                    <p className={`text-xs font-bold ${
                                        active
                                            ? "text-[color:var(--primary)]"
                                            : "text-gray-700"
                                    }`}>
                                        {report.title}
                                    </p>
                                </div>
                            </button>
                        );
                    })}

                </div>
            </div>
        </div>

        {/* Filters */}
        <div className="rounded-lg border border-gray-200 bg-white shadow-sm">

            <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50/70 px-5 py-4">
                <div className="flex items-center gap-2">
                    <Filter size={18} className="text-[color:var(--primary)]" />
                    <h2 className="font-bold text-gray-800">
                        فلاتر التقرير
                    </h2>
                </div>

                <button
                    onClick={() => {
                        setPeriod("monthly");

                        const range = getDateRangeByPeriod("monthly");

                        setStartDate(range.startDate);
                        setEndDate(range.endDate);

                        setSearch("");
                        setDebouncedSearch("");
                        setPage(1);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 transition hover:text-red-600"
                >
                    <X size={15} />
                    إعادة ضبط
                </button>
            </div>

            <div className="p-5">

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

                    {/* Period */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            الفترة الزمنية
                        </label>

                        <select
                            value={period}
                            onChange={(e) => handlePeriodChange(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-[color:var(--primary)] focus:ring-2 focus:ring-[color:var(--primary)]/10"
                        >
                            <option value="daily">يومي - اليوم</option>
                            <option value="monthly">شهري - الشهر الحالي</option>
                            <option value="yearly">سنوي - السنة الحالية</option>
                            <option value="custom">فترة مخصصة</option>
                        </select>
                    </div>

                    {/* Start Date */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            من تاريخ
                        </label>

                        <div className="relative">
                            <CalendarDays
                                size={17}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => {
                                    setStartDate(e.target.value);
                                    setPeriod("custom");
                                    setPage(1);
                                }}
                                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-3 pr-10 text-sm text-gray-700 outline-none transition focus:border-[color:var(--primary)] focus:ring-2 focus:ring-[color:var(--primary)]/10"
                            />
                        </div>
                    </div>

                    {/* End Date */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            إلى تاريخ
                        </label>

                        <div className="relative">
                            <CalendarDays
                                size={17}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="date"
                                value={endDate}
                                min={startDate || undefined}
                                onChange={(e) => {
                                    setEndDate(e.target.value);
                                    setPeriod("custom");
                                    setPage(1);
                                }}
                                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-3 pr-10 text-sm text-gray-700 outline-none transition focus:border-[color:var(--primary)] focus:ring-2 focus:ring-[color:var(--primary)]/10"
                            />
                        </div>
                    </div>

                    {/* Search */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            البحث
                        </label>

                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="ابحث في بيانات التقرير..."
                                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[color:var(--primary)] focus:ring-2 focus:ring-[color:var(--primary)]/10"
                            />

                            {search && (
                                <button
                                    onClick={() => setSearch("")}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-red-500"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                    </div>

                </div>

                <div className="mt-4 border-t border-gray-100 pt-4">
                    <p className="text-xs text-gray-500">
                        {currentReport?.description}
                    </p>
                </div>

            </div>
        </div>

        {/* Error */}
        {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <div className="flex items-center gap-2">
                    <X size={17} />
                    {error}
                </div>
            </div>
        )}

        {/* Loading */}
        {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white shadow-sm">
                <Loader2
                    size={32}
                    className="animate-spin text-[color:var(--primary)]"
                />
                <p className="text-sm font-semibold text-gray-500">
                    جاري تحميل التقرير...
                </p>
            </div>
        ) : (
            <>
                {/* Dashboard */}
                {selectedReport === "dashboard" && (
                    <div className="space-y-5">

                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                            {dashboardCards.map((card, index) => {
                                const Icon = card.icon;

                                return (
                                    <div
                                        key={index}
                                        className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                                    >
                                        <div className="flex items-center justify-between gap-3">

                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-gray-500">
                                                    {card.title}
                                                </p>

                                                <h3 className="mt-3 text-2xl font-bold tabular-nums text-gray-800">
                                                    {card.money
                                                        ? formatMoney(card.value)
                                                        : Number(card.value || 0).toLocaleString("en-EG")}
                                                </h3>

                                                {card.money && (
                                                    <span className="mt-1 block text-xs text-gray-400">
                                                        جنيه مصري
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-[color:var(--primary)]">
                                                <Icon size={23} />
                                            </div>

                                        </div>
                                    </div>
                                );
                            })}

                        </div>

                        {/* Loan Status */}
    


                    </div>
                )}

                {/* Data Reports */}
                {selectedReport !== "dashboard" && (
                    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">

                        {/* Table Header */}
                        <div className="flex flex-col gap-3 border-b border-gray-200 bg-gray-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">

                            <div>
                                <h2 className="font-bold text-gray-800">
                                    {currentReport?.title}
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    إجمالي النتائج:{" "}
                                    {Number(pagination.total || 0).toLocaleString("en-EG")}
                                </p>
                            </div>

                            <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600">
                                الصفحة {pagination.page || page} من{" "}
                                {pagination.totalPages || 1}
                            </div>

                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">

                            <table className="w-full min-w-[900px] text-right text-sm">

                                <thead className="border-b border-gray-200 bg-gray-50 text-xs font-bold text-gray-600">
                                    <tr>
                                        <th className="whitespace-nowrap px-4 py-4">
                                            #
                                        </th>

                                        {currentReport.columns.map((column) => (
                                            <th
                                                key={column.key}
                                                className="whitespace-nowrap px-4 py-4"
                                            >
                                                {column.label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">

                                    {filteredData.map((row, index) => {
                                        return (
                                            <tr
                                                key={row._id || index}
                                                className="transition hover:bg-gray-50/70"
                                            >
                                                <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-gray-400">
                                                    {(page - 1) * limit + index + 1}
                                                </td>

                                                {currentReport.columns.map((column) => {
                                                    const value = getValue(row, column.key);

                                                    const displayValue = getDisplayValue(
                                                        value,
                                                        column.type
                                                    );

                                                    const isStatus = column.type === "status";
                                                    const isBoolean = column.type === "boolean";

                                                    return (
                                                        <td
                                                            key={column.key}
                                                            className="whitespace-nowrap px-4 py-3 text-gray-700"
                                                        >
                                                            {isStatus ? (
                                                                <span className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-semibold ${
                                                                    value === "active"
                                                                        ? "border-blue-200 bg-blue-50 text-blue-700"
                                                                        : value === "completed"
                                                                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                                        : value === "overdue"
                                                                        ? "border-red-200 bg-red-50 text-red-700"
                                                                        : value === "pending"
                                                                        ? "border-amber-200 bg-amber-50 text-amber-700"
                                                                        : "border-gray-200 bg-gray-50 text-gray-600"
                                                                }`}>
                                                                    {displayValue}
                                                                </span>
                                                            ) : isBoolean ? (
                                                                <span className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-semibold ${
                                                                    value
                                                                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                                        : "border-gray-200 bg-gray-50 text-gray-600"
                                                                }`}>
                                                                    {displayValue}
                                                                </span>
                                                            ) : column.type === "money" ? (
                                                                <span className="font-semibold tabular-nums text-gray-800">
                                                                    {displayValue}
                                                                </span>
                                                            ) : (
                                                                displayValue
                                                            )}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })}

                                    {filteredData.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={currentReport.columns.length + 1}
                                                className="px-4 py-16 text-center"
                                            >
                                                <div className="flex flex-col items-center gap-2 text-gray-400">
                                                    <Search size={30} />
                                                    <p className="font-semibold text-gray-600">
                                                        لا توجد نتائج مطابقة
                                                    </p>
                                                    <p className="text-xs">
                                                        جرّب تغيير الفلاتر أو كلمات البحث
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}

                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col gap-3 border-t border-gray-200 bg-gray-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">

                            <p className="text-xs text-gray-500">
                                عرض {filteredData.length} نتيجة من{" "}
                                {Number(pagination.total || 0).toLocaleString("en-EG")}
                            </p>

                            <div className="flex items-center justify-between gap-2 sm:justify-end">

                                <button
                                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                    disabled={page <= 1 || loading}
                                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronRight size={16} />
                                    السابق
                                </button>

                                <span className="min-w-20 text-center text-sm font-bold tabular-nums text-gray-700">
                                    {page} / {pagination.totalPages || 1}
                                </span>

                                <button
                                    onClick={() => setPage((prev) =>
                                        Math.min(pagination.totalPages || 1, prev + 1)
                                    )}
                                    disabled={
                                        page >= (pagination.totalPages || 1) ||
                                        loading
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    التالي
                                    <ChevronLeft size={16} />
                                </button>

                            </div>
                        </div>

                    </div>
                )}
            </>
        )}

    </div>
);

};

export default Reports;
