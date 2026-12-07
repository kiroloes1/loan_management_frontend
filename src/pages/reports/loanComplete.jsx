
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
    Search,
    RefreshCw,
    FileSpreadsheet,
    CalendarDays,
    Wallet,
    TrendingUp,
    Receipt,
    ChevronRight,
    ChevronLeft,
    AlertCircle,
    Printer,
    Users,
    Phone,
    Clock,
} from "lucide-react";

import * as XLSX from "xlsx";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useSystemSettings } from "../../context/shareInfo";

// ================= OFFICIAL REPORT =================

function OfficialReport({
    settings,
    rows,
    summary,
    details,
    issuedAt,
    formatMoney,
    formatDate,
}) {
    const officeName =
        settings?.invoiceFactoryName || settings?.factoryName || "اسم المكتب";

    const invoiceFont = settings?.invoiceFont || "Arial";
    const logoUrl = settings?.iconInvoices?.url;

const columns = [
    { label: "م", render: (_, i) => i + 1 },
    { label: "اسم العميل", render: (item) => item.customerName || "-" },
    { label: "رقم الموبايل", render: (item) => item.customerPhone || "-" },
    { label: "الخدمة", render: (item) => item.service || "-" },
    { label: "المبلغ المنصرف", render: (item) => `${formatMoney(item.amount)} ج.م` },
    { label: "المدة", render: (item) => `${item.duration || 0} شهر` },
    { label: "تاريخ الإغلاق", render: (item) => formatDate(item.closingDate) },
];

    return createPortal(
        <div
            dir="rtl"
            className="completed-loans-official"
            style={{ fontFamily: `${invoiceFont}, Arial, sans-serif` }}
        >
            <header className="cl-or-header">
                <div>
                    <h1>{officeName}</h1>
                    <p>نظام إدارة القروض والخدمات المالية</p>
                </div>

                <div className="cl-or-logo">
                    {logoUrl && <img src={logoUrl} alt="" />}
                </div>

                <div className="cl-or-date">
                    <strong>تاريخ الإصدار:</strong> {issuedAt}
                </div>
            </header>

            <div className="cl-or-separator" />

            <h2 className="cl-or-title">تقرير القروض المكتملة</h2>

            <div className="cl-or-details">
                {details.map((item) => (
                    <div key={item.label}>
                        <span>{item.label}: </span>
                        <strong>{item.value}</strong>
                    </div>
                ))}
            </div>

            <table className="cl-or-table">
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column.label}>{column.label}</th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {rows.map((item, index) => (
                        <tr key={item.loanId || index}>
                            {columns.map((column) => (
                                <td key={column.label}>
                                    {column.render(item, index)}
                                </td>
                            ))}
                        </tr>
                    ))}

                    <tr className="cl-or-total">
                        <td colSpan="4">إجمالي المبالغ المنصرفة</td>
                        <td>{formatMoney(summary.totalCompletedAmount)} ج.م</td>
                        <td colSpan="2"></td>
                    </tr>
                </tbody>
            </table>

            <div className="cl-or-signatures">
                <div>
                    <strong>معد التقرير</strong>
                    <div className="cl-or-line" />
                </div>

                <div className="cl-or-stamp">
                    <span>ختم المكتب</span>
                    <strong>{officeName}</strong>
                </div>

                <div>
                    <strong>مدير المكتب</strong>
                    <div className="cl-or-line" />
                </div>
            </div>

            <p className="cl-or-footer">
                تم إنشاء هذا التقرير إلكترونياً
            </p>

            <style>{`
                .completed-loans-official {
                    display: none;
                }

                @page {
                    size: A4 landscape;
                    margin: 10mm;
                }

                @media print {
                    html, body {
                        background: #fff !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }

                    body > *:not(.completed-loans-official) {
                        display: none !important;
                    }

                    .completed-loans-official {
                        display: block;
                        color: #111;
                        font-size: 10px;
                        line-height: 1.6;
                    }

                    .cl-or-header {
                        display: grid;
                        grid-template-columns: 1fr 1fr 1fr;
                        align-items: center;
                    }

                    .cl-or-header h1 {
                        font-size: 20px;
                        font-weight: 900;
                        margin: 0;
                    }

                    .cl-or-header p {
                        margin: 0;
                    }

                    .cl-or-logo {
                        text-align: center;
                    }

                    .cl-or-logo img {
                        width: 130px;
                        height: 65px;
                        object-fit: contain;
                    }

                    .cl-or-date {
                        text-align: left;
                    }

                    .cl-or-separator {
                        border-top: 1px dashed #555;
                        margin: 8px 0;
                    }

                    .cl-or-title {
                        width: fit-content;
                        margin: 8px auto 12px;
                        padding: 4px 25px;
                        font-size: 15px;
                        font-weight: 900;
                        background: #eee;
                        border: 1px solid #555;
                    }

                    .cl-or-details {
                        display: grid;
                        grid-template-columns: 1fr 1fr 1fr;
                        gap: 5px;
                        margin-bottom: 12px;
                    }

                    .cl-or-table {
                        width: 100%;
                        border-collapse: collapse;
                        text-align: center;
                        font-size: 9px;
                    }

                    .cl-or-table th,
                    .cl-or-table td {
                        border: 1px solid #444;
                        padding: 6px;
                    }

                    .cl-or-table th,
                    .cl-or-total td {
                        background: #eee;
                        font-weight: 900;
                    }

                    .cl-or-table thead {
                        display: table-header-group;
                    }

                    .cl-or-table tr {
                        break-inside: avoid;
                    }

                    .cl-or-signatures {
                        display: grid;
                        grid-template-columns: 1fr 1fr 1fr;
                        align-items: center;
                        text-align: center;
                        margin-top: 25px;
                        break-inside: avoid;
                    }

                    .cl-or-line {
                        width: 140px;
                        height: 30px;
                        margin: auto;
                        border-bottom: 1px solid #222;
                    }

                    .cl-or-stamp {
                        width: 85px;
                        height: 85px;
                        margin: auto;
                        border: 2px solid #222;
                        border-radius: 50%;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        font-size: 9px;
                    }

                    .cl-or-footer {
                        text-align: center;
                        margin-top: 12px;
                        font-size: 9px;
                    }

                    .cl-or-title,
                    .cl-or-table th,
                    .cl-or-total td {
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                }
            `}</style>
        </div>,
        document.body
    );
}

// ================= PAGE =================

const LoanComplete = () => {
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
        totalRecords: 0,
        totalCompletedAmount: 0,
    });

    // ================= HELPERS =================

    const formatMoney = (value) => {
        const amount = Number(value ?? 0);

        return new Intl.NumberFormat("en-EG", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Number.isFinite(amount) ? amount : 0);
    };

    const formatDate = (value) => {
        if (!value) return "-";

        const date = new Date(value);

        if (isNaN(date.getTime())) return "-";

        return new Intl.DateTimeFormat("en-GB", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(date);
    };

    // ================= GET SERVICES =================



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
                status: "completed",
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
                "/reports/loans-completed",
                { params }
            );

            if (response.data.success) {
                appliedFilters.current = { ...customFilters };
                appliedServiceName.current = serviceNameForReport;
                setReportData(response.data.data || []);

                setSummary({
                    totalRecords: response.data.summary?.totalRecords || 0,
                    totalCompletedAmount:
                        response.data.summary?.totalCompletedAmount || 0,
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
            console.error("Completed Loans Report Error:", error);

            showAlert({
                icon: "error",
                title:
                    error.response?.data?.message ||
                    "حدث خطأ أثناء تحميل تقرير القروض المكتملة",
            });
        } finally {
            setLoading(false);
        }
    };

    // ================= SERVICE SEARCH =================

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
    setServiceSearchResults([]);
    setSelectedServiceName("");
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
                status: "completed",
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
                "/reports/loans-completed",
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
    "رقم الموبايل": item.customerPhone || "-",
    "الخدمة": item.service || "-",
    "المبلغ المنصرف": Number(item.amount || 0),
    "المدة بالشهور": Number(item.duration || 0),
    "تاريخ الإغلاق": formatDate(item.closingDate),
}));

excelData.push({
    "م": "",
    "اسم العميل": "",
    "رقم الموبايل": "الإجمالي",
    "الخدمة": "",
    "المبلغ المنصرف": rows.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
    ),
    "المدة بالشهور": "",
    "تاريخ الإغلاق": "",
});

            const worksheet = XLSX.utils.json_to_sheet(excelData);

worksheet["!cols"] = [
    { wch: 6 },
    { wch: 25 },
    { wch: 18 },
    { wch: 25 },
    { wch: 20 },
    { wch: 16 },
    { wch: 20 },
];

            const workbook = XLSX.utils.book_new();

            workbook.Workbook = {
                Views: [{ RTL: true }],
            };

            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                "القروض المكتملة"
            );

            XLSX.writeFile(
                workbook,
                `تقرير_القروض_المكتملة_${new Date()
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

    // ================= PRINT REPORT =================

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



            const totalCompletedAmount = rows.reduce(
                (sum, item) => sum + Number(item.amount || 0),
                0
            );

            setPrintData({
                rows,
                summary: {
                    totalRecords: rows.length,
                    totalCompletedAmount,
                },
                details: [
                    {
                        label: "الخدمة",
                       value: appliedServiceName.current,
                    },
                    {
                        label: "من تاريخ",
                        value: applied.from ? formatDate(applied.from) : "البداية",
                    },
                    {
                        label: "إلى تاريخ",
                        value: applied.to ? formatDate(applied.to) : "حتى تاريخه",
                    },
                    {
                        label: "عدد القروض",
                        value: rows.length,
                    },
                    {
                        label: "إجمالي المبالغ",
                        value: `${formatMoney(totalCompletedAmount)} ج.م`,
                    },
                ],
                issuedAt: new Date().toLocaleString("en-EG", {
                    dateStyle: "short",
                    timeStyle: "short",
                }),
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

            const logo = document.querySelector(
                ".completed-loans-official img"
            );

            await logo?.decode().catch(() => {});

            if (!cancelled) {
                window.print();
            }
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

    // ================= ROW NUMBER =================

    const rowNumber = (index) =>
        (pagination.currentPage - 1) * pagination.limit + index + 1;

    const emptyMessage = loading
        ? "جاري تحميل البيانات..."
        : "لا توجد قروض منتهية في هذه الفترة";

    // ================= UI =================

    return (
        <div dir="rtl" className="space-y-6 animate-fadeIn">

            {printData && (
                <OfficialReport
                    settings={settings}
                    rows={printData.rows}
                    summary={printData.summary}
                    details={printData.details}
                    issuedAt={printData.issuedAt}
                    formatMoney={formatMoney}
                    formatDate={formatDate}
                />
            )}

            {/* Header */}

            <div className="flex flex-col md:flex-row md:items-center md:justify-between p-4 gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-[color:var(--primary)]">
                        تقرير القروض المكتملة
                    </h1>

                    <p className="text-sm text-gray-500 mt-2">
                        متابعة القروض التي تم سدادها وإغلاقها بالكامل
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-2 md:flex">
                    <button
                        onClick={exportExcel}
                        disabled={exporting || loading}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-green-700 text-white hover:bg-green-800 disabled:opacity-50 transition"
                    >
                        <FileSpreadsheet size={18} />
                        Excel
                    </button>

                    <button
                        onClick={printReport}
                        disabled={exporting || loading}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[color:var(--primary)] text-white hover:opacity-90 disabled:opacity-50 transition"
                    >
                        <Printer size={18} />
                        طباعة / PDF
                    </button>
                </div>
            </div>

            {/* Filters */}

            <div className="bg-white rounded-lg border border-[color:var(--primary)]/10 shadow-sm p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-5">
                    <Search size={20} className="text-[color:var(--secondary)]" />

                    <h2 className="font-bold text-[color:var(--primary)]">
                        فلاتر التقرير
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                    {/* Service */}

{/* Service Search */}

<div className="relative">
    <label className="block text-sm font-bold text-[color:var(--primary)] mb-2">
        الخدمة
    </label>

    <div className="relative">
        <Search
            size={18}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />

        <input
            type="text"
            value={serviceSearch}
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
            placeholder="ابحث عن اسم الخدمة..."
            className="w-full min-w-0 rounded-lg border border-gray-200 pr-10 pl-10 py-3 bg-white outline-none focus:border-[color:var(--secondary)] transition"
        />

        {serviceSearch && (
            <button
                type="button"
                onClick={() => {
                    setServiceSearch("");
                    setSelectedServiceName("");
                    setServiceSearchResults([]);

                    setFilters((prev) => ({
                        ...prev,
                        serviceId: "",
                    }));

                    setShowServiceOptions(true);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500"
            >
                ×
            </button>
        )}
    </div>

    {showServiceOptions && (
        <>
            {/* Close dropdown when clicking outside */}

            <div
                className="fixed inset-0 z-20"
                onClick={() => setShowServiceOptions(false)}
            />

            {/* Dropdown */}

            <div className="absolute top-full right-0 left-0 mt-2 z-30 bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden">

                {/* All Services */}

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
                    className={`w-full text-right px-4 py-3 text-sm hover:bg-gray-50 transition border-b border-gray-100 ${
                        !filters.serviceId
                            ? "text-[color:var(--primary)] font-bold bg-gray-50"
                            : "text-gray-600"
                    }`}
                >
                    كل الخدمات
                </button>

                {/* Loading */}

                {serviceSearchLoading ? (
                    <div className="p-4 flex items-center justify-center gap-2 text-sm text-gray-500">
                        <RefreshCw
                            size={17}
                            className="animate-spin"
                        />
                        جاري البحث...
                    </div>
                ) : serviceSearchResults.length > 0 ? (
                    <div className="max-h-60 overflow-y-auto">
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
                                className={`w-full text-right px-4 py-3 text-sm hover:bg-[color:var(--background)] transition border-b border-gray-50 last:border-0 ${
                                    filters.serviceId === service._id
                                        ? "bg-blue-50 text-[color:var(--primary)] font-bold"
                                        : "text-gray-700"
                                }`}
                            >
                                {service.name}
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="p-4 text-center text-sm text-gray-400">
                        {serviceSearch.trim()
                            ? "لا توجد خدمات مطابقة للبحث"
                            : "لا توجد خدمات متاحة"}
                    </div>
                )}
            </div>
        </>
    )}
</div>

                    {/* From */}

                    <div>
                        <label className="block text-sm font-bold text-[color:var(--primary)] mb-2">
                            من تاريخ الإغلاق
                        </label>

                        <div className="relative">
                            <CalendarDays
                                size={18}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="date"
                                name="from"
                                value={filters.from}
                                onChange={handleFilterChange}
                                className="w-full min-w-0 rounded-lg border border-gray-200 pr-10 pl-3 py-3 outline-none focus:border-[color:var(--secondary)]"
                            />
                        </div>
                    </div>

                    {/* To */}

                    <div>
                        <label className="block text-sm font-bold text-[color:var(--primary)] mb-2">
                            إلى تاريخ الإغلاق
                        </label>

                        <div className="relative">
                            <CalendarDays
                                size={18}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="date"
                                name="to"
                                value={filters.to}
                                onChange={handleFilterChange}
                                min={filters.from || undefined}
                                className="w-full min-w-0 rounded-lg border border-gray-200 pr-10 pl-3 py-3 outline-none focus:border-[color:var(--secondary)]"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:flex gap-3 mt-5">
                    <button
                        onClick={handleSearch}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[color:var(--primary)] text-white font-bold hover:opacity-90 disabled:opacity-50"
                    >
                        {loading ? (
                            <RefreshCw size={18} className="animate-spin" />
                        ) : (
                            <Search size={18} />
                        )}

                        عرض التقرير
                    </button>

                    <button
                        onClick={handleReset}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                    >
                        <RefreshCw size={17} />
                        إعادة تعيين
                    </button>
                </div>
            </div>

            {/* Summary */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div className="bg-white border border-gray-100 rounded-lg p-4 sm:p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-sm text-gray-500">
                                عدد القروض المكتملة
                            </p>

                            <h3 className="text-xl sm:text-2xl font-extrabold text-[color:var(--primary)] mt-2">
                                {Number(summary.totalRecords || 0).toLocaleString("en-EG")}
                                <span className="text-sm mr-2">قرض</span>
                            </h3>
                        </div>

                        <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                            <Users size={23} />
                        </div>
                    </div>
                </div>

                <div className="bg-white border border-gray-100 rounded-lg p-4 sm:p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-sm text-gray-500">
                                إجمالي المبالغ المنصرفة
                            </p>

                            <h3 className="text-xl sm:text-2xl font-extrabold text-green-700 mt-2 break-all">
                                {formatMoney(summary.totalCompletedAmount)}
                                <span className="text-sm mr-2">ج.م</span>
                            </h3>
                        </div>

                        <div className="w-12 h-12 rounded-lg bg-green-50 text-green-700 flex items-center justify-center">
                            <Wallet size={23} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Table */}

            <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-wrap justify-between items-center gap-3">
                    <div>
                        <h2 className="font-bold text-lg text-[color:var(--primary)]">
                            تفاصيل القروض المكتملة
                        </h2>

                        <p className="text-xs text-gray-500 mt-1">
                            إجمالي النتائج: {pagination.totalRecords}
                        </p>
                    </div>

                    {loading && (
                        <RefreshCw
                            size={20}
                            className="animate-spin text-[color:var(--secondary)]"
                        />
                    )}
                </div>

                {/* Mobile Cards */}

                <div className="md:hidden divide-y divide-gray-100">
                    {reportData.length > 0 ? (
                        reportData.map((item, index) => (
                            <div
                                key={item.loanId || index}
                                className="p-4 space-y-3"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="font-bold text-[color:var(--primary)] break-words">
                                            {rowNumber(index)}. {item.customerName || "-"}
                                        </p>

                                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                            <Phone size={13} />
                                            {item.customerPhone || "لا يوجد رقم"}
                                        </p>
                                    </div>

                                    <p className="font-bold whitespace-nowrap text-green-700">
                                        {formatMoney(item.amount)} ج.م
                                    </p>
                                </div>

                                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                                  
                                  <div>
    <dt className="text-xs text-gray-500">الخدمة</dt>
    <dd className="font-bold mt-1">
        {item.service || "-"}
    </dd>
</div>
                                    <div>
                                        <dt className="text-xs text-gray-500">مدة القرض</dt>
                                        <dd className="font-bold mt-1">
                                            {item.duration || 0} شهر
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-xs text-gray-500">تاريخ الإغلاق</dt>
                                        <dd className="font-bold mt-1">
                                            {formatDate(item.closingDate)}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        ))
                    ) : (
                        <p className="p-10 text-center font-bold text-gray-400">
                            {emptyMessage}
                        </p>
                    )}
                </div>

                {/* Desktop Table */}

                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full min-w-[850px] text-sm text-right">
                        <thead className="bg-[color:var(--primary)] text-white">
                                    <tr>
                                        <th className="p-3 lg:p-4">م</th>
                                        <th className="p-3 lg:p-4">اسم العميل</th>
                                        <th className="p-3 lg:p-4">رقم الموبايل</th>
                                        <th className="p-3 lg:p-4">الخدمة</th>
                                        <th className="p-3 lg:p-4">المبلغ المنصرف</th>
                                        <th className="p-3 lg:p-4">مدة القرض</th>
                                        <th className="p-3 lg:p-4">تاريخ الإغلاق</th>
                                    </tr>
                        </thead>

                        <tbody>
                            {reportData.length > 0 ? (
                                reportData.map((item, index) => (
                                    <tr
                                        key={item.loanId || index}
                                        className="border-b border-gray-100 hover:bg-[color:var(--background)]/30 transition"
                                    >
                                        <td className="p-3 lg:p-4 text-gray-500">
                                            {rowNumber(index)}
                                        </td>

                                        <td className="p-3 lg:p-4 font-bold text-[color:var(--primary)]">
                                            {item.customerName || "-"}
                                        </td>

                                        <td className="p-3 lg:p-4">
                                            {item.customerPhone || "-"}
                                        </td>
                                        <td className="p-3 lg:p-4 font-bold text-[color:var(--primary)]">
                                            {item.service || "-"}
                                        </td>

                                        <td className="p-3 lg:p-4 font-bold text-green-700">
                                            {formatMoney(item.amount)} ج.م
                                        </td>

                                        <td className="p-3 lg:p-4">
                                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700">
                                                <Clock size={14} />
                                                {item.duration || 0} شهر
                                            </span>
                                        </td>

                                        <td className="p-3 lg:p-4">
                                            {formatDate(item.closingDate)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="p-12 text-center">
                                        <div className="flex flex-col items-center gap-3 text-gray-400">
                                            <AlertCircle size={35} />

                                            <p className="font-bold">
                                                {emptyMessage}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}

                <div className="p-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-gray-500">
                        صفحة {pagination.currentPage} من {pagination.totalPages}
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => changePage(pagination.currentPage - 1)}
                            disabled={loading || pagination.currentPage <= 1}
                            className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                        >
                            <ChevronRight size={19} />
                        </button>

                        <span className="px-3 py-2 rounded-lg bg-[color:var(--primary)] text-white text-sm font-bold">
                            {pagination.currentPage}
                        </span>

                        <button
                            onClick={() => changePage(pagination.currentPage + 1)}
                            disabled={
                                loading ||
                                pagination.currentPage >= pagination.totalPages
                            }
                            className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                        >
                            <ChevronLeft size={19} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoanComplete;
