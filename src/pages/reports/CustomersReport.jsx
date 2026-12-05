import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
    Users,
    Wallet,
    CheckCircle,
    Clock,
    Search,
    RefreshCw,
    FileSpreadsheet,
    Printer,
    ChevronRight,
    ChevronLeft,
} from "lucide-react";
import * as XLSX from "xlsx";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useSystemSettings } from "../../context/shareInfo";

// ================= OFFICIAL REPORT =================
// تقرير رسمي للطباعة (A4 بالعرض) بنفس أسلوب إيصال القرض
// يظهر في الطباعة فقط، ومخفي على الشاشة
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
        settings?.invoiceFactoryName || settings?.factoryName || "اسم المكتب";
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
                    {logoUrl && <img src={logoUrl} alt="" className="or-logo" />}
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
                                <td key={column.label}>{column.render(row, index)}</td>
                            ))}
                        </tr>
                    ))}
                    {/* في tbody حتى لا يتكرر الإجمالي في كل صفحة */}
                    <tr className="or-total">
                        <td colSpan={columns.length - 2}>{totalLabel}</td>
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
                <div className="or-footer">تم إنشاء هذا التقرير إلكترونياً</div>
            </div>

            <style>{`
                .official-report { display: none; }

                @page {
                    size: A4 landscape;
                    margin: 10mm 10mm 14mm;
                    @bottom-center { content: "صفحة " counter(page) " من " counter(pages); font-size: 9px; }
                }

                @media print {
                    html, body { background: #fff !important; margin: 0 !important; padding: 0 !important; height: auto !important; overflow: visible !important; }
                    body > *:not(.official-report) { display: none !important; }
                    .official-report { display: block; color: #111; font-size: 11px; line-height: 1.6; }

                    .or-header { display: grid; grid-template-columns: 1fr 1fr 1fr; align-items: center; }
                    .or-office h1 { font-size: 20px; font-weight: 900; margin: 0; }
                    .or-office p { margin: 0; font-size: 11px; }
                    .or-logo-box { text-align: center; }
                    .or-logo { width: 150px; height: 70px; object-fit: contain; }
                    .or-issue { text-align: left; font-size: 10px; }
                    .or-separator { border-top: 1px dashed #555; margin: 8px 0; }

                    .or-title { width: fit-content; margin: 6px auto 10px; padding: 3px 28px; font-size: 15px; font-weight: 900; background: #e9e9e9; border: 1px solid #555; border-radius: 3px; }
                    .or-details { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px 20px; margin-bottom: 10px; }

                    .or-table { width: 100%; border-collapse: collapse; text-align: center; font-size: 10px; }
                    .or-table th, .or-table td { border: 1px solid #444; padding: 5px; overflow-wrap: anywhere; }
                    .or-table th { background: #eee; font-weight: 900; }
                    .or-table thead { display: table-header-group; }
                    .or-table tr { break-inside: avoid; }
                    .or-total td { font-weight: 900; font-size: 12px; background: #e9e9e9; }

                    .or-closing { break-inside: avoid; }
                    .or-signatures { display: grid; grid-template-columns: 1fr 1fr 1fr; align-items: center; text-align: center; margin-top: 18px; }
                    .or-line { width: 140px; height: 30px; margin: 0 auto; border-bottom: 1px solid #222; }
                    .or-stamp { width: 90px; height: 90px; margin: 0 auto; border: 2px solid #222; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 9px; padding: 6px; }
                    .or-footer { text-align: center; font-size: 9px; }

                    .or-title, .or-table th, .or-total td { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                }
            `}</style>
        </div>,
        document.body
    );
}

// ================= HELPERS =================

const EMPTY_FILTERS = { serviceId: "", search: "", from: "", to: "" };

const formatMoney = (value) =>
    `${Number(value || 0).toLocaleString("en-EG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })} ج.م`;

const formatDate = (value) =>
    value ? new Date(value).toLocaleDateString("en-EG") : "-";

const getType = (type) =>
    ({ Customer: "عميل", Guarantor: "ضامن" })[type] || type || "-";

const getStatus = (isActive) => (isActive ? "نشط" : "غير نشط");

// شكل البيانات الراجعة من السيرفر -> صف واحد بسيط
const toRow = (item) => ({
    id: item._id,
    name: item.Name || "-",
    code: item.ID || "-",
    type: getType(item.type),
    phone: item.Phone || "-",
    nationalId: item.NationalID || "-",
    address: item.Country || "-",
    activity: item.Activity || "-",
    isActive: Boolean(item.isActive),
    createdAt: item.createdAt,
    loansCount: item.loanStats?.loansCount || 0,
    contracted: item.loanStats?.totalContracted || 0,
    paid: item.loanStats?.totalPaid || 0,
    remaining: item.loanStats?.totalRemaining || 0,
});

const getTotals = (rows) =>
    rows.reduce(
        (totals, row) => ({
            loansCount: totals.loansCount + row.loansCount,
            contracted: totals.contracted + row.contracted,
            paid: totals.paid + row.paid,
            remaining: totals.remaining + row.remaining,
        }),
        { loansCount: 0, contracted: 0, paid: 0, remaining: 0 }
    );

const buildParams = (filters, page, limit) => {
    const params = { page, limit };

    Object.entries(filters).forEach(([key, value]) => {
        if (value.trim()) params[key] = value.trim();
    });

    return params;
};

const fetchPage = async (filters, page, limit) => {
    const { data } = await api.get("/reports/customers", {
        params: buildParams(filters, page, limit),
    });

    if (!data.success) {
        throw new Error(data.message || "فشل تحميل تقرير العملاء");
    }

    return data;
};

// كل الصفحات (للإجماليات والتصدير والطباعة)
const fetchAllRows = async (filters) => {
    const rows = [];
    let page = 1;
    let totalPages = 1;

    do {
        const result = await fetchPage(filters, page, 100);
        rows.push(...(result.data || []).map(toRow));
        totalPages = result.pagination?.totalPages || 1;
        page++;
    } while (page <= totalPages);

    return rows;
};

const showError = (error, fallback) => {
    console.error(error);
    showAlert({
        icon: "error",
        title: error.response?.data?.message || fallback,
    });
};

// ================= PAGE =================

const CustomersReport = () => {
    const { settings } = useSystemSettings();

    const [rows, setRows] = useState([]);
    const [services, setServices] = useState([]);
    const [totals, setTotals] = useState(null);
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalRecords: 0,
        limit: 20,
    });
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [printData, setPrintData] = useState(null);

    // الفلاتر المطبقة على النتائج المعروضة
    const appliedFilters = useRef(EMPTY_FILTERS);

    // ================= DATA =================

    const getServices = async () => {
        try {
            const { data } = await api.get("/service", {
                params: { page: 1, limit: 100 },
            });
            const list = Array.isArray(data)
                ? data
                : Array.isArray(data.data)
                  ? data.data
                  : data.data?.services || data.services || [];

            setServices(list);
        } catch (error) {
            console.error("Get Services Error:", error);
        }
    };

    const getReport = async (page = 1, nextFilters = appliedFilters.current) => {
        setLoading(true);

        try {
            const result = await fetchPage(nextFilters, page, pagination.limit);
            const pageRows = (result.data || []).map(toRow);
            const info = result.pagination || {};
            const totalPages = info.totalPages || 1;

            appliedFilters.current = { ...nextFilters };
            setRows(pageRows);
            setPagination({
                currentPage: info.page || page,
                totalPages,
                totalRecords: info.total ?? pageRows.length,
                limit: info.limit || pagination.limit,
            });

            // السيرفر لا يرجع إجماليات، فنحسبها من كل الصفحات
            try {
                setTotals(
                    getTotals(totalPages > 1 ? await fetchAllRows(nextFilters) : pageRows)
                );
            } catch (error) {
                setTotals(null);
                console.error("Totals Error:", error);
            }
        } catch (error) {
            showError(error, "حدث خطأ أثناء تحميل تقرير العملاء");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getServices();
        getReport(1);
    }, []);

    // ================= HANDLERS =================

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    const handleSearch = (e) => {
        e.preventDefault();

        if (filters.from && filters.to && filters.from > filters.to) {
            showAlert({
                icon: "warning",
                title: "تاريخ البداية يجب أن يكون قبل تاريخ النهاية",
            });
            return;
        }

        getReport(1, filters);
    };

    const handleReset = () => {
        setFilters(EMPTY_FILTERS);
        getReport(1, EMPTY_FILTERS);
    };

    // ================= EXCEL =================

    const exportExcel = async () => {
        setExporting(true);

        try {
            const allRows = await fetchAllRows(appliedFilters.current);

            if (!allRows.length) {
                showAlert({ icon: "warning", title: "لا توجد بيانات للتصدير" });
                return;
            }

            const worksheet = XLSX.utils.json_to_sheet(
                allRows.map((row, index) => ({
                    "م": index + 1,
                    "الاسم": row.name,
                    "الكود": row.code,
                    "النوع": row.type,
                    "رقم الموبايل": row.phone,
                    "الرقم القومي": row.nationalId,
                    "العنوان": row.address,
                    "النشاط": row.activity,
                    "الحالة": getStatus(row.isActive),
                    "تاريخ التسجيل": formatDate(row.createdAt),
                    "عدد القروض": row.loansCount,
                    "إجمالي التعاقد": row.contracted,
                    "المسدد": row.paid,
                    "المتبقي": row.remaining,
                }))
            );

            worksheet["!cols"] = [6, 26, 12, 10, 16, 18, 16, 22, 10, 14, 12, 16, 14, 14].map(
                (wch) => ({ wch })
            );

            const workbook = XLSX.utils.book_new();
            workbook.Workbook = { Views: [{ RTL: true }] };
            XLSX.utils.book_append_sheet(workbook, worksheet, "تقرير العملاء");
            XLSX.writeFile(workbook, "Customers_Report.xlsx");
        } catch (error) {
            showError(error, "حدث خطأ أثناء تصدير التقرير");
        } finally {
            setExporting(false);
        }
    };

    // ================= PRINT =================

    const printReport = async () => {
        setExporting(true);

        try {
            const applied = appliedFilters.current;
            const allRows = await fetchAllRows(applied);

            if (!allRows.length) {
                showAlert({ icon: "warning", title: "لا توجد بيانات للطباعة" });
                return;
            }

            const sum = getTotals(allRows);
            const service = services.find((item) => item._id === applied.serviceId);

            setPrintData({
                rows: allRows,
                totals: sum,
                issuedAt: new Date().toLocaleString("en-EG", {
                    dateStyle: "short",
                    timeStyle: "short",
                }),
                details: [
                    { label: "الخدمة", value: service?.name || "كل الخدمات" },
                    { label: "من تاريخ", value: applied.from ? formatDate(applied.from) : "البداية" },
                    { label: "إلى تاريخ", value: applied.to ? formatDate(applied.to) : "حتى تاريخه" },
                    { label: "عدد السجلات", value: allRows.length },
                    { label: "إجمالي التعاقد", value: formatMoney(sum.contracted) },
                    { label: "إجمالي المسدد", value: formatMoney(sum.paid) },
                    ...(applied.search.trim()
                        ? [{ label: "بحث", value: applied.search.trim() }]
                        : []),
                ],
            });
        } catch (error) {
            showError(error, "حدث خطأ أثناء تجهيز التقرير للطباعة");
        } finally {
            setExporting(false);
        }
    };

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

    const printColumns = [
        { label: "م", render: (_, index) => index + 1 },
        { label: "الاسم", render: (row) => row.name },
        { label: "الكود", render: (row) => row.code },
        { label: "النوع", render: (row) => row.type },
        { label: "الموبايل", render: (row) => row.phone },
        { label: "الرقم القومي", render: (row) => row.nationalId },
        { label: "النشاط", render: (row) => row.activity },
        { label: "القروض", render: (row) => row.loansCount },
        { label: "التعاقد", render: (row) => formatMoney(row.contracted) },
        { label: "المسدد", render: (row) => formatMoney(row.paid) },
        { label: "المتبقي", render: (row) => formatMoney(row.remaining) },
    ];

    // ================= UI =================

    const rowNumber = (index) =>
        (pagination.currentPage - 1) * pagination.limit + index + 1;

    const hasPendingFilters = Object.keys(EMPTY_FILTERS).some(
        (key) => filters[key] !== appliedFilters.current[key]
    );

    const card = "bg-white border border-gray-200 -sm";
    const control =
        "w-full min-w-0 h-11 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[color:var(--primary)] focus:ring-2 focus:ring-[color:var(--primary)]/20";
    const label = "block text-xs font-bold text-gray-600 mb-1.5";
    const button =
        "inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg text-sm font-bold transition disabled:opacity-50 disabled:cursor-not-allowed";
    const outlineButton = `${button} border border-gray-300 bg-white text-gray-700 hover:bg-gray-50`;
    const primaryButton = `${button} bg-[color:var(--primary)] text-white hover:opacity-90`;

    const badge = (isActive) => (
        <span
            className={`shrink-0 inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-bold ${
                isActive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
            }`}
        >
            {getStatus(isActive)}
        </span>
    );

    const money = (value) => (totals ? formatMoney(value) : "—");

    const stats = [
        { title: "عدد السجلات", value: pagination.totalRecords, Icon: Users, color: "text-[color:var(--primary)]" },
        { title: "إجمالي التعاقد", value: money(totals?.contracted), Icon: Wallet, color: "text-[color:var(--primary)]" },
        { title: "إجمالي المسدد", value: money(totals?.paid), Icon: CheckCircle, color: "text-green-700" },
        { title: "إجمالي المتبقي", value: money(totals?.remaining), Icon: Clock, color: "text-amber-700" },
    ];

    return (
        <div dir="rtl" className="w-full  mx-auto space-y-4 lg:space-y-5">

            {/* Header */}
            <header className={`${card} p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4`}>
                <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[color:var(--primary)]">
                        تقرير العملاء
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        بيانات العملاء والضامنين وموقف القروض
                    </p>
                </div>

                <div className="grid grid-cols-3 gap-2 md:flex md:shrink-0">
                    <button onClick={() => getReport(pagination.currentPage)} disabled={loading} className={outlineButton}>
                        <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
                        تحديث
                    </button>
                    <button onClick={exportExcel} disabled={exporting || loading} className={outlineButton}>
                        <FileSpreadsheet size={18} className="text-green-700" />
                        Excel
                    </button>
                    <button onClick={printReport} disabled={exporting || loading} className={primaryButton}>
                        <Printer size={18} />
                        طباعة
                    </button>
                </div>
            </header>

            {/* Filters */}
            <form onSubmit={handleSearch} className={`${card} p-4 sm:p-5`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[2fr_1.5fr_1fr_1fr_auto] gap-3 xl:items-end">
                    <div className="min-w-0">
                        <label htmlFor="search" className={label}>بحث</label>
                        <input id="search" name="search" value={filters.search} onChange={handleFilterChange} placeholder="الاسم أو الموبايل أو الكود" className={control} />
                    </div>
                    {/* <div className="min-w-0">
                        <label htmlFor="serviceId" className={label}>الخدمة</label>
                        <select id="serviceId" name="serviceId" value={filters.serviceId} onChange={handleFilterChange} className={control}>
                            <option value="">كل الخدمات</option>
                            {services.map((service) => (
                                <option key={service._id} value={service._id}>{service.name}</option>
                            ))}
                        </select>
                    </div> */}
                    <div className="min-w-0">
                        <label htmlFor="from" className={label}>من تاريخ</label>
                        <input id="from" type="date" name="from" value={filters.from} onChange={handleFilterChange} className={control} />
                    </div>
                    <div className="min-w-0">
                        <label htmlFor="to" className={label}>إلى تاريخ</label>
                        <input id="to" type="date" name="to" value={filters.to} min={filters.from || undefined} onChange={handleFilterChange} className={control} />
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:flex sm:justify-end xl:col-span-1">
                        <button type="submit" disabled={loading} className={primaryButton}>
                            <Search size={17} />
                            بحث
                        </button>
                        <button type="button" onClick={handleReset} disabled={loading} className={outlineButton}>
                            إعادة تعيين
                        </button>
                    </div>
                </div>
                {hasPendingFilters && !loading && (
                    <p className="mt-3 text-xs font-bold text-amber-700">
                        غيرت الفلاتر، اضغط "بحث" لتطبيقها.
                    </p>
                )}
            </form>

            {/* Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {stats.map(({ title, value, Icon, color }) => (
                    <div key={title} className={`${card} p-4 flex items-center justify-between gap-3`}>
                        <div className="min-w-0">
                            <p className="text-xs text-gray-500">{title}</p>
                            <p className={`text-lg sm:text-xl font-extrabold mt-1 tabular-nums break-words ${color}`}>{value}</p>
                        </div>
                        <Icon size={22} className={`shrink-0 ${color}`} />
                    </div>
                ))}
            </div>

            {/* Results */}
            <section className={`${card} overflow-hidden`} aria-busy={loading}>
                <h2 className="px-4 sm:px-5 py-3.5 border-b border-gray-200 font-bold text-[color:var(--primary)]">
                    بيانات العملاء
                </h2>

                {loading && rows.length === 0 ? (
                    <div className="py-14 text-center text-gray-400">
                        <RefreshCw size={30} className="animate-spin mx-auto mb-3" />
                        جاري تحميل البيانات...
                    </div>
                ) : rows.length === 0 ? (
                    <div className="py-14 text-center text-gray-400">
                        <Users size={36} className="mx-auto mb-3" />
                        لا توجد بيانات لعرضها
                    </div>
                ) : (
                    <div className={loading ? "opacity-50" : ""}>
                        {/* كروت للموبايل والتابلت */}
                        <ul className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-gray-50">
                            {rows.map((row, index) => (
                                <li key={row.id} className="min-w-0 bg-white border border-gray-200 rounded-lg p-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="font-bold text-[color:var(--primary)] break-words">
                                                {rowNumber(index)}. {row.name}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {row.type} · كود {row.code}
                                            </p>
                                        </div>
                                        {badge(row.isActive)}
                                    </div>

                                    <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                                        {[
                                            ["الموبايل", row.phone],
                                            ["الرقم القومي", row.nationalId],
                                            ["العنوان", row.address],
                                            ["النشاط", row.activity],
                                            ["تاريخ التسجيل", formatDate(row.createdAt)],
                                            ["عدد القروض", row.loansCount],
                                        ].map(([term, value]) => (
                                            <div key={term} className="min-w-0">
                                                <dt className="text-[11px] text-gray-500">{term}</dt>
                                                <dd className="font-medium text-gray-800 break-words">{value}</dd>
                                            </div>
                                        ))}
                                    </dl>

                                    <dl className="mt-3 border-t border-gray-200 pt-3 space-y-1.5 text-sm">
                                        {[
                                            ["إجمالي التعاقد", row.contracted, "text-gray-800"],
                                            ["المسدد", row.paid, "text-green-700"],
                                            ["المتبقي", row.remaining, "text-amber-700"],
                                        ].map(([term, value, color]) => (
                                            <div key={term} className="flex justify-between gap-3">
                                                <dt className="text-gray-500">{term}</dt>
                                                <dd className={`font-bold tabular-nums ${color}`}>{formatMoney(value)}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </li>
                            ))}
                        </ul>

                        {/* جدول للشاشات الكبيرة */}
                        <div className="hidden lg:block overflow-x-auto">
                            <table className="w-full text-sm text-right">
                                <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-600">
                                    <tr>
                                        {["م", "الاسم", "التواصل", "النشاط / العنوان", "القروض", "التعاقد", "المسدد", "المتبقي", "الحالة"].map((heading) => (
                                            <th key={heading} className="px-3 py-3 font-bold">{heading}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {rows.map((row, index) => (
                                        <tr key={row.id} className="even:bg-gray-50/60 hover:bg-gray-100">
                                            <td className="px-3 py-3 text-gray-500">{rowNumber(index)}</td>
                                            <td className="px-3 py-3">
                                                <p className="font-bold text-[color:var(--primary)]">{row.name}</p>
                                                <p className="text-xs text-gray-500">{row.type} · كود {row.code}</p>
                                            </td>
                                            <td className="px-3 py-3">
                                                <p><bdi dir="ltr">{row.phone}</bdi></p>
                                                <p className="text-xs text-gray-500">{row.nationalId}</p>
                                            </td>
                                            <td className="px-3 py-3">
                                                <p>{row.activity}</p>
                                                <p className="text-xs text-gray-500">{row.address}</p>
                                            </td>
                                            <td className="px-3 py-3">{row.loansCount}</td>
                                            <td className="px-3 py-3 whitespace-nowrap tabular-nums">{formatMoney(row.contracted)}</td>
                                            <td className="px-3 py-3 whitespace-nowrap tabular-nums text-green-700 font-bold">{formatMoney(row.paid)}</td>
                                            <td className="px-3 py-3 whitespace-nowrap tabular-nums text-amber-700 font-bold">{formatMoney(row.remaining)}</td>
                                            <td className="px-3 py-3">{badge(row.isActive)}</td>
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
                        <button type="button" onClick={() => getReport(pagination.currentPage - 1)} disabled={loading || pagination.currentPage <= 1} className={outlineButton}>
                            <ChevronRight size={18} />
                            السابق
                        </button>
                        <button type="button" onClick={() => getReport(pagination.currentPage + 1)} disabled={loading || pagination.currentPage >= pagination.totalPages} className={outlineButton}>
                            التالي
                            <ChevronLeft size={18} />
                        </button>
                    </div>
                </div>
            </section>

            {printData && (
                <OfficialReport
                    settings={settings}
                    title="تقرير العملاء"
                    issuedAt={printData.issuedAt}
                    details={printData.details}
                    columns={printColumns}
                    rows={printData.rows}
                    totalLabel="إجمالي المبالغ المتبقية"
                    totalValue={formatMoney(printData.totals.remaining)}
                />
            )}
        </div>
    );
};

export default CustomersReport;