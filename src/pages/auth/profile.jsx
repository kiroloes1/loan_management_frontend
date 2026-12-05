
import { useEffect, useState } from "react";

import {
    User,
    Mail,
    Phone,
    Save,
    RotateCcw,
    LoaderCircle,
    UserRound,
    ShieldCheck,
    Pencil,
    FileText,
} from "lucide-react";

import api from "../../services/api";
import { showAlert } from "../../services/alert";

// ========================================
// Profile Input Component
// ========================================

function ProfileInput({
    label,
    name,
    icon: Icon,
    type = "text",
    placeholder,
    value,
    onChange,
}) {
    return (
        <div className="min-w-0">

            <label
                htmlFor={name}
                className="mb-2 block text-sm font-bold text-gray-700"
            >
                {label}
            </label>

            <div className="relative">

                <Icon
                    size={19}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                    id={name}
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    dir={
                        type === "email" || type === "tel"
                            ? "ltr"
                            : "rtl"
                    }
                    className="w-full rounded-lg border border-gray-200 bg-white py-3 pr-12 pl-4 text-sm font-medium text-gray-800 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[color:var(--primary)] focus:ring-2 focus:ring-[color:var(--primary)]/10"
                />

            </div>

        </div>
    );
}

// ========================================
// Profile Component
// ========================================

export default function Profile() {

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // ========================================
    // Form Data
    // ========================================

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        address: "",
        phone: [],
    });

    const [originalData, setOriginalData] = useState({
        username: "",
        email: "",
        address: "",
        phone: [],
    });

    // ========================================
    // Fetch Profile
    // ========================================

    const fetchProfile = async () => {

        try {

            setLoading(true);

            const response = await api.get("/users/profile");

            const user = response.data.user;

            if (!user) {
                throw new Error("User data not found");
            }

            const data = {
                username: user.username || "",
                email: user.email || "",
                address: user.address || "",
                phone: Array.isArray(user.phone)
                    ? [...user.phone]
                    : [],
            };

            setFormData(data);
            setOriginalData(data);

        } catch (error) {

            console.error("Fetch Profile Error:", error);

            showAlert({
                icon: "error",
                title:
                    error.response?.data?.message ||
                    "حدث خطأ أثناء جلب بيانات الحساب",
            });

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    // ========================================
    // Handle Change
    // ========================================

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));

    };

    // ========================================
    // Handle Phone Change
    // ========================================

    const handlePhoneChange = (e) => {

        const value = e.target.value;

        setFormData(prev => ({
            ...prev,
            phone: [value],
        }));

    };

    // ========================================
    // Update Profile
    // ========================================

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!formData.username.trim()) {

            return showAlert({
                icon: "warning",
                title: "اسم المستخدم مطلوب",
            });

        }

        if (!formData.email.trim()) {

            return showAlert({
                icon: "warning",
                title: "البريد الإلكتروني مطلوب",
            });

        }

        try {

            setSaving(true);

            const updateData = {
                username: formData.username.trim(),
                email: formData.email.trim(),

                phone: formData.phone
                    .map(item => item.trim())
                    .filter(Boolean),
            };

            const response = await api.put(
                "/users/updateProfile",
                updateData
            );

            const user = response.data.user;

            if (!user) {
                throw new Error("Updated user data not returned");
            }

            const updatedData = {
                username: user.username || "",
                email: user.email || "",
                address: user.address || "",
                phone: Array.isArray(user.phone)
                    ? [...user.phone]
                    : [],
            };

            setFormData(updatedData);
            setOriginalData(updatedData);

            showAlert({
                icon: "success",
                title:
                    response.data.message ||
                    "تم تحديث بيانات الحساب بنجاح",
            });

        } catch (error) {

            console.error("Update Profile Error:", error);

            showAlert({
                icon: "error",
                title:
                    error.response?.data?.message ||
                    "حدث خطأ أثناء تحديث البيانات",
            });

        } finally {

            setSaving(false);

        }
    };

    // ========================================
    // Reset Form
    // ========================================

    const handleReset = () => {

        setFormData({
            ...originalData,
            phone: [...originalData.phone],
        });

    };

    // ========================================
    // Check Changes
    // ========================================

    const hasChanges =
        JSON.stringify(formData) !==
        JSON.stringify(originalData);

    // ========================================
    // Loading Screen
    // ========================================

    if (loading) {

        return (
            <div
                dir="rtl"
                className="flex min-h-screen items-center justify-center bg-[color:var(--background)]"
            >

                <div className="text-center">

                    <LoaderCircle
                        size={35}
                        className="mx-auto mb-3 animate-spin text-[color:var(--primary)]"
                    />

                    <p className="text-sm font-semibold text-gray-500">
                        جاري تحميل بيانات الحساب...
                    </p>

                </div>

            </div>
        );

    }

    // ========================================
    // Main Component
    // ========================================

    return (

        <div
            dir="rtl"
            className="min-h-screen bg-[color:var(--background)] p-4 md:p-7"
        >

            <div className="mx-auto">

                {/* Page Header */}

                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <div className="flex items-center gap-3">

                        <div className="rounded-lg border border-gray-200 bg-white p-3 text-[color:var(--primary)]">
                            <UserRound size={23} />
                        </div>

                        <div>

                            <h1 className="text-2xl font-extrabold text-[color:var(--primary)]">
                                الملف الشخصي
                            </h1>

                            <p className="mt-1 text-sm text-gray-500">
                                عرض وتعديل بيانات حسابك الشخصي
                            </p>

                        </div>

                    </div>

                    <span className="flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-600">

                        <ShieldCheck
                            size={16}
                            className="text-emerald-600"
                        />

                        حساب المستخدم

                    </span>

                </div>

                {/* Profile Information Card */}

                <div className="mb-6 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">

                    <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">

                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-[color:var(--background)] text-[color:var(--primary)]">
                            <UserRound size={38} />
                        </div>

                        <div className="min-w-0 flex-1">

                            <p className="mb-1 text-xs font-semibold text-gray-500">
                                اسم المستخدم
                            </p>

                            <h2 className="break-words text-xl font-extrabold text-[color:var(--primary)]">
                                {formData.username || "المستخدم"}
                            </h2>

                            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-gray-500">

                                <Mail size={15} />

                                <span dir="ltr" className="break-all">
                                    {formData.email || "-"}
                                </span>

                            </div>

                        </div>

                    </div>

                </div>

                {/* Edit Profile Card */}

                <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">

                    {/* Header */}

                    <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50/70 p-5">

                        <div className="rounded-lg border border-gray-200 bg-white p-2.5 text-[color:var(--primary)]">
                            <Pencil size={20} />
                        </div>

                        <div>

                            <h3 className="font-bold text-[color:var(--primary)]">
                                تعديل البيانات الشخصية
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                                يمكنك تحديث بيانات حسابك من خلال الحقول التالية
                            </p>

                        </div>

                    </div>

                    {/* Form */}

                    <form onSubmit={handleSubmit} className="p-5 md:p-7">

                        <div className="mb-6 flex items-center gap-2 text-sm font-bold text-gray-700">

                            <FileText
                                size={18}
                                className="text-[color:var(--primary)]"
                            />

                            البيانات الأساسية

                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                            {/* Username */}

                            <ProfileInput
                                label="اسم المستخدم"
                                name="username"
                                icon={User}
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="أدخل اسم المستخدم"
                            />

                            {/* Email */}

                            <ProfileInput
                                label="البريد الإلكتروني"
                                name="email"
                                icon={Mail}
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="example@email.com"
                            />

                            {/* Phone */}

                            <ProfileInput
                                label="رقم الهاتف"
                                name="phone"
                                icon={Phone}
                                type="tel"
                                value={formData.phone[0] || ""}
                                onChange={handlePhoneChange}
                                placeholder="أدخل رقم الهاتف"
                            />

                        </div>

                        {/* Form Actions */}

                        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">

                            {/* Reset Button */}

                            <button
                                type="button"
                                onClick={handleReset}
                                disabled={!hasChanges || saving}
                                className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >

                                <RotateCcw size={18} />

                                استعادة البيانات

                            </button>

                            {/* Save Button */}

                            <button
                                type="submit"
                                disabled={!hasChanges || saving}
                                className="flex items-center justify-center gap-2 rounded-lg bg-[color:var(--primary)] px-8 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            >

                                {saving ? (

                                    <>
                                        <LoaderCircle
                                            size={19}
                                            className="animate-spin"
                                        />

                                        جاري الحفظ...
                                    </>

                                ) : (

                                    <>
                                        <Save size={19} />

                                        حفظ التغييرات
                                    </>

                                )}

                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>

    );

}
