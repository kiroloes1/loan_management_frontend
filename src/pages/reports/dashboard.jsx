
import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { showAlert } from "../../services/alert";

import {
    UsersRound,
    UserRoundCheck,
    HandCoins,
    BriefcaseBusiness,
    Wallet,
    RefreshCw,
    Loader2,
    Cloud,
    CheckCircle,
    CloudLightning,
    Settings,
} from "lucide-react";

import { isLastBackupValid } from "../../services/lastBackupNotification";
import { useNavigate } from "react-router-dom";

// =====================================================
// Helpers
// =====================================================

const formatNumber = (value) =>
    Number(value || 0).toLocaleString("en-US");

const formatMoney = (value) =>
    `${Number(value || 0).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })} ج.م`;

// =====================================================
// Dashboard
// =====================================================

const Dashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isLastBackup, setIsLastBackup] = useState(true);
    const [loadingBackup, setLoadingBackup] = useState(true);

    const navigate = useNavigate();

    // =================================================
    // Fetch Dashboard Statistics
    // =================================================

    const fetchDashboardData = async () => {
        setLoading(true);

        try {
            const response = await api.get("/reports/dashboard-stats");

            if (response.data.success) {
                setData(response.data.data);
            }
        } catch (error) {
            console.error("Dashboard Error:", error);

            showAlert({
                title: "خطأ في تحميل بيانات لوحة التحكم",
                icon: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    // =================================================
    // Check Backup Status
    // =================================================

    const MakeSureIsLastBackup = async () => {
        setLoadingBackup(true);

        try {
            const result = await isLastBackupValid();
            setIsLastBackup(result);
        } catch (error) {
            console.error("Backup Status Error:", error);
            setIsLastBackup(false);
        } finally {
            setLoadingBackup(false);
        }
    };

    // =================================================
    // Initial Load
    // =================================================

    useEffect(() => {
        fetchDashboardData();
        MakeSureIsLastBackup();
    }, []);

    // =================================================
    // Statistics
    // =================================================

    const customers = data?.customers;
    const loans = data?.loans;
    const services = data?.services;
    const treasury = data?.treasury;

    const statistics = [
        {
            title: "إجمالي العملاء",
            value: formatNumber(customers?.total),
            icon: <UsersRound className="text-white" />,
            bgColor: "bg-[color:var(--primary)]",
            subtitle: "إجمالي العملاء المسجلين",
        },
        {
            title: "إجمالي الضامنين",
            value: formatNumber(customers?.guarantors),
            icon: <UserRoundCheck className="text-white" />,
            bgColor: "bg-slate-600",
            subtitle: "إجمالي الضامنين المسجلين",
        },
        {
            title: "القروض الجارية",
            value: formatNumber(loans?.activeLoans),
            icon: <HandCoins className="text-white" />,
            bgColor: "bg-emerald-700",
            subtitle: "إجمالي القروض النشطة حالياً",
        },
        {
            title: "عدد الخدمات",
            value: formatNumber(services?.total),
            icon: <BriefcaseBusiness className="text-white" />,
            bgColor: "bg-slate-700",
            subtitle: "إجمالي الخدمات المسجلة",
        },
        {
            title: "إجمالي أرصدة الخدمات",
            value: formatMoney(services?.totalCurrentBalance),
            icon: <Wallet className="text-white" />,
            bgColor: "bg-[color:var(--secondary)]",
            subtitle: "مجموع الأرصدة الحالية لجميع الخدمات",
        },
{
    title: "رصيد الخزينة الرئيسية",
    value: formatMoney(treasury?.balance),
    icon: <Wallet className="text-white" size={22} />,
    bgColor: "bg-[color:var(--primary)]",
    subtitle: "رصيد الخزينة الرئيسية الحالي",
},
    ];

    // =================================================
    // Loading
    // =================================================

    if (!data && loading) {
        return (
            <div className="min-h-screen bg-[color:var(--background)] flex items-center justify-center">
                <Loader2 className="w-12 h-12 animate-spin text-[color:var(--primary)]" />
            </div>
        );
    }

    // =================================================
    // Render
    // =================================================

    return (
        <div
            className="min-h-screen bg-[color:var(--background)] p-4 md:p-8"
            dir="rtl"
        >

            {/* ================================================= */}
            {/* Header */}
            {/* ================================================= */}

            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">

                <div>
                    <h1 className="text-2xl md:text-3xl font-black text-gray-800">
                        لوحة التحكم
                    </h1>

                    <p className="text-gray-500 font-medium mt-2 text-sm">
                        ملخص عام لإحصائيات نظام إدارة القروض والخدمات
                    </p>
                </div>



            </div>

            {/* ================================================= */}
            {/* Summary */}
            {/* ================================================= */}


            {/* ================================================= */}
            {/* Main Statistics */}
            {/* ================================================= */}

            <div className="mb-8">

                <h2 className="text-lg font-black text-gray-800 mb-4">
                    الإحصائيات الرئيسية
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">

                    {statistics.map((item, index) => (
                        <StatCard
                            key={index}
                            {...item}
                        />
                    ))}

                </div>

            </div>

            {/* ================================================= */}
            {/* Backup Status */}
            {/* ================================================= */}

            <div className="mt-8">

                <div className="bg-white p-6 md:p-8 rounded-md border border-gray-200 -sm relative overflow-hidden">

                    <div className="relative z-10">

                        {/* Backup Header */}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">

                            <div className="flex items-center gap-3">

                                <div className={`p-3 rounded-md ${
                                    loadingBackup
                                        ? "bg-gray-100"
                                        : isLastBackup
                                            ? "bg-green-50"
                                            : "bg-red-50"
                                }`}>
                                    <Cloud
                                        size={30}
                                        className={
                                            loadingBackup
                                                ? "text-gray-500"
                                                : isLastBackup
                                                    ? "text-green-700"
                                                    : "text-red-600"
                                        }
                                    />
                                </div>

                                <div>
                                    <h3 className="text-lg font-black text-gray-800">
                                        النسخ الاحتياطي السحابي
                                    </h3>

                                    <p className="text-gray-500 font-medium text-sm mt-1">
                                        حالة حماية بيانات النظام والنسخ الاحتياطية
                                    </p>
                                </div>

                            </div>

                            <span className={`px-4 py-2 rounded-md text-xs font-bold border w-fit ${
                                loadingBackup
                                    ? "bg-gray-50 text-gray-600 border-gray-200"
                                    : isLastBackup
                                        ? "bg-green-50 text-green-700 border-green-200"
                                        : "bg-red-50 text-red-700 border-red-200"
                            }`}>
                                {loadingBackup
                                    ? "جاري التحقق..."
                                    : isLastBackup
                                        ? "متصل وآمن"
                                        : "غير متصل"
                                }
                            </span>

                        </div>

                        {/* Backup Content */}

                        {loadingBackup ? (

                            <div className="flex items-center gap-3 bg-gray-50 p-5 rounded-md border border-gray-200">
                                <Loader2 size={20} className="animate-spin text-gray-500" />

                                <p className="text-sm text-gray-600 font-medium">
                                    جاري التحقق من حالة آخر نسخة احتياطية...
                                </p>
                            </div>

                        ) : isLastBackup ? (

                            <div className="space-y-4">

                                <h2 className="text-2xl md:text-3xl font-black text-gray-800">
                                    البيانات محمية بنجاح
                                </h2>

                                <div className="flex items-center gap-3 text-gray-600 font-medium bg-gray-50 p-4 rounded-md border border-gray-200">
                                    <CheckCircle
                                        size={21}
                                        className="text-green-700 shrink-0"
                                    />

                                    <p className="text-sm">
                                        النسخ الاحتياطية تعمل بصورة طبيعية ويتم الحفاظ على بيانات النظام.
                                    </p>
                                </div>

                            </div>

                        ) : (

                            <div className="space-y-4">

                                <h2 className="text-2xl md:text-3xl font-black text-red-700">
                                    تنبيه: النسخ الاحتياطي غير متاح
                                </h2>

                                <p className="text-gray-600 font-medium text-sm leading-relaxed">
                                    لم يتم التأكد من وجود نسخة احتياطية حديثة للنظام.
                                    يرجى مراجعة إعدادات النسخ الاحتياطي والتأكد من اتصال الحساب.
                                </p>

                                <button
                                    onClick={() => navigate("/BackupSettings")}
                                    className="inline-flex items-center gap-2 bg-[color:var(--primary)] text-white px-6 py-3 rounded-md font-bold text-sm hover:opacity-90 transition-all"
                                >
                                    <Settings size={18} />
                                    الانتقال إلى الإعدادات
                                </button>

                            </div>

                        )}

                    </div>

                    <CloudLightning
                        className={`absolute -left-10 -bottom-10 w-48 h-48 opacity-[0.035] ${
                            isLastBackup ? "text-green-800" : "text-red-800"
                        }`}
                    />

                </div>

            </div>

        </div>
    );
};

// =====================================================
// Statistics Card
// =====================================================

const StatCard = ({
    title,
    value,
    icon,
    bgColor,
    subtitle,
}) => (

    <div className="bg-white p-6 rounded-md -sm border border-gray-200 flex items-center gap-5 hover:-md transition-all duration-300">

        <div className={`p-4 ${bgColor} rounded-md shrink-0`}>
            {React.cloneElement(icon, { size: 27 })}
        </div>

        <div className="text-right min-w-0">

            <p className="text-gray-500 font-bold text-xs mb-1">
                {title}
            </p>

            <h3 className="text-xl font-black text-gray-800 break-words">
                {value}
            </h3>

            {subtitle && (
                <p className="text-[11px] text-gray-400 font-medium mt-2">
                    {subtitle}
                </p>
            )}

        </div>

    </div>
);

export default Dashboard;
