
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
    Search,
    RefreshCw,
    FileSpreadsheet,
    Wallet,
    Receipt,
    ChevronRight,
    ChevronLeft,
    AlertCircle,
    Printer,
    CalendarDays,
    Users,
} from "lucide-react";

import * as XLSX from "xlsx";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useSystemSettings } from "../../context/shareInfo";

// ================= OFFICIAL REPORT =================

function OfficialReport({
    settings,
    title,
    issuedAt,
    details,
    columns,
    rows,
    totalLabel,
    totalValue,
}) {
    const officeName =
        settings?.invoiceFactoryName ||
        settings?.factoryName ||
        "اسم المكتب";

    const invoiceFont = settings?.invoiceFont || "Arial";
    const logoUrl = settings?.iconInvoices?.url;

    return createPortal(
        <div
            dir="rtl"
            className="official-report"
            style={{ fontFamily: `${invoiceFont}, Arial, sans-serif` }}
        >
            <header className="or-header">
                <div className="or-office">
                    <h1>{officeName}</h1>
                    <p>نظام إدارة القروض والخدمات المالية</p>
                </div>

                <div className="or-logo-box">
                    {logoUrl && (
                        <img src={logoUrl} alt="" className="or-logo" />
                    )}
                </div>

                <div className="or-issue">
                    <strong>تاريخ الإصدار:</strong> {issuedAt}
                </div>
            </header>

            <div className="or-separator" />

            <h2 className="or-title">{title}</h2>

            <div className="or-details">
                {details.map((item) => (
                    <div key={item.label}>
                        <span>{item.label}: </span>
                        <strong>{item.value}</strong>
                    </div>
                ))}
            </div>

            <table className="or-table">
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column.label}>{column.label}</th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {rows.map((row, index) => (
                        <tr key={index}>
                            {columns.map((column) => (
                                <td key={column.label}>
                                    {column.render(row, index)}
                                </td>
                            ))}
                        </tr>
                    ))}

                    <tr className="or-total">
                        <td colSpan={columns.length - 2}>
                            {totalLabel}
                        </td>
                        <td colSpan={2}>{totalValue}</td>
                    </tr>
                </tbody>
            </table>

            <div className="or-closing">
                <div className="or-signatures">
                    <div>
                        <strong>معد التقرير</strong>
                        <div className="or-line" />
                    </div>

                    <div className="or-stamp">
                        <span>ختم المكتب</span>
                        <strong>{officeName}</strong>
                    </div>

                    <div>
                        <strong>مدير المكتب</strong>
                        <div className="or-line" />
                    </div>
                </div>

                <div className="or-separator" />
                <div className="or-footer">
                    تم إنشاء هذا التقرير إلكترونياً
                </div>
            </div>

            <style>{`
                .official-report {
                    display: none;
                }

                @page {
                    size: A4 landscape;
                    margin: 10mm 10mm 14mm;

                    @bottom-center {
                        content: "صفحة " counter(page) " من " counter(pages);
                        font-size: 9px;
                    }
                }

                @media print {
                    html, body {
                        background: #fff !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        height: auto !important;
                        overflow: visible !important;
                    }

                    body > *:not(.official-report) {
                        display: none !important;
                    }

                    .official-report {
                        display: block;
                        color: #111;
                        font-size: 11px;
                        line-height: 1.6;
                    }

                    .or-header {
                        display: grid;
                        grid-template-columns: 1fr 1fr 1fr;
                        align-items: center;
                    }

                    .or-office h1 {
                        font-size: 20px;
                        font-weight: 900;
                        margin: 0;
                    }

                    .or-office p {
                        margin: 0;
                        font-size: 11px;
                    }

                    .or-logo-box {
                        text-align: center;
                    }

                    .or-logo {
                        width: 150px;
                        height: 70px;
                        object-fit: contain;
                    }

                    .or-issue {
                        text-align: left;
                        font-size: 10px;
                    }

                    .or-separator {
                        border-top: 1px dashed #555;
                        margin: 8px 0;
                    }

                    .or-title {
                        width: fit-content;
                        margin: 6px auto 10px;
                        padding: 3px 28px;
                        font-size: 15px;
                        font-weight: 900;
                        background: #e9e9e9;
                        border: 1px solid #555;
                        border-radius: 3px;
                    }

                    .or-details {
                        display: grid;
                        grid-template-columns: 1fr 1fr 1fr;
                        gap: 4px 20px;
                        margin-bottom: 10px;
                    }

                    .or-table {
                        width: 100%;
                        border-collapse: collapse;
                        text-align: center;
                        font-size: 10px;
                    }

                    .or-table th,
                    .or-table td {
                        border: 1px solid #444;
                        padding: 5px;
                        overflow-wrap: anywhere;
                    }

                    .or-table th {
                        background: #eee;
                        font-weight: 900;
                    }

                    .or-table thead {
                        display: table-header-group;
                    }

                    .or-table tr {
                        break-inside: avoid;
                    }

                    .or-total td {
                        font-weight: 900;
                        font-size: 12px;
                        background: #e9e9e9;
                    }

                    .or-closing {
                        break-inside: avoid;
                    }

                    .or-signatures {
                        display: grid;
                        grid-template-columns: 1fr 1fr 1fr;
                        align-items: center;
                        text-align: center;
                        margin-top: 18px;
                    }

                    .or-line {
                        width: 140px;
                        height: 30px;
                        margin: 0 auto;
                        border-bottom: 1px solid #222;
                    }

                    .or-stamp {
                        width: 90px;
                        height: 90px;
                        margin: 0 auto;
                        border: 2px solid #222;
                        border-radius: 50%;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        font-size: 9px;
                        padding: 6px;
                    }

                    .or-footer {
                        text-align: center;
                        font-size: 9px;
                    }

                    .or-title,
                    .or-table th,
                    .or-total td {
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                }
            `}</style>
        </div>,
        document.body
    );
}

// ================= PAGE =================

const UnpaidInstallmentsReport = () => {
    const { settings } = useSystemSettings();

    // ================= STATES =================

    const [serviceSearch, setServiceSearch] = useState("");
const [serviceSearchResults, setServiceSearchResults] = useState([]);
const [serviceSearchLoading, setServiceSearchLoading] = useState(false);
const [showServiceOptions, setShowServiceOptions] = useState(false);
const [selectedServiceName, setSelectedServiceName] = useState("");

const appliedServiceName = useRef("كل الخدمات");
    const [reportData, setReportData] = useState([]);

    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [printData, setPrintData] = useState(null);

    const appliedFilters = useRef({
        serviceId: "",
        from: "",
        to: "",
    });

    const [filters, setFilters] = useState({
        serviceId: "",
        from: "",
        to: "",
    });

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalRecords: 0,
        limit: 20,
    });

    const [summary, setSummary] = useState({
        totalUnpaidAmount: 0,
        totalUnpaidInstallments: 0,
        totalLoans: 0,
    });

    // ================= HELPERS =================

    const formatMoney = (value) => {
        const amount = Number(value ?? 0);

        return new Intl.NumberFormat("en-EG", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Number.isFinite(amount) ? amount : 0);
    };

    const optionalMoney = (value) =>
        value === undefined || value === null
            ? "-"
            : `${formatMoney(value)} ج.م`;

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

    // ================= GET SERVICES =================

    const getServices = async () => {
        try {
            const response = await api.get("/service", {
                params: {
                    page: 1,
                    limit: 100,
                },
            });

            const result = response.data.data;

            const serviceList = Array.isArray(result)
                ? result
                : result?.services ||
                  response.data.services ||
                  [];

            setServices(serviceList);
        } catch (error) {
            console.error("Get Services Error:", error);

            showAlert({
                icon: "error",
                title: "حدث خطأ أثناء تحميل الخدمات",
            });
        }
    };

    // ================= GET REPORT =================

const getReport = async (
    page = 1,
    customFilters = filters,
    serviceNameForReport = appliedServiceName.current
) => {
        try {
            if (
                customFilters.from &&
                customFilters.to &&
                customFilters.from > customFilters.to
            ) {
                showAlert({
                    icon: "warning",
                    title: "تاريخ البداية يجب أن يكون قبل تاريخ النهاية",
                });
                return;
            }

            setLoading(true);

            const params = {
                page,
                limit: pagination.limit,
            };

            if (customFilters.serviceId) {
                params.serviceId = customFilters.serviceId;
            }

            if (customFilters.from) {
                params.from = customFilters.from;
            }

            if (customFilters.to) {
                params.to = customFilters.to;
            }

            const response = await api.get(
                "/reports/unpaid-installments",
                { params }
            );

            if (response.data.success) {
                appliedFilters.current = { ...customFilters };
               appliedFilters.current = { ...customFilters };
                setReportData(response.data.data || []);

                setSummary({
                    totalUnpaidAmount:
                        response.data.summary?.totalUnpaidAmount || 0,

                    totalUnpaidInstallments:
                        response.data.summary?.totalUnpaidInstallments || 0,

                    totalLoans:
                        response.data.summary?.totalLoans || 0,
                });

                setPagination(
                    response.data.pagination || {
                        currentPage: 1,
                        totalPages: 1,
                        totalRecords: 0,
                        limit: 20,
                    }
                );
            }
        } catch (error) {
            console.error("Unpaid Installments Report Error:", error);

            showAlert({
                icon: "error",
                title:
                    error.response?.data?.message ||
                    "حدث خطأ أثناء تحميل التقرير",
            });
        } finally {
            setLoading(false);
        }
    };

    // ================= SEARCH SERVICES =================

useEffect(() => {
    if (!showServiceOptions) return;

    const timer = setTimeout(async () => {
        try {
            setServiceSearchLoading(true);

            const response = await api.get("/service/search", {
                params: {
                    search: serviceSearch.trim(),
                },
            });

            const result = response.data?.data;

            setServiceSearchResults(
                Array.isArray(result)
                    ? result
                    : result?.services || []
            );
        } catch (error) {
            console.error("Search Services Error:", error);
            setServiceSearchResults([]);
        } finally {
            setServiceSearchLoading(false);
        }
    }, 400);

    return () => clearTimeout(timer);
}, [serviceSearch, showServiceOptions]);

    // ================= INITIAL LOAD =================

    useEffect(() => {
      
        getReport(1);
    }, []);

    // ================= FILTER HANDLERS =================

// ================= FILTER HANDLERS =================

const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
        ...prev,
        [name]: value,
    }));
};

const handleSearch = () => {
    getReport(
        1,
        filters,
        selectedServiceName || "كل الخدمات"
    );

    setShowServiceOptions(false);
};

const handleReset = () => {
    const emptyFilters = {
        serviceId: "",
        from: "",
        to: "",
    };

    setFilters(emptyFilters);

    setServiceSearch("");
    setSelectedServiceName("");
    setServiceSearchResults([]);
    setShowServiceOptions(false);

    getReport(1, emptyFilters, "كل الخدمات");
};

    const changePage = (page) => {
        if (
            page < 1 ||
            page > pagination.totalPages ||
            loading
        ) {
            return;
        }

        getReport(page, appliedFilters.current);
    };

    // ================= GET ALL REPORT ROWS =================

    const getAllReportRows = async () => {
        const allRows = [];
        let currentPage = 1;
        let totalPages = 1;

        const applied = appliedFilters.current;

        do {
            const params = {
                page: currentPage,
                limit: 100,
            };

            if (applied.serviceId) {
                params.serviceId = applied.serviceId;
            }

            if (applied.from) {
                params.from = applied.from;
            }

            if (applied.to) {
                params.to = applied.to;
            }

            const response = await api.get(
                "/reports/unpaid-installments",
                { params }
            );

            if (!response.data.success) {
                throw new Error("فشل تحميل بيانات التقرير");
            }

            allRows.push(...(response.data.data || []));

            totalPages =
                response.data.pagination?.totalPages || 1;

            currentPage++;
        } while (currentPage <= totalPages);

        return allRows;
    };

    // ================= EXPORT EXCEL =================

    const exportExcel = async () => {
        try {
            setExporting(true);

            const rows = await getAllReportRows();

            if (!rows.length) {
                showAlert({
                    icon: "warning",
                    title: "لا توجد بيانات لتصديرها",
                });
                return;
            }

            const excelData = rows.map((item, index) => ({
                "م": index + 1,
                "اسم العميل": item.customerName || "-",
                "الكود": item.customerCode || "-",
                "رقم الموبايل": item.customerPhone || "-",
                "رقم القرض": item.loanNumber || "-",
                "اسم الخدمة": item.serviceName || "-",
                "رقم القسط": item.installmentNumber,
                "القسط الشهري": Number(item.monthlyInstallment || 0),
                "قيمة القسط": Number(item.installmentAmount || 0),
                "المبلغ المسدد": Number(item.paidAmount || 0),
                "المبلغ المتبقي": Number(item.remainingAmount || 0),
                "تاريخ الاستحقاق": formatDate(item.dueDate),
                "آخر تاريخ سداد": formatDate(item.lastPaymentDate),
                "عدد الأقساط المتأخرة": item.unpaidInstallmentsCount || 0,
            }));

            excelData.push({
                "م": "",
                "اسم العميل": "",
                "الكود": "",
                "رقم الموبايل": "",
                "رقم القرض": "",
                "اسم الخدمة": "",
                "رقم القسط": "",
                "القسط الشهري": "",
                "قيمة القسط": "",
                "المبلغ المسدد": "",
                "المبلغ المتبقي": rows.reduce(
                    (sum, item) =>
                        sum + Number(item.remainingAmount || 0),
                    0
                ),
                "تاريخ الاستحقاق": "",
                "آخر تاريخ سداد": "",
                "عدد الأقساط متأخرة": "الإجمالي",
            });

            const worksheet = XLSX.utils.json_to_sheet(excelData);

            worksheet["!cols"] = [
                { wch: 6 },
                { wch: 25 },
                { wch: 14 },
                { wch: 18 },
                { wch: 12 },
                { wch: 22 },
                { wch: 12 },
                { wch: 18 },
                { wch: 18 },
                { wch: 18 },
                { wch: 18 },
                { wch: 18 },
                { wch: 18 },
                { wch: 24 },
            ];

            const workbook = XLSX.utils.book_new();

            workbook.Workbook = {
                Views: [{ RTL: true }],
            };

            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                "الأقساط متأخرة"
            );

            XLSX.writeFile(
                workbook,
                `تقرير_الأقساط_غير_المسددة_${new Date()
                    .toISOString()
                    .slice(0, 10)}.xlsx`
            );
        } catch (error) {
            console.error("Excel Export Error:", error);

            showAlert({
                icon: "error",
                title: "حدث خطأ أثناء تصدير Excel",
            });
        } finally {
            setExporting(false);
        }
    };

    // ================= OFFICIAL REPORT / PRINT =================

    const printReport = async () => {
        try {
            setExporting(true);

            const rows = await getAllReportRows();

            if (!rows.length) {
                showAlert({
                    icon: "warning",
                    title: "لا توجد بيانات لطباعتها",
                });
                return;
            }

            const applied = appliedFilters.current;



            const total = rows.reduce(
                (sum, item) =>
                    sum + Number(item.remainingAmount || 0),
                0
            );

            setPrintData({
                rows,
                total,

                issuedAt: new Date().toLocaleString("en-EG", {
                    dateStyle: "short",
                    timeStyle: "short",
                }),

                details: [
                    {
                        label: "الخدمة",
                         value: appliedServiceName.current,
                    },
                    {
                        label: "من تاريخ الاستحقاق",
                        value: applied.from ? formatDate(applied.from) : "البداية",
                    },
                    {
                        label: "إلى تاريخ الاستحقاق",
                        value: applied.to ? formatDate(applied.to) : "حتى تاريخه",
                    },
                    {
                        label: "عدد الأقساط متأخرة",
                        value: rows.length,
                    },
                    {
                        label: "عدد القروض",
                        value: new Set(rows.map((item) => item.loanId)).size,
                    },
                    {
                        label: "إجمالي المتبقي",
                        value: `${formatMoney(total)} ج.م`,
                    },
                ],
            });
        } catch (error) {
            console.error("Print Report Error:", error);

            showAlert({
                icon: "error",
                title: "حدث خطأ أثناء تجهيز التقرير",
            });
        } finally {
            setExporting(false);
        }
    };

    // ================= PRINT EFFECT =================

    useEffect(() => {
        if (!printData) return;

        let cancelled = false;

        const print = async () => {
            await document.fonts?.ready;

            const logo = document.querySelector(".official-report img");
            await logo?.decode().catch(() => {});

            if (!cancelled) window.print();
        };

        const clear = () => setPrintData(null);

        window.addEventListener("afterprint", clear);

        const timer = setTimeout(print, 100);

        return () => {
            cancelled = true;
            clearTimeout(timer);
            window.removeEventListener("afterprint", clear);
        };
    }, [printData]);

    // ================= PRINT COLUMNS =================

    const printColumns = [
        {
            label: "م",
            render: (_, index) => index + 1,
        },
        {
            label: "اسم العميل",
            render: (item) => item.customerName || "-",
        },
        {
            label: "الكود",
            render: (item) => item.customerCode || "-",
        },
        {
            label: "الموبايل",
            render: (item) => item.customerPhone || "-",
        },
        {
            label: "الخدمة",
            render: (item) => item.serviceName || "-",
        },
        {
            label: "رقم القرض",
            render: (item) => item.loanNumber || "-",
        },
        {
            label: "رقم القسط",
            render: (item) => item.installmentNumber,
        },
        {
            label: "قيمة القسط",
            render: (item) => `${formatMoney(item.installmentAmount)} ج.م`,
        },
        {
            label: "المبلغ المسدد",
            render: (item) => `${formatMoney(item.paidAmount)} ج.م`,
        },
        {
            label: "المتبقي",
            render: (item) => `${formatMoney(item.remainingAmount)} ج.م`,
        },
        {
            label: "تاريخ الاستحقاق",
            render: (item) => formatDate(item.dueDate),
        },
        {
            label: "آخر سداد",
            render: (item) => formatDate(item.lastPaymentDate),
        },
    ];

    // ================= UI HELPERS =================

    const rowNumber = (index) =>
        (pagination.currentPage - 1) * pagination.limit + index + 1;

    const emptyMessage = loading
        ? "جاري تحميل البيانات..."
        : "لا توجد أقساط متأخرة في هذه الفترة";

    const hasPendingFilters = ["serviceId", "from", "to"].some(
        (key) => filters[key] !== appliedFilters.current[key]
    );

    const rowKey = (item, index) =>
        `${item.loanId}-${item.installmentNumber}-${index}`;

    const card = "bg-white rounded-lg border border-gray-200 shadow-sm";

    const control =
        "w-full min-w-0 h-11 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[color:var(--primary)] focus:ring-2 focus:ring-[color:var(--primary)]/20";

    const label = "block text-xs font-bold text-gray-600 mb-1.5";

    const button =
        "inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg text-sm font-bold transition disabled:opacity-50 disabled:cursor-not-allowed";

    const outlineButton =
        `${button} border border-gray-300 bg-white text-gray-700 hover:bg-gray-50`;

    const primaryButton =
        `${button} bg-[color:var(--primary)] text-white hover:opacity-90`;

    const isFirstLoad = loading && reportData.length === 0;

    // ================= RENDER =================

    return (
        <div
            dir="rtl"
            className="w-full mx-auto space-y-4 lg:space-y-5 animate-fadeIn"
        >
            {/* Header */}

            <header
                className={`${card} p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4`}
            >
                <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[color:var(--primary)]">
                        تقرير الأقساط متأخرة
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        متابعة الأقساط المستحقة والمبالغ المتبقية على العملاء
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-2 md:flex md:shrink-0">
                    <button
                        onClick={exportExcel}
                        disabled={exporting || loading}
                        className={outlineButton}
                    >
                        <FileSpreadsheet
                            size={18}
                            className="text-green-700"
                        />
                        تصدير Excel
                    </button>

                    <button
                        onClick={printReport}
                        disabled={exporting || loading}
                        className={primaryButton}
                    >
                        {exporting ? (
                            <RefreshCw size={18} className="animate-spin" />
                        ) : (
                            <Printer size={18} />
                        )}
                        طباعة / PDF
                    </button>
                </div>
            </header>

            {/* Filters */}

            <form
                className={`${card} p-4 sm:p-5`}
                onSubmit={(e) => {
                    e.preventDefault();
                    handleSearch();
                }}
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_auto] gap-3 xl:items-end">
<div className="min-w-0 sm:col-span-2 xl:col-span-1 relative">
    <label htmlFor="serviceSearch" className={label}>
        الخدمة
    </label>

    <div className="relative">
        <input
            id="serviceSearch"
            type="text"
            value={serviceSearch}
            placeholder="ابحث عن اسم الخدمة..."
            autoComplete="off"
            onChange={(e) => {
                const value = e.target.value;

                setServiceSearch(value);
                setSelectedServiceName("");

                setFilters((prev) => ({
                    ...prev,
                    serviceId: "",
                }));

                setShowServiceOptions(true);
            }}
            onFocus={() => setShowServiceOptions(true)}
            className={`${control} pr-10 pl-10`}
        />

        <Search
            size={17}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />

        {serviceSearch && (
            <button
                type="button"
                onClick={() => {
                    setServiceSearch("");
                    setSelectedServiceName("");

                    setFilters((prev) => ({
                        ...prev,
                        serviceId: "",
                    }));

                    setServiceSearchResults([]);
                    setShowServiceOptions(true);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600 text-xl"
                title="مسح البحث"
            >
                ×
            </button>
        )}
    </div>

    {showServiceOptions && (
        <>
            <div
                className="fixed inset-0 z-20"
                onClick={() => setShowServiceOptions(false)}
            />

            <div className="absolute z-30 top-full mt-1 right-0 left-0 bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden">
                <button
                    type="button"
                    onClick={() => {
                        setFilters((prev) => ({
                            ...prev,
                            serviceId: "",
                        }));

                        setServiceSearch("");
                        setSelectedServiceName("");
                        setShowServiceOptions(false);
                    }}
                    className="w-full text-right px-4 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 border-b border-gray-100"
                >
                    كل الخدمات
                </button>

                {serviceSearchLoading && (
                    <div className="flex items-center justify-center gap-2 py-4 text-sm text-gray-500">
                        <RefreshCw
                            size={16}
                            className="animate-spin"
                        />
                        جاري البحث عن الخدمات...
                    </div>
                )}

                {!serviceSearchLoading &&
                    serviceSearchResults.length > 0 && (
                        <div className="max-h-56 overflow-y-auto">
                            {serviceSearchResults.map((service) => (
                                <button
                                    key={service._id}
                                    type="button"
                                    onClick={() => {
                                        setFilters((prev) => ({
                                            ...prev,
                                            serviceId: service._id,
                                        }));

                                        setServiceSearch(service.name);
                                        setSelectedServiceName(service.name);
                                        setShowServiceOptions(false);
                                    }}
                                    className={`w-full text-right px-4 py-3 text-sm hover:bg-gray-50 transition border-b border-gray-50 last:border-0 ${
                                        filters.serviceId === service._id
                                            ? "bg-blue-50 text-[color:var(--primary)] font-bold"
                                            : "text-gray-700"
                                    }`}
                                >
                                    {service.name}
                                </button>
                            ))}
                        </div>
                    )}

                {!serviceSearchLoading &&
                    serviceSearchResults.length === 0 && (
                        <div className="py-5 text-center text-sm text-gray-400">
                            لا توجد خدمات مطابقة للبحث
                        </div>
                    )}
            </div>
        </>
    )}
</div>

                    <div className="min-w-0">
                        <label htmlFor="from" className={label}>
                            من تاريخ الاستحقاق
                        </label>

                        <input
                            id="from"
                            type="date"
                            name="from"
                            value={filters.from}
                            onChange={handleFilterChange}
                            className={control}
                        />
                    </div>

                    <div className="min-w-0">
                        <label htmlFor="to" className={label}>
                            إلى تاريخ الاستحقاق
                        </label>

                        <input
                            id="to"
                            type="date"
                            name="to"
                            value={filters.to}
                            min={filters.from || undefined}
                            onChange={handleFilterChange}
                            className={control}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:flex sm:justify-end xl:col-span-1">
                        <button
                            type="submit"
                            disabled={loading}
                            className={primaryButton}
                        >
                            <Search size={17} />
                            عرض التقرير
                        </button>

                        <button
                            type="button"
                            onClick={handleReset}
                            disabled={loading}
                            className={outlineButton}
                        >
                            <RefreshCw size={16} />
                            إعادة تعيين
                        </button>
                    </div>
                </div>

                {hasPendingFilters && !loading && (
                    <p className="mt-3 text-xs font-bold text-amber-700">
                        غيرت الفلاتر، اضغط "عرض التقرير" لتطبيقها.
                    </p>
                )}
            </form>

            {/* Summary */}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
                {[
                    {
                        title: "إجمالي المبالغ المتبقية",
                        value: `${formatMoney(summary.totalUnpaidAmount)} ج.م`,
                        Icon: Wallet,
                        color: "text-red-700",
                    },
                    {
                        title: "عدد الأقساط متأخرة",
                        value: new Intl.NumberFormat("en-EG").format(
                            summary.totalUnpaidInstallments
                        ),
                        Icon: Receipt,
                        color: "text-[color:var(--primary)]",
                    },
                    {
                        title: "عدد القروض المتأثرة",
                        value: new Intl.NumberFormat("en-EG").format(
                            summary.totalLoans
                        ),
                        Icon: Users,
                        color: "text-[color:var(--secondary)]",
                    },
                ].map(({ title, value, Icon, color }) => (
                    <div
                        key={title}
                        className={`${card} p-4 sm:p-5 flex items-center justify-between gap-3`}
                    >
                        <div className="min-w-0">
                            <p className="text-xs sm:text-sm text-gray-500">
                                {title}
                            </p>

                            <p
                                className={`text-xl sm:text-2xl font-extrabold mt-1 tabular-nums break-words ${color}`}
                            >
                                {value}
                            </p>
                        </div>

                        <div
                            className={`w-11 h-11 shrink-0 rounded-lg bg-gray-100 flex items-center justify-center ${color}`}
                        >
                            <Icon size={22} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Results */}

            <section
                className={`${card} overflow-hidden`}
                aria-busy={loading}
            >
                <div className="px-4 sm:px-5 py-3.5 border-b border-gray-200 flex items-center justify-between gap-3">
                    <h2 className="font-bold text-[color:var(--primary)]">
                        تفاصيل الأقساط متأخرة
                    </h2>

                    <span className="shrink-0 inline-flex items-center gap-2 text-xs font-bold text-gray-600 bg-gray-100 rounded-md px-3 py-1">
                        {loading && (
                            <RefreshCw
                                size={13}
                                className="animate-spin"
                            />
                        )}
                        {pagination.totalRecords} نتيجة
                    </span>
                </div>

                {reportData.length === 0 ? (
                    <div className="py-14 px-4 flex flex-col items-center gap-3 text-center text-gray-400">
                        {isFirstLoad ? (
                            <RefreshCw
                                size={32}
                                className="animate-spin"
                            />
                        ) : (
                            <AlertCircle size={34} />
                        )}

                        <p className="font-bold text-sm">
                            {emptyMessage}
                        </p>
                    </div>
                ) : (
                    <div
                        className={
                            loading
                                ? "opacity-50 transition"
                                : "transition"
                        }
                    >
                        {/* Mobile / Tablet Cards */}

                        <ul className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-gray-50">
                            {reportData.map((item, index) => (
                                <li
                                    key={rowKey(item, index)}
                                    className="min-w-0 bg-white border border-gray-200 rounded-lg p-4"
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="shrink-0 w-7 h-7 rounded-md bg-gray-100 text-xs font-bold text-gray-600 flex items-center justify-center">
                                            {rowNumber(index)}
                                        </span>

                                        <div className="min-w-0">
                                            <p className="font-bold text-[color:var(--primary)] break-words">
                                                {item.customerName || "-"}
                                            </p>

                                            <p className="text-xs text-gray-500 mt-0.5">
                                                كود {item.customerCode || "-"}{" "}
                                                ·{" "}
                                                <bdi dir="ltr">
                                                    {item.customerPhone || "-"}
                                                </bdi>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-red-50 px-3 py-2">
                                        <span className="text-xs text-gray-600">
                                            المبلغ المتبقي
                                        </span>

                                        <strong className="text-red-700 tabular-nums">
                                            {formatMoney(item.remainingAmount)} ج.م
                                        </strong>
                                    </div>

                                    <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                                        {[
                                            [
                                                "رقم القرض",
                                                item.loanNumber || "-",
                                            ],
                                            [
                                                "رقم القسط",
                                                item.installmentNumber ?? "-",
                                            ],
                                            [
                                                "القسط الشهري",
                                                optionalMoney(item.monthlyInstallment),
                                            ],
                                            [
                                                "قيمة القسط",
                                                optionalMoney(item.installmentAmount),
                                            ],
                                            [
                                                "المبلغ المسدد",
                                                optionalMoney(item.paidAmount),
                                            ],
                                            [
                                                "تاريخ الاستحقاق",
                                                formatDate(item.dueDate),
                                            ],
                                            [
                                                "آخر تاريخ سداد",
                                                formatDate(item.lastPaymentDate),
                                            ],
                                            [
                                                "الخدمة",
                                                item.serviceName || "-",
                                            ],
                                            [
                                                "عدد الأقساط متأخرة",
                                                item.unpaidInstallmentsCount ?? "-",
                                            ],
                                        ].map(([term, value]) => (
                                            <div
                                                key={term}
                                                className="min-w-0"
                                            >
                                                <dt className="text-[11px] text-gray-500">
                                                    {term}
                                                </dt>

                                                <dd className="font-medium text-gray-800 break-words">
                                                    {value}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </li>
                            ))}
                        </ul>

                        {/* Desktop Table */}

                        <div className="hidden lg:block overflow-x-auto">
                            <table className="w-full text-sm text-right">
                                <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-600">
                                    <tr>
                                        {[
                                            "م",
                                            "العميل",
                                            "القرض / القسط",
                                            "القسط الشهري",
                                            "المبلغ المسدد",
                                            "المبلغ المتبقي",
                                            "تاريخ الاستحقاق",
                                            "آخر سداد",
                                        ].map((heading) => (
                                            <th
                                                key={heading}
                                                className="px-3 xl:px-4 py-3 font-bold whitespace-nowrap"
                                            >
                                                {heading}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {reportData.map((item, index) => (
                                        <tr
                                            key={rowKey(item, index)}
                                            className="even:bg-gray-50/60 hover:bg-gray-100 transition"
                                        >
                                            <td className="px-3 xl:px-4 py-3 text-gray-500">
                                                {rowNumber(index)}
                                            </td>

                                            <td className="px-3 xl:px-4 py-3">
                                                <p className="font-bold text-[color:var(--primary)]">
                                                    {item.customerName || "-"}
                                                </p>

                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    كود {item.customerCode || "-"}{" "}
                                                    ·{" "}
                                                    <bdi dir="ltr">
                                                        {item.customerPhone || "-"}
                                                    </bdi>
                                                </p>
                                            </td>

                                            <td className="px-3 xl:px-4 py-3">
                                                <p className="font-medium">
                                                    قرض {item.loanNumber || "-"}{" "}
                                                    · قسط {item.installmentNumber ?? "-"}
                                                </p>

                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    {item.serviceName || "-"}
                                                </p>
                                            </td>

                                            <td className="px-3 xl:px-4 py-3 whitespace-nowrap tabular-nums">
                                                {optionalMoney(item.monthlyInstallment)}
                                            </td>

                                            <td className="px-3 xl:px-4 py-3 whitespace-nowrap tabular-nums">
                                                {optionalMoney(item.paidAmount)}
                                            </td>

                                            <td className="px-3 xl:px-4 py-3 whitespace-nowrap tabular-nums font-bold text-red-700">
                                                {formatMoney(item.remainingAmount)} ج.م
                                            </td>

                                            <td className="px-3 xl:px-4 py-3 whitespace-nowrap">
                                                {formatDate(item.dueDate)}
                                            </td>

                                            <td className="px-3 xl:px-4 py-3 whitespace-nowrap">
                                                {formatDate(item.lastPaymentDate)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Pagination */}

                <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between gap-3">
                    <p className="text-sm text-gray-500">
                        صفحة {pagination.currentPage} من {pagination.totalPages}
                    </p>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() =>
                                changePage(pagination.currentPage - 1)
                            }
                            disabled={
                                loading || pagination.currentPage <= 1
                            }
                            className={outlineButton}
                        >
                            <ChevronRight size={18} />
                            السابق
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                changePage(pagination.currentPage + 1)
                            }
                            disabled={
                                loading ||
                                pagination.currentPage >= pagination.totalPages
                            }
                            className={outlineButton}
                        >
                            التالي
                            <ChevronLeft size={18} />
                        </button>
                    </div>
                </div>
            </section>

            {/* Official Print */}

            {printData && (
                <OfficialReport
                    settings={settings}
                    title="تقرير الأقساط متأخرة"
                    issuedAt={printData.issuedAt}
                    details={printData.details}
                    columns={printColumns}
                    rows={printData.rows}
                    totalLabel="إجمالي المبالغ المتبقية"
                    totalValue={`${formatMoney(printData.total)} ج.م`}
                />
            )}
        </div>
    );
};

export default UnpaidInstallmentsReport;
