
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    Landmark,
    Search,
    Filter,
    RefreshCw,
    FileSpreadsheet,
    Printer,
    ChevronRight,
    ChevronLeft,
    Calendar,
    ArrowDownCircle,
    ArrowUpCircle,
    HandCoins,
    X,
} from "lucide-react";
import * as XLSX from "xlsx";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useSystemSettings } from "../../context/shareInfo";

const ServiceTransactions = () => {
    const { settings } = useSystemSettings();

    // ================= STATES =================

    const [serviceSearch, setServiceSearch] = useState("");
const [showServiceOptions, setShowServiceOptions] = useState(false);
   const [serviceSearchResults, setServiceSearchResults] = useState([]);
const [serviceSearchLoading, setServiceSearchLoading] = useState(false);
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({
        totalDeposits: 0,
        totalWithdrawals: 0,
        totalDisbursedLoans: 0,
        totalRecords: 0,
    });

    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);

    const [filters, setFilters] = useState({
        serviceId: "",
        type: "",
        from: "",
        to: "",
    });

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalRecords: 0,
        limit: 10,
    });

    const [printData, setPrintData] = useState(null);

    // ================= HELPERS =================

    const formatMoney = (value) => {
        return new Intl.NumberFormat("en-EG", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Number(value) || 0);
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-GB", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        });
    };

    const getTypeLabel = (type) => {
        switch (type) {
            case "deposit":
                return "إضافة رصيد";
            case "withdraw":
                return "سحب رصيد";
            case "loan_disbursement":
                return "صرف قرض";
            case "opening_balance":
                 return "رصيد افتتاحي"

            default:
                return "غير معروف";
        }
    };

    const getTypeStyle = (type) => {
        switch (type) {
            case "deposit":
                return "bg-green-50 text-green-700 border-green-200";
            case "withdraw":
                return "bg-red-50 text-red-700 border-red-200";
            case "loan_disbursement":
                return "bg-blue-50 text-blue-700 border-blue-200";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200";
        }
    };

    // ================= GET SERVICES =================



    // ================= GET REPORT =================

    const getReport = async (page = 1, customFilters = filters) => {
        try {
            setLoading(true);

            const params = {
                page,
                limit: pagination.limit,
            };

            Object.entries(customFilters).forEach(([key, value]) => {
                if (value) params[key] = value;
            });

            const response = await api.get("/reports/service-transactions", {
                params,
            });

            const result = response.data;

            setTransactions(result.data || []);

            setSummary({
                totalDeposits: result.summary?.totalDeposits || 0,
                totalWithdrawals: result.summary?.totalWithdrawals || 0,
                totalDisbursedLoans: result.summary?.totalDisbursedLoans || 0,
                totalRecords: result.summary?.totalRecords || 0,
            });

            setPagination((prev) => ({
                ...prev,
                currentPage: result.pagination?.currentPage || 1,
                totalPages: result.pagination?.totalPages || 1,
                totalRecords: result.pagination?.totalRecords || 0,
            }));
        } catch (error) {
            console.error("Get Service Transactions Error:", error);

            showAlert(
                "خطأ",
                error.response?.data?.message || "فشل تحميل تقرير حركات الخدمات",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    // ================= EFFECT =================

    useEffect(() => {
       
        getReport(1);
    }, []);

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
                Array.isArray(result) ? result : []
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

    // ================= FILTERS =================

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const applyFilters = () => {
        getReport(1, filters);
    };

const resetFilters = () => {
    const emptyFilters = {
        serviceId: "",
        type: "",
        from: "",
        to: "",
    };

    setFilters(emptyFilters);
    setServiceSearch("");
    setShowServiceOptions(false);
    setServiceSearchResults([]);

    getReport(1, emptyFilters);
};

    // ================= PAGINATION =================

    const changePage = (page) => {
        if (page < 1 || page > pagination.totalPages) return;

        getReport(page);
    };

    // ================= EXPORT EXCEL =================

    const exportExcel = async () => {
        try {
            setExporting(true);

            const params = {
                page: 1,
                limit: 100,
                ...Object.fromEntries(
                    Object.entries(filters).filter(([_, value]) => value)
                ),
            };

            let allTransactions = [];
            let currentPage = 1;
            let totalPages = 1;

            do {
                const response = await api.get("/reports/service-transactions", {
                    params: {
                        ...params,
                        page: currentPage,
                    },
                });

                allTransactions = [
                    ...allTransactions,
                    ...(response.data.data || []),
                ];

                totalPages = response.data.pagination?.totalPages || 1;
                currentPage++;
            } while (currentPage <= totalPages);

            const excelData = allTransactions.map((item, index) => ({
                "م": index + 1,
                "اسم الخدمة": item.serviceName || "-",
                "كود الخدمة": item.serviceCode || "-",
                "نوع الحركة": getTypeLabel(item.type),
                "المبلغ": Number(item.amount) || 0,
                "رقم القرض": item.loanNumber || "-",
                "المصدر": item.source === "loan" ? "قرض" : "يدوي",
                "التاريخ": formatDate(item.date),
                "ملاحظات": item.note || "-",
            }));

            const worksheet = XLSX.utils.json_to_sheet(excelData);
            const workbook = XLSX.utils.book_new();

            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                "حركات الخدمات"
            );

            XLSX.writeFile(
                workbook,
                `Service_Transactions_${new Date().toISOString().slice(0, 10)}.xlsx`
            );
        } catch (error) {
            console.error("Export Error:", error);
            showAlert("خطأ", "فشل تصدير التقرير", "error");
        } finally {
            setExporting(false);
        }
    };

    // ================= PRINT =================

    const handlePrint = async () => {
        try {
            setLoading(true);

            const params = {
                page: 1,
                limit: 100,
                ...Object.fromEntries(
                    Object.entries(filters).filter(([_, value]) => value)
                ),
            };

            let allTransactions = [];
            let currentPage = 1;
            let totalPages = 1;
            let reportSummary = summary;

            do {
                const response = await api.get("/reports/service-transactions", {
                    params: {
                        ...params,
                        page: currentPage,
                    },
                });

                allTransactions = [
                    ...allTransactions,
                    ...(response.data.data || []),
                ];

                reportSummary = response.data.summary || reportSummary;
                totalPages = response.data.pagination?.totalPages || 1;
                currentPage++;
            } while (currentPage <= totalPages);

            setPrintData({
                transactions: allTransactions,
                summary: reportSummary,
                date: new Date(),
            });
        } catch (error) {
            console.error("Print Error:", error);
            showAlert("خطأ", "فشل تجهيز التقرير للطباعة", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!printData) return;

        const timer = setTimeout(() => {
            window.print();
            setPrintData(null);
        }, 300);

        return () => clearTimeout(timer);
    }, [printData]);

    // ================= PRINT COMPONENT =================

    const OfficialReport = () => {
        if (!printData) return null;

        return createPortal(
            <div className="service-transactions-print hidden print:block" dir="rtl">
                <div className="text-center border-b-2 border-black pb-4 mb-5">
                    <h1 className="text-2xl font-bold mb-2">
                        تقرير حركات الخدمات
                    </h1>

                    <p className="text-sm">
                        تاريخ استخراج التقرير:{" "}
                        {formatDate(printData.date)}
                    </p>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-5 text-center">
                    <div className="border border-black p-3">
                        <p className="font-bold">إجمالي الإضافات</p>
                        <p>{formatMoney(printData.summary.totalDeposits)}</p>
                    </div>

                    <div className="border border-black p-3">
                        <p className="font-bold">إجمالي السحوبات</p>
                        <p>{formatMoney(printData.summary.totalWithdrawals)}</p>
                    </div>

                    <div className="border border-black p-3">
                        <p className="font-bold">إجمالي القروض المصروفة</p>
                        <p>{formatMoney(printData.summary.totalDisbursedLoans)}</p>
                    </div>
                </div>

                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="bg-gray-100">
                            {[
                                "م",
                                "الخدمة",
                                "نوع الحركة",
                                "المبلغ",
                                "رقم القرض",
                                "التاريخ",
                                "ملاحظات",
                            ].map((heading) => (
                                <th
                                    key={heading}
                                    className="border border-black p-2"
                                >
                                    {heading}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {printData.transactions.map((item, index) => (
                            <tr key={item.transactionId || index}>
                                <td className="border border-black p-2 text-center">
                                    {index + 1}
                                </td>

                                <td className="border border-black p-2">
                                    {item.serviceName || "-"}
                                </td>

                                <td className="border border-black p-2">
                                    {getTypeLabel(item.type)}
                                </td>

                                <td className="border border-black p-2 text-center">
                                    {formatMoney(item.amount)}
                                </td>

                                <td className="border border-black p-2 text-center">
                                    {item.loanNumber || "-"}
                                </td>

                                <td className="border border-black p-2 text-center">
                                    {formatDate(item.date)}
                                </td>

                                <td className="border border-black p-2">
                                    {item.note || "-"}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="mt-6 flex justify-between text-sm">
                    <span>عدد الحركات: {printData.transactions.length}</span>
                    <span>توقيع المسؤول: ........................</span>
                </div>
            </div>,
            document.body
        );
    };

    // ================= UI =================

    return (
        <>
            <style>
                {`
                    @media print {
                        @page {
                            size: A4 landscape;
                            margin: 10mm;
                        }

                        body * {
                            visibility: hidden !important;
                        }

                        .service-transactions-print,
                        .service-transactions-print * {
                            visibility: visible !important;
                        }

                        .service-transactions-print {
                            display: block !important;
                            position: absolute;
                            top: 0;
                            right: 0;
                            width: 100%;
                            background: white;
                            color: black;
                            font-family: Arial, sans-serif;
                        }

                        .service-transactions-print tr {
                            page-break-inside: avoid;
                        }

                        .service-transactions-print table {
                            page-break-inside: auto;
                        }
                    }
                `}
            </style>

            <div className="p-4 md:p-6 space-y-6" dir="rtl">

                {/* HEADER */}

                <div className="flex flex-col md:flex-row md:items-center md:justify-between  gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--primary)]">
                            تقرير حركات الخدمات
                        </h1>

                        <p className="text-gray-500 text-sm mt-1">
                            متابعة إضافات وسحوبات أرصدة الخدمات والقروض المصروفة
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => getReport(1)}
                            disabled={loading}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50"
                        >
                            <RefreshCw size={17} />
                            تحديث
                        </button>

                        <button
                            onClick={exportExcel}
                            disabled={exporting || loading}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                        >
                            <FileSpreadsheet size={17} />
                            {exporting ? "جاري التصدير..." : "Excel"}
                        </button>

                        <button
                            onClick={handlePrint}
                            disabled={loading}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--primary)] text-white hover:opacity-90"
                        >
                            <Printer size={17} />
                            طباعة
                        </button>
                    </div>
                </div>

                {/* SUMMARY CARDS */}

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                    <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    إجمالي الإضافات
                                </p>

                                <h2 className="text-xl font-bold text-green-700 mt-2">
                                    {formatMoney(summary.totalDeposits)}
                                </h2>
                            </div>

                            <div className="bg-green-50 text-green-700 p-3 rounded-lg">
                                <TrendingUp size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    إجمالي السحوبات
                                </p>

                                <h2 className="text-xl font-bold text-red-600 mt-2">
                                    {formatMoney(summary.totalWithdrawals)}
                                </h2>
                            </div>

                            <div className="bg-red-50 text-red-600 p-3 rounded-lg">
                                <TrendingDown size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    إجمالي القروض المصروفة
                                </p>

                                <h2 className="text-xl font-bold text-blue-700 mt-2">
                                    {formatMoney(summary.totalDisbursedLoans)}
                                </h2>
                            </div>

                            <div className="bg-blue-50 text-blue-700 p-3 rounded-lg">
                                <HandCoins size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    إجمالي الحركات
                                </p>

                                <h2 className="text-xl font-bold text-[var(--primary)] mt-2">
                                    {summary.totalRecords}
                                </h2>
                            </div>

                            <div className="bg-blue-50 text-[var(--primary)] p-3 rounded-lg">
                                <Wallet size={23} />
                            </div>
                        </div>
                    </div>

                </div>

                {/* FILTERS */}

                <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <Filter size={19} className="text-[var(--primary)]" />

                        <h3 className="font-bold text-gray-800">
                            تصفية التقرير
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">


<div className="relative">
    <label className="block text-sm text-gray-600 mb-2">
        الخدمة
    </label>

    <input
        type="text"
        value={serviceSearch}
        onChange={(e) => {
            setServiceSearch(e.target.value);
            setShowServiceOptions(true);
            handleFilterChange("serviceId", "");
        }}
        onFocus={() => setShowServiceOptions(true)}
        placeholder="ابحث عن الخدمة..."
        className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:border-[var(--primary)]"
    />

    {filters.serviceId && (
        <button
            type="button"
            onClick={() => {
                handleFilterChange("serviceId", "");
                setServiceSearch("");
                setShowServiceOptions(false);
                setServiceSearchResults([]);
            }}
            className="absolute left-3 top-[42px] text-gray-400 hover:text-red-500"
        >
            <X size={18} />
        </button>
    )}

    {showServiceOptions && (
        <div className="absolute z-50 mt-1 w-full max-h-56 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">

            {serviceSearchLoading ? (
                <div className="p-4 text-center text-sm text-gray-500">
                    جاري البحث...
                </div>
            ) : (
                <>
                    <button
                        type="button"
                        onClick={() => {
                            handleFilterChange("serviceId", "");
                            setServiceSearch("");
                            setShowServiceOptions(false);
                            setServiceSearchResults([]);
                        }}
                        className="w-full p-3 text-right text-sm text-gray-600 hover:bg-gray-50"
                    >
                        كل الخدمات
                    </button>

                    {serviceSearchResults.map((service) => (
                        <button
                            key={service._id}
                            type="button"
                            onClick={() => {
                                handleFilterChange(
                                    "serviceId",
                                    service._id
                                );

                                setServiceSearch(service.name);
                                setShowServiceOptions(false);
                            }}
                            className="w-full p-3 text-right text-sm hover:bg-gray-50"
                        >
                            {service.name}
                        </button>
                    ))}

                    {serviceSearchResults.length === 0 && (
                        <p className="p-3 text-center text-sm text-gray-400">
                            لا توجد خدمات مطابقة
                        </p>
                    )}
                </>
            )}
        </div>
    )}
</div>



                        <div>
                            <label className="block text-sm text-gray-600 mb-2">
                                نوع الحركة
                            </label>

                            <select
                                value={filters.type}
                                onChange={(e) =>
                                    handleFilterChange("type", e.target.value)
                                }
                                className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:border-[var(--primary)]"
                            >
                                <option value="">كل الحركات</option>
                                <option value="deposit">إضافة رصيد</option>
                                <option value="withdraw">سحب رصيد</option>
                                <option value="loan_disbursement">صرف قرض</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm text-gray-600 mb-2">
                                من تاريخ
                            </label>

                            <input
                                type="date"
                                value={filters.from}
                                onChange={(e) =>
                                    handleFilterChange("from", e.target.value)
                                }
                                className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:border-[var(--primary)]"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-600 mb-2">
                                إلى تاريخ
                            </label>

                            <input
                                type="date"
                                value={filters.to}
                                onChange={(e) =>
                                    handleFilterChange("to", e.target.value)
                                }
                                className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:border-[var(--primary)]"
                            />
                        </div>

                    </div>

                    <div className="flex flex-wrap gap-2 mt-5">
                        <button
                            onClick={applyFilters}
                            disabled={loading}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--primary)] text-white hover:opacity-90"
                        >
                            <Search size={17} />
                            تطبيق الفلتر
                        </button>

                        <button
                            onClick={resetFilters}
                            disabled={loading}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
                        >
                            <X size={17} />
                            إعادة تعيين
                        </button>
                    </div>
                </div>

                {/* TABLE */}

                <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">

                    <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800">
                            تفاصيل حركات الخدمات
                        </h3>

                        <span className="text-sm text-gray-500">
                            عدد النتائج: {pagination.totalRecords}
                        </span>
                    </div>

                    {loading ? (
                        <div className="py-16 text-center text-gray-500">
                            جاري تحميل البيانات...
                        </div>
                    ) : transactions.length === 0 ? (
                        <div className="py-16 text-center text-gray-500">
                            لا توجد حركات لعرضها
                        </div>
                    ) : (
                        <>
                            {/* MOBILE CARDS */}

                            <div className="md:hidden divide-y divide-gray-100">
                                {transactions.map((item, index) => (
                                    <div
                                        key={item.transactionId || index}
                                        className="p-4 space-y-3"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <p className="font-bold text-gray-800">
                                                    {item.serviceName || "-"}
                                                </p>

                                                <p className="text-xs text-gray-500 mt-1">
                                                    {item.serviceCode || "-"}
                                                </p>
                                            </div>

                                            <span
                                                className={`text-xs px-3 py-1.5 rounded-md border ${getTypeStyle(item.type)}`}
                                            >
                                                {getTypeLabel(item.type)}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 text-sm">
                                            <div>
                                                <p className="text-gray-500">
                                                    المبلغ
                                                </p>

                                                <p className="font-bold mt-1">
                                                    {formatMoney(item.amount)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-500">
                                                    التاريخ
                                                </p>

                                                <p className="font-medium mt-1">
                                                    {formatDate(item.date)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-500">
                                                    رقم القرض
                                                </p>

                                                <p className="font-medium mt-1">
                                                    {item.loanNumber || "-"}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-500">
                                                    المصدر
                                                </p>

                                                <p className="font-medium mt-1">
                                                    {item.source === "loan"
                                                        ? "قرض"
                                                        : item.source === "loan_payment"
                                                            ? "سداد قرض"
                                                            : "يدوي"}
                                                </p>
                                            </div>
                                        </div>

                                        {item.note && (
                                            <p className="text-sm text-gray-500 border-t pt-2">
                                                {item.note}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* DESKTOP TABLE */}

                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full text-sm text-right">
                                    <thead className="bg-gray-50 text-gray-600">
                                        <tr>
                                            <th className="p-4 font-semibold">م</th>
                                            <th className="p-4 font-semibold">الخدمة</th>
                                            <th className="p-4 font-semibold">نوع الحركة</th>
                                            <th className="p-4 font-semibold">المبلغ</th>
                                            <th className="p-4 font-semibold">رقم القرض</th>
                                            <th className="p-4 font-semibold">المصدر</th>
                                            <th className="p-4 font-semibold">التاريخ</th>
                                            <th className="p-4 font-semibold">ملاحظات</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {transactions.map((item, index) => (
                                            <tr
                                                key={item.transactionId || index}
                                                className="hover:bg-gray-50"
                                            >
                                                <td className="p-4 text-gray-500">
                                                    {(pagination.currentPage - 1) *
                                                        pagination.limit +
                                                        index +
                                                        1}
                                                </td>

                                                <td className="p-4">
                                                    <p className="font-semibold text-gray-800">
                                                        {item.serviceName || "-"}
                                                    </p>

                                                    <p className="text-xs text-gray-500 mt-1">
                                                        {item.serviceCode || "-"}
                                                    </p>
                                                </td>

                                                <td className="p-4">
                                                    <span
                                                        className={`inline-flex px-3 py-1.5 rounded-md border text-xs ${getTypeStyle(item.type)}`}
                                                    >
                                                        {getTypeLabel(item.type)}
                                                    </span>
                                                </td>

                                                <td className="p-4 font-bold text-gray-800">
                                                    {formatMoney(item.amount)}
                                                </td>

                                                <td className="p-4">
                                                    {item.loanNumber || "-"}
                                                </td>

                                                <td className="p-4 text-gray-600">
                                                    {item.source === "loan"
                                                        ? "قرض"
                                                        : item.source === "loan_payment"
                                                            ? "سداد قرض"
                                                            : "يدوي"}
                                                </td>

                                                <td className="p-4 text-gray-600">
                                                    {formatDate(item.date)}
                                                </td>

                                                <td className="p-4 text-gray-500 max-w-xs truncate">
                                                    {item.note || "-"}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {/* PAGINATION */}

                    {pagination.totalPages > 1 && (
                        <div className="p-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-gray-500">
                                صفحة {pagination.currentPage} من {pagination.totalPages}
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => changePage(pagination.currentPage - 1)}
                                    disabled={pagination.currentPage === 1 || loading}
                                    className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                                >
                                    <ChevronRight size={18} />
                                </button>

                                {Array.from(
                                    { length: pagination.totalPages },
                                    (_, index) => index + 1
                                )
                                    .filter((page) =>
                                        Math.abs(page - pagination.currentPage) <= 2
                                    )
                                    .map((page) => (
                                        <button
                                            key={page}
                                            onClick={() => changePage(page)}
                                            className={`min-w-9 h-9 rounded-lg text-sm ${
                                                page === pagination.currentPage
                                                    ? "bg-[var(--primary)] text-white"
                                                    : "border border-gray-200 hover:bg-gray-50"
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                <button
                                    onClick={() => changePage(pagination.currentPage + 1)}
                                    disabled={
                                        pagination.currentPage === pagination.totalPages ||
                                        loading
                                    }
                                    className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                                >
                                    <ChevronLeft size={18} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <OfficialReport />
        </>
    );
};

export default ServiceTransactions;
