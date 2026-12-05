import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
    Wallet,
    CheckCircle,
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

// ⚠️ تأكد إن ده مسار تقرير القروض المنصرفه في الباك إند
const ENDPOINT = "/reports/disbursed-loans";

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

const EMPTY_FILTERS = {
    from: "",
    to: "",
    serviceId: "",
};

const formatMoney = (value) =>
    `${Number(value || 0).toLocaleString("en-EG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })} ج.م`;

const formatDate = (value) =>
    value ? new Date(value).toLocaleDateString("en-EG") : "-";

const fetchPage = async (filters, page, limit) => {
    const params = { page, limit };

    if (filters.from) params.from = filters.from;
    if (filters.to) params.to = filters.to;
    if (filters.serviceId) params.serviceId = filters.serviceId;

    const { data } = await api.get(ENDPOINT, { params });

    if (!data.success) {
        throw new Error(data.message || "فشل تحميل التقرير");
    }

    return data;
};

// كل الصفحات (للتصدير والطباعة)
const fetchAllRows = async (filters) => {
    const rows = [];
    let page = 1;
    let totalPages = 1;

    do {
        const result = await fetchPage(filters, page, 100);
        rows.push(...(result.data || []));
        totalPages = result.pagination?.totalPages || 1;
        page++;
    } while (page <= totalPages);

    return rows;
};

const sumAmounts = (rows) =>
    rows.reduce((total, row) => total + Number(row.amount || 0), 0);

const showError = (error, fallback) => {
    console.error(error);
    showAlert({
        icon: "error",
        title: error.response?.data?.message || fallback,
    });
};

// ================= PAGE =================

const DisbursedLoansReport = () => {
    const { settings } = useSystemSettings();

    const [serviceSearch, setServiceSearch] = useState("");
const [serviceSearchResults, setServiceSearchResults] = useState([]);
const [serviceSearchLoading, setServiceSearchLoading] = useState(false);
const [showServiceOptions, setShowServiceOptions] = useState(false);
const [selectedServiceName, setSelectedServiceName] = useState("");

const appliedServiceName = useRef("كل الخدمات");
    const [rows, setRows] = useState([]);
    const [summary, setSummary] = useState({ totalRecords: 0, totalCompletedAmount: 0 });
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalRecords: 0,
        limit: 20,
    });
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [printData, setPrintData] = useState(null);

    // الفلاتر المطبقة على النتائج المعروضة
    const appliedFilters = useRef(EMPTY_FILTERS);

   const getReport = async (
    page = 1,
    nextFilters = appliedFilters.current,
    serviceNameForReport = appliedServiceName.current
) => {
        setLoading(true);

        try {
            const result = await fetchPage(nextFilters, page, pagination.limit);
            appliedServiceName.current = serviceNameForReport;
            appliedFilters.current = { ...nextFilters };
            setRows(result.data || []);
            setSummary({
                totalRecords: result.summary?.totalRecords || 0,
                totalCompletedAmount: result.summary?.totalCompletedAmount || 0,
            });
            setPagination((previous) => ({ ...previous, ...result.pagination }));
        } catch (error) {
            showError(error, "حدث خطأ أثناء تحميل التقرير");
        } finally {
            setLoading(false);
        }
    };

//     useEffect(() => {
//     const fetchServices = async () => {
//         try {
//             const response = await api.get("/service");

//             const result = response.data?.data;

//             setServices(
//                 Array.isArray(result)
//                     ? result
//                     : result?.services || response.data?.services || []
//             );
//         } catch (error) {
//             showError(error, "حدث خطأ أثناء تحميل الخدمات");
//         }
//     };

//     fetchServices();
// }, []);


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

    useEffect(() => {
        getReport(1);
    }, []);

// ================= FILTER HANDLERS =================

const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((previous) => ({
        ...previous,
        [name]: value,
    }));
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

    getReport(
        1,
        filters,
        selectedServiceName || "كل الخدمات"
    );

    setShowServiceOptions(false);
};

const handleReset = () => {
    setFilters(EMPTY_FILTERS);

    setServiceSearch("");
    setSelectedServiceName("");
    setServiceSearchResults([]);
    setShowServiceOptions(false);

    getReport(1, EMPTY_FILTERS, "كل الخدمات");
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

            const excelRows = allRows.map((row, index) => ({
                "م": index + 1,
                "اسم العميل": row.customerName || "-",
                "رقم الموبايل": row.customerPhone || "-",
                "مبلغ القرض": Number(row.amount || 0),
                "المدة (شهر)": row.duration || 0,
                "تاريخ الإغلاق": formatDate(row.closingDate),
                " حاله القرض": (row.status),
                 "الخدمة": (row.service),

            }));

            excelRows.push({
                "م": "",
                "اسم العميل": "",
                "رقم الموبايل": "الإجمالي",
                "مبلغ القرض": sumAmounts(allRows),
                "المدة (شهر)": "",
                "تاريخ الإغلاق": "",
                "حاله القرض": "",
            });

            const worksheet = XLSX.utils.json_to_sheet(excelRows);
            worksheet["!cols"] = [6, 28, 18, 18, 14, 18 ,16].map((wch) => ({ wch }));

            const workbook = XLSX.utils.book_new();
            workbook.Workbook = { Views: [{ RTL: true }] };
            XLSX.utils.book_append_sheet(workbook, worksheet, "القروض المنصرفه");
            XLSX.writeFile(workbook, "Completed_Loans_Report.xlsx");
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

            const total = sumAmounts(allRows);

            setPrintData({
                rows: allRows,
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
                    { label: "من تاريخ", value: applied.from ? formatDate(applied.from) : "البداية" },
                    { label: "إلى تاريخ", value: applied.to ? formatDate(applied.to) : "حتى تاريخه" },
                    { label: "عدد القروض المنصرفه", value: allRows.length },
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
        { label: "اسم العميل", render: (row) => row.customerName || "-" },
        { label: "رقم الموبايل", render: (row) => row.customerPhone || "-" },
        { label: "المدة", render: (row) => `${row.duration || 0} شهر` },
        { label: "تاريخ الإغلاق", render: (row) => formatDate(row.closingDate) },
        { label: " حاله القرض", render: (row) => ((row.status)) },
        { label: "الخدمة", render: (row) => (row.service) },

         
        { label: "مبلغ القرض", render: (row) => formatMoney(row.amount) },
    ];

    // ================= UI =================

    const rowNumber = (index) =>
        (pagination.currentPage - 1) * pagination.limit + index + 1;
const hasPendingFilters =
    filters.from !== appliedFilters.current.from ||
    filters.to !== appliedFilters.current.to ||
    filters.serviceId !== appliedFilters.current.serviceId;

    const card = "bg-white border border-gray-200 ";
    const control =
        "w-full min-w-0 h-11 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[color:var(--primary)] focus:ring-2 focus:ring-[color:var(--primary)]/20";
    const label = "block text-xs font-bold text-gray-600 mb-1.5";
    const button =
        "inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg text-sm font-bold transition disabled:opacity-50 disabled:cursor-not-allowed";
    const outlineButton = `${button} border border-gray-300 bg-white text-gray-700 hover:bg-gray-50`;
    const primaryButton = `${button} bg-[color:var(--primary)] text-white hover:opacity-90`;

    return (
        <div dir="rtl" className="w-full  mx-auto space-y-4 lg:space-y-5">

            {/* Header */}
            <header className={`${card}  p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4`}>
                <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[color:var(--primary)]">
                        تقرير القروض المنصرفه
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        القروض التي تم سدادها وإغلاقها
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-2 md:flex md:shrink-0">
                    <button onClick={exportExcel} disabled={exporting || loading} className={outlineButton}>
                        <FileSpreadsheet size={18} className="text-green-700" />
                        تصدير Excel
                    </button>
                    <button onClick={printReport} disabled={exporting || loading} className={primaryButton}>
                        <Printer size={18} />
                        طباعة / PDF
                    </button>
                </div>
            </header>

            {/* Filters */}
            <form onSubmit={handleSearch} className={`${card} p-4 sm:p-5`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] gap-3 lg:items-end">
                   {/* Service */}
{/* Service Search */}

<div className="min-w-0 relative">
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

                setFilters((previous) => ({
                    ...previous,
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

                    setFilters((previous) => ({
                        ...previous,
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
                        setFilters((previous) => ({
                            ...previous,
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
                                        setFilters((previous) => ({
                                            ...previous,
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
                        <label htmlFor="from" className={label}>من تاريخ</label>
                        <input id="from" type="date" name="from" value={filters.from} onChange={handleFilterChange} className={control} />
                    </div>
                    <div className="min-w-0">
                        <label htmlFor="to" className={label}>إلى تاريخ</label>
                        <input id="to" type="date" name="to" value={filters.to} min={filters.from || undefined} onChange={handleFilterChange} className={control} />
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:flex sm:justify-end lg:col-span-1">
                        <button type="submit" disabled={loading} className={primaryButton}>
                            <Search size={17} />
                            بحث
                        </button>
                        <button type="button" onClick={handleReset} disabled={loading} className={outlineButton}>
                            <RefreshCw size={16} />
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                    { title: "إجمالي مبالغ القروض المنصرفه", value: formatMoney(summary.totalCompletedAmount), Icon: Wallet },
                    { title: "عدد القروض المنصرفه", value: summary.totalRecords, Icon: CheckCircle },
                ].map(({ title, value, Icon }) => (
                    <div key={title} className={`${card} p-4 flex items-center justify-between gap-3`}>
                        <div className="min-w-0">
                            <p className="text-xs sm:text-sm text-gray-500">{title}</p>
                            <p className="text-xl sm:text-2xl font-extrabold mt-1 tabular-nums break-words text-[color:var(--primary)]">{value}</p>
                        </div>
                        <Icon size={24} className="shrink-0 text-green-700" />
                    </div>
                ))}
            </div>

            {/* Results */}
            <section className={`${card} overflow-hidden`} aria-busy={loading}>
                <h2 className="px-4 sm:px-5 py-3.5 border-b border-gray-200 font-bold text-[color:var(--primary)]">
                    سجل القروض المنصرفه
                </h2>

                {rows.length === 0 ? (
                    <p className="py-14 text-center text-gray-400 font-bold text-sm">
                        {loading ? "جاري تحميل البيانات..." : "لا توجد قروض منتهية في الفترة المحددة"}
                    </p>
                ) : (
                    <div className={loading ? "opacity-50" : ""}>
                        {/* كروت للموبايل */}
                        <ul className="md:hidden p-3 space-y-3 bg-gray-50">
                            {rows.map((row, index) => (
                                <li key={row.loanId} className="bg-white border border-gray-200 rounded-lg p-4">
                                    <p className="font-bold text-[color:var(--primary)] break-words">
                                        {rowNumber(index)}. {row.customerName || "-"}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        <bdi dir="ltr">{row.customerPhone || "-"}</bdi>
                                    </p>
                                    <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                                        {[
                                            ["مبلغ القرض", formatMoney(row.amount)],
                                            ["المدة", `${row.duration || 0} شهر`],
                                            [ " حاله القرض", (row.status)],
                                             ["الخدمة", (row.service)],
                                        ].map(([term, value]) => (
                                            <div key={term} className="min-w-0">
                                                <dt className="text-[11px] text-gray-500">{term}</dt>
                                                <dd className="font-medium text-gray-800 break-words">{value}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </li>
                            ))}
                        </ul>

                        {/* جدول للشاشات الأكبر */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-sm text-right">
                                <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-600">
                                    <tr>
                                        {["م", "اسم العميل", "رقم الموبايل", "مبلغ القرض", "المدة", "تاريخ الإغلاق" , " حاله القرض" , "الخدمة",].map((heading) => (
                                            <th key={heading} className="px-4 py-3 font-bold">{heading}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {rows.map((row, index) => (
                                        <tr key={row.loanId} className="even:bg-gray-50/60 hover:bg-gray-100">
                                            <td className="px-4 py-3 text-gray-500">{rowNumber(index)}</td>
                                            <td className="px-4 py-3 font-bold text-[color:var(--primary)]">{row.customerName || "-"}</td>
                                            <td className="px-4 py-3"><bdi dir="ltr">{row.customerPhone || "-"}</bdi></td>
                                            <td className="px-4 py-3 whitespace-nowrap tabular-nums font-bold text-green-700">{formatMoney(row.amount)}</td>
                                            <td className="px-4 py-3">{row.duration || 0} شهر</td>
                                            <td className="px-4 py-3">{formatDate(row.closingDate)}</td>
                                            <td className="px-4 py-3">{(row.status)}</td>
                                            <td className="px-4 py-3 font-medium text-gray-700">
    {(row.service)}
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
                        صفحة {pagination.currentPage} من {pagination.totalPages || 1}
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
                    title="تقرير القروض المنصرفه"
                    issuedAt={printData.issuedAt}
                    details={printData.details}
                    columns={printColumns}
                    rows={printData.rows}
                    totalLabel="إجمالي مبالغ القروض المنصرفه"
                    totalValue={formatMoney(printData.total)}
                />
            )}
        </div>
    );
};

export default DisbursedLoansReport;
