import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ShieldCheck,
  Shield,
  Loader2,
  X,
  Save,
  RefreshCw,
  Check,
  Users,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useSystemSettings } from "../../context/shareInfo";
import { showAlertConfirm } from "../../services/alertConfirm";
import { CopticCross } from "../../services/cross";

/*
  الألوان من الثيم (SystemSettingsProvider):
    --primary    -> الهيدر والعناوين والنصوص
    --secondary  -> الأزرار والحدود والأيقونات
    --accent     -> حلقة التركيز (focus)
    --background -> الخلفية العامة
  ألوان الحذف (أحمر نبيتي) ثابتة عن قصد.
*/

const fontStyles = `
@import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');

.church-root {
  --p: var(--primary, #0A2947);
  --s: var(--secondary, #8B5E3C);
  --a: var(--accent, #8B5E3C);
  --bg: var(--background, #F3E4C9);

  --p80: color-mix(in srgb, var(--p) 80%, transparent);
  --p70: color-mix(in srgb, var(--p) 70%, transparent);
  --p60: color-mix(in srgb, var(--p) 60%, transparent);
  --p50: color-mix(in srgb, var(--p) 50%, transparent);
  --p25: color-mix(in srgb, var(--p) 25%, transparent);
  --p20: color-mix(in srgb, var(--p) 20%, transparent);
  --p15: color-mix(in srgb, var(--p) 15%, transparent);
  --p10: color-mix(in srgb, var(--p) 10%, transparent);
  --p04: color-mix(in srgb, var(--p) 4%, transparent);
  --p02: color-mix(in srgb, var(--p) 2%, transparent);
  --s50: color-mix(in srgb, var(--s) 50%, transparent);
  --s30: color-mix(in srgb, var(--s) 30%, transparent);
  --s10: color-mix(in srgb, var(--s) 10%, transparent);
  --bg70: color-mix(in srgb, var(--bg) 70%, transparent);
}


.church-root button:focus-visible,
.church-root input:focus-visible,
.church-root select:focus-visible,
.church-root textarea:focus-visible {
  outline: 2px solid var(--a);
  outline-offset: 2px;
}
`;

// text-base on mobile prevents iOS auto-zoom when an input is focused
const inputCls =
  "w-full p-3 rounded-md border border-[color:var(--p25)] bg-white outline-none focus:border-[color:var(--s)] text-base sm:text-sm text-[color:var(--p)]";
const labelCls = "block text-sm font-semibold text-[color:var(--p)] mb-2";

function Cross({ size = 24, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="currentColor"
    >
      <rect x="10" y="2" width="4" height="20" />
      <rect x="2" y="10" width="20" height="4" />
    </svg>
  );
}

// ======================================================
// Permissions Groups
// ======================================================


const permissionGroups = [
  {
    title: "العملاء",
    permissions: [
      { key: "customer:create", label: "إضافة عميل" },
      { key: "customer:read", label: "عرض العملاء" },
      { key: "customer:update", label: "تعديل بيانات العميل" },
      { key: "customer:deactivate", label: "إيقاف عميل" },
      { key: "customer:activate", label: "تفعيل عميل" },
      { key: "customer:delete", label: "حذف عميل" },
    ],
  },
  {
    title: "القروض",
    permissions: [
      { key: "loan:create", label: "إنشاء قرض" },
      { key: "loan:read", label: "عرض القروض" },
      { key: "loan:update", label: "تعديل القرض" },
      { key: "loan:approve", label: "الموافقة على القرض" },
      { key: "loan:disburse", label: "صرف القرض" },
      { key: "loan:delete", label: "حذف القرض" },
    ],
  },
  {
    title: "الأقساط والسداد",
    permissions: [
      { key: "repayment:create", label: "تسجيل عملية سداد" },
      { key: "repayment:read", label: "عرض عمليات السداد" },
      { key: "repayment:update", label: "تعديل عملية سداد" },
    ],
  },
  {
    title: "الخدمات",
    permissions: [
      { key: "service:create", label: "إضافة خدمة" },
      { key: "service:read", label: "عرض الخدمات" },
      { key: "service:update", label: "تعديل الخدمات" },
      { key: "service:deactivate", label: "إيقاف الخدمات" },
      { key: "service:activate", label: "تفعيل الخدمات" },
    ],
  },
  {
    title: "الخزينة",
    permissions: [
      { key: "treasury:read", label: "عرض الخزينة" },
      { key: "treasury:manage", label: "إدارة الخزينة" },
    ],
  },
  {
    title: "المصروفات",
    permissions: [
      { key: "expense:create", label: "إضافة مصروف" },
      { key: "expense:read", label: "عرض المصروفات" },
      { key: "expense:update", label: "تعديل المصروفات" },
      { key: "expense:delete", label: "حذف المصروفات" },
    ],
  },
  {
    title: "التحويلات",
    permissions: [
      { key: "remittance:create", label: "إنشاء تحويل" },
      { key: "remittance:read", label: "عرض التحويلات" },
    ],
  },
  {
    title: "التقارير",
    permissions: [
      { key: "report:read", label: "عرض التقارير" },
      { key: "report:export", label: "تصدير التقارير" },
    ],
  },
  {
    title: "المستخدمون",
    permissions: [
      { key: "user:create", label: "إضافة مستخدم" },
      { key: "user:read", label: "عرض المستخدمين" },
      { key: "user:update", label: "تعديل المستخدمين" },
      { key: "user:deactivate", label: "إيقاف مستخدم" },
      { key: "user:activate", label: "تفعيل مستخدم" },
      { key: "user:delete", label: "حذف مستخدم" },
    ],
  },
  {
    title: "إدارة الأدوار",
    permissions: [
      { key: "role:create", label: "إنشاء دور" },
      { key: "role:read", label: "عرض الأدوار" },
      { key: "role:update", label: "تعديل الأدوار" },
      { key: "role:delete", label: "حذف الأدوار" },
    ],
  },
  {
    title: "سجل العمليات",
    permissions: [
      { key: "audit:read", label: "عرض سجل العمليات" },
    ],
  },


    {
    title: "اعدادات النظام",
    permissions: [
      { key:"system:reset", label:"مسح جميع بيانات السيستم"},
    ],
  },
   
];


const initialForm = {
  Name: "",
  Description: "",
  Permissions: [],
};

// ======================================================
// Component
// ======================================================

function RolesManagement() {
  const { settings } = useSystemSettings();

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [expandedGroups, setExpandedGroups] = useState(
    permissionGroups.map((group) => group.title)
  );

  const [formData, setFormData] = useState(initialForm);

  // Lock page scroll while the modal is open
  useEffect(() => {
    if (!showForm) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [showForm]);

  // ======================================================
  // Get All Roles
  // ======================================================

  const fetchRoles = async () => {
    setLoading(true);

    try {
      const response = await api.get("/roles");

      setRoles(response.data.roles || []);
    } catch (error) {
      showAlert({
        title:
          error.response?.data?.message ||
          "تعذّر تحميل الأدوار. يُرجى المحاولة مرة أخرى",
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  // ======================================================
  // Search
  // ======================================================

  const filteredRoles = roles.filter((role) => {
    const searchValue = search.toLowerCase();

    return (
      role.Name?.toLowerCase().includes(searchValue) ||
      role.Description?.toLowerCase().includes(searchValue)
    );
  });

  // ======================================================
  // Open Create / Edit Form
  // ======================================================

  const openCreateForm = () => {
    setEditingRole(null);
    setFormData(initialForm);
    setShowForm(true);
  };

  const openEditForm = (role) => {
    setEditingRole(role);

    setFormData({
      Name: role.Name || "",
      Description: role.Description || "",
      Permissions: role.Permissions || [],
    });

    setShowForm(true);
  };

  // ======================================================
  // Close Form
  // ======================================================

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingRole(null);
    setFormData(initialForm);
  };

  // ======================================================
  // Form Inputs
  // ======================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ======================================================
  // Toggle Permission
  // ======================================================

  const togglePermission = (permission) => {
    setFormData((prev) => {
      const exists = prev.Permissions.includes(permission);

      return {
        ...prev,
        Permissions: exists
          ? prev.Permissions.filter((item) => item !== permission)
          : [...prev.Permissions, permission],
      };
    });
  };

  // ======================================================
  // Toggle Entire Group
  // ======================================================

  const toggleGroup = (group) => {
    const groupPermissions = group.permissions.map(
      (permission) => permission.key
    );

    const allSelected = groupPermissions.every((permission) =>
      formData.Permissions.includes(permission)
    );

    setFormData((prev) => ({
      ...prev,
      Permissions: allSelected
        ? prev.Permissions.filter(
            (permission) => !groupPermissions.includes(permission)
          )
        : [...new Set([...prev.Permissions, ...groupPermissions])],
    }));
  };

  // ======================================================
  // Expand / Collapse Group
  // ======================================================

  const toggleExpandGroup = (title) => {
    setExpandedGroups((prev) =>
      prev.includes(title)
        ? prev.filter((item) => item !== title)
        : [...prev, title]
    );
  };

  // ======================================================
  // Create / Update Role
  // ======================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.Name.trim()) {
      showAlert({
        title: "يُرجى إدخال اسم الدور",
        icon: "warning",
      });
      return;
    }

    setSaving(true);

    const payload = {
      Name: formData.Name.trim().toLowerCase(),
      Description: formData.Description.trim(),
      Permissions: [...new Set(formData.Permissions)],
    };

    try {
      if (editingRole) {
        await api.put(`/roles/${editingRole._id}`, payload);

        showAlert({
          title: "تم حفظ تعديلات الدور بنجاح",
          icon: "success",
        });
      } else {
        await api.post("/roles", payload);

        showAlert({
          title: "تم إنشاء الدور بنجاح",
          icon: "success",
        });
      }

      setShowForm(false);
      setEditingRole(null);
      setFormData(initialForm);

      await fetchRoles();
    } catch (error) {
      showAlert({
        title:
          error.response?.data?.message ||
          "تعذّر حفظ بيانات الدور. يُرجى المحاولة مرة أخرى",
        icon: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  // ======================================================
  // Delete Role
  // ======================================================

  const handleDelete = async (role) => {
    if (role.Name === "superadmin") {
      showAlert({
        title: "لا يجوز حذف دور المدير الرئيسي",
        icon: "warning",
      });
      return;
    }

    const result = await showAlertConfirm({
      title: "تأكيد حذف الدور",
      text: `سيتم حذف الدور "${role.Name}" نهائيًا. لا يمكن التراجع عن هذا الإجراء.`,
      icon: "warning",
      confirmButtonText: "نعم، احذف الدور",
      cancelButtonText: "إلغاء",
    });

    if (!result.isConfirmed) return;

    setDeletingId(role._id);

    try {
      await api.delete(`/roles/${role._id}`);

      showAlert({
        title: "تم حذف الدور بنجاح",
        icon: "success",
      });

      await fetchRoles();
    } catch (error) {
      showAlert({
        title:
          error.response?.data?.message ||
          "تعذّر حذف الدور. يُرجى المحاولة مرة أخرى",
        icon: "error",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const totalPermissions = permissionGroups.reduce(
    (total, group) => total + group.permissions.length,
    0
  );

  // ======================================================
  // UI
  // ======================================================

  return (
    <div
      className="church-root w-full min-w-0 min-h-screen bg-[color:var(--bg)]"
      dir="rtl"
    >
      <style>{fontStyles}</style>

      {/* Header */}

      <header className="bg-[color:var(--p)] text-[color:var(--bg)] border-b-4 border-double border-[color:var(--s)]">
        <div className="mx-auto px-3 sm:px-4 md:px-8 py-5 sm:py-7 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-11 h-11 sm:w-14 sm:h-14 shrink-0 rounded-md border border-[color:var(--bg70)] flex items-center justify-center text-[color:var(--bg)]">
          <CopticCross size={24} className="text-[color:var(--s)]" />
            </div>

            <div className="min-w-0">
              <h1 className="church-heading text-2xl sm:text-3xl md:text-4xl font-bold leading-tight">
                إدارة الأدوار والصلاحيات
              </h1>
              <p className="text-xs sm:text-sm text-[color:var(--bg70)] mt-1 truncate">
                {settings?.churchName ||
                  settings?.factoryName ||
                  "التحكم في صلاحيات النظام"}
              </p>
            </div>
          </div>

          <button
            onClick={openCreateForm}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-[color:var(--bg)] text-[color:var(--p)] px-6 py-3 rounded-md font-bold hover:brightness-95 transition"
          >
            <Plus size={19} />
            إنشاء دور جديد
          </button>
        </div>
      </header>

      <main className="mx-auto px-3 sm:px-4 md:px-8 py-5 sm:py-8">
        {/* Summary */}

        <section
          aria-label="ملخص الأدوار"
          className="grid grid-cols-1 sm:grid-cols-3 bg-white border border-[color:var(--p15)] rounded-md divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[color:var(--p15)] mb-5 sm:mb-6"
        >
          <SummaryItem
            label="إجمالي الأدوار"
            value={roles.length}
            icon={<Shield size={28} className="text-[color:var(--s)]" />}
          />
          <SummaryItem
            label="الصلاحيات المتاحة"
            value={totalPermissions}
            icon={<ShieldCheck size={28} className="text-[color:var(--s)]" />}
          />
          <SummaryItem
            label="مجموعات الصلاحيات"
            value={permissionGroups.length}
            icon={<Users size={28} className="text-[color:var(--s)]" />}
          />
        </section>

        {/* Search */}

        <div className="relative mb-5 sm:mb-6">
          <Search
            size={18}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[color:var(--p50)]"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="البحث باسم الدور أو وصفه"
            aria-label="بحث في الأدوار"
            className="w-full pr-12 pl-4 py-3 bg-white border border-[color:var(--p20)] rounded-md outline-none focus:border-[color:var(--s)] text-base sm:text-sm text-[color:var(--p)]"
          />
        </div>

        {/* Roles */}

        <section className="bg-white border border-[color:var(--p15)] rounded-md overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-3 sm:px-5 py-4 border-b-2 border-[color:var(--s)]">
            <h2 className="church-heading text-xl sm:text-2xl font-bold text-[color:var(--p)]">
              سجل الأدوار
            </h2>

            <button
              onClick={fetchRoles}
              disabled={loading}
              className="flex items-center gap-2 text-[color:var(--p)] text-sm font-semibold hover:text-[color:var(--s)] disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">تحديث البيانات</span>
              <span className="sm:hidden">تحديث</span>
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 sm:py-20">
              <Loader2
                size={34}
                className="animate-spin text-[color:var(--s)]"
              />
            </div>
          ) : filteredRoles.length === 0 ? (
            <div className="text-center py-12 sm:py-16">
              <Cross
                size={36}
                className="mx-auto text-[color:var(--s50)] mb-3"
              />
              <p className="font-semibold text-[color:var(--p70)]">
                لا توجد أدوار مطابقة لعرضها
              </p>
            </div>
          ) : (
            <>
              {/* ===== Desktop table (lg and up) ===== */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full min-w-[700px] text-right">
                  <thead className="bg-[color:var(--p04)] text-[color:var(--p)]">
                    <tr>
                      <th className="p-4 text-sm font-bold">اسم الدور</th>
                      <th className="p-4 text-sm font-bold">الوصف</th>
                      <th className="p-4 text-sm font-bold">عدد الصلاحيات</th>
                      <th className="p-4 text-sm font-bold">تاريخ الإنشاء</th>
                      <th className="p-4 text-sm font-bold text-center">
                        الإجراءات
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRoles.map((role) => (
                      <tr
                        key={role._id}
                        className="border-t border-[color:var(--p10)] hover:bg-[color:var(--p02)]"
                      >
                        <td className="p-4">
                          <RoleName role={role} />
                        </td>

                        <td className="p-4 text-sm text-[color:var(--p70)] max-w-xs">
                          {role.Description || "لا يوجد وصف"}
                        </td>

                        <td className="p-4">
                          <PermissionsBadge count={role.Permissions?.length} />
                        </td>

                        <td className="p-4 text-xs text-[color:var(--p70)]">
                          {formatDate(role.createdAt)}
                        </td>

                        <td className="p-4">
                          <div className="flex justify-center">
                            <RoleActions
                              role={role}
                              deletingId={deletingId}
                              onEdit={openEditForm}
                              onDelete={handleDelete}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ===== Mobile / tablet cards (below lg) ===== */}
              <div className="lg:hidden p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {filteredRoles.map((role) => (
                  <div
                    key={role._id}
                    className="rounded-md border border-[color:var(--p15)] p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <RoleName role={role} />
                      <div className="shrink-0">
                        <PermissionsBadge count={role.Permissions?.length} />
                      </div>
                    </div>

                    <p className="text-sm text-[color:var(--p70)] break-words">
                      {role.Description || "لا يوجد وصف"}
                    </p>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[color:var(--p10)]">
                      <span className="text-xs text-[color:var(--p70)]">
                        {formatDate(role.createdAt)}
                      </span>

                      <RoleActions
                        role={role}
                        deletingId={deletingId}
                        onEdit={openEditForm}
                        onDelete={handleDelete}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      {/* Create / Update Modal */}

      {showForm && (
        <div
          className="fixed inset-0 z-50 bg-[color:var(--p60)] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="bg-[color:var(--bg)] w-full max-w-4xl max-h-[92dvh] sm:max-h-[90vh] flex flex-col overflow-hidden rounded-t-2xl sm:rounded-md shadow-2xl border-t-4 border-[color:var(--s)]">
            {/* Modal Header */}

            <div className="shrink-0 bg-[color:var(--p)] text-[color:var(--bg)] flex items-center justify-between gap-3 p-3 sm:p-5">
              <div className="flex items-center gap-3 min-w-0">
                <Cross size={20} className="text-[color:var(--bg)] shrink-0" />
                <div className="min-w-0">
                  <h2 className="church-heading text-xl sm:text-2xl font-bold truncate">
                    {editingRole ? "تعديل بيانات الدور" : "إنشاء دور جديد"}
                  </h2>
                  <p className="text-xs text-[color:var(--bg70)] mt-0.5">
                    يُرجى تحديد اسم الدور والصلاحيات الخاصة به
                  </p>
                </div>
              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                aria-label="إغلاق"
                className="p-2 shrink-0 rounded-md hover:bg-white/10 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex-1 min-h-0 flex flex-col"
            >
              {/* Scrollable body */}

              <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 md:p-7">
                {/* Role Information */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 sm:mb-7">
                  <div>
                    <label className={labelCls}>اسم الدور</label>

                    <input
                      type="text"
                      name="Name"
                      value={formData.Name}
                      onChange={handleChange}
                      placeholder="مثال: branch_manager"
                      dir="ltr"
                      className={`${inputCls} text-left`}
                      required
                    />

                    <p className="text-xs text-[color:var(--p60)] mt-2">
                      يُرجى استخدام الأحرف الإنجليزية والأرقام والشرطة السفلية
                      فقط
                    </p>
                  </div>

                  <div>
                    <label className={labelCls}>وصف الدور</label>

                    <input
                      type="text"
                      name="Description"
                      value={formData.Description}
                      onChange={handleChange}
                      placeholder="مثال: مسؤول إدارة الفرع"
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Permissions Header */}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-5 pb-3 border-b-2 border-[color:var(--s)]">
                  <div>
                    <h3 className="church-heading text-xl sm:text-2xl font-bold text-[color:var(--p)]">
                      الصلاحيات
                    </h3>

                    <p className="text-xs text-[color:var(--p60)] mt-1">
                      حدّد الصلاحيات التي يجوز لهذا الدور استخدامها
                    </p>
                  </div>

                  <span className="self-start sm:self-auto border border-[color:var(--s)] text-[color:var(--p)] px-4 py-2 rounded-md text-sm font-semibold whitespace-nowrap">
                    {formData.Permissions.length} صلاحية محددة
                  </span>
                </div>

                {/* Permission Groups */}

                <div className="space-y-3">
                  {permissionGroups.map((group) => {
                    const groupPermissions = group.permissions.map(
                      (permission) => permission.key
                    );

                    const selectedCount = groupPermissions.filter(
                      (permission) => formData.Permissions.includes(permission)
                    ).length;

                    const allSelected =
                      selectedCount === groupPermissions.length;

                    const expanded = expandedGroups.includes(group.title);

                    return (
                      <div
                        key={group.title}
                        className="bg-white border border-[color:var(--p15)] rounded-md overflow-hidden"
                      >
                        {/* Group Header */}

                        <div className="flex items-center justify-between gap-2 sm:gap-3 p-3 sm:p-4 bg-[color:var(--p04)]">
                          <button
                            type="button"
                            onClick={() => toggleExpandGroup(group.title)}
                            aria-expanded={expanded}
                            className="flex items-center gap-2 flex-1 min-w-0 text-right py-1"
                          >
                            {expanded ? (
                              <ChevronUp
                                size={18}
                                className="text-[color:var(--s)] shrink-0"
                              />
                            ) : (
                              <ChevronDown
                                size={18}
                                className="text-[color:var(--s)] shrink-0"
                              />
                            )}

                            <span className="font-bold text-[color:var(--p)] text-sm truncate">
                              {group.title}
                            </span>

                            <span className="text-xs text-[color:var(--p60)] whitespace-nowrap">
                              ({selectedCount}/{groupPermissions.length})
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleGroup(group)}
                            className={`shrink-0 text-xs font-semibold px-3 py-2 rounded-md border transition whitespace-nowrap ${
                              allSelected
                                ? "bg-[color:var(--s)] border-[color:var(--s)] text-[color:var(--bg)]"
                                : "border-[color:var(--s)] text-[color:var(--p)] hover:bg-[color:var(--s10)]"
                            }`}
                          >
                            {allSelected ? "إلغاء الكل" : "تحديد الكل"}
                          </button>
                        </div>

                        {/* Group Permissions */}

                        {expanded && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 p-3 sm:p-4">
                            {group.permissions.map((permission) => {
                              const checked = formData.Permissions.includes(
                                permission.key
                              );

                              return (
                                <label
                                  key={permission.key}
                                  className={`flex items-center gap-3 p-3 rounded-md border cursor-pointer transition ${
                                    checked
                                      ? "border-[color:var(--s)] bg-[color:var(--s10)]"
                                      : "border-[color:var(--p15)] hover:border-[color:var(--s50)]"
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      togglePermission(permission.key)
                                    }
                                    className="w-4 h-4 shrink-0 accent-[color:var(--s)] cursor-pointer"
                                  />

                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-[color:var(--p)]">
                                      {permission.label}
                                    </p>

                                    <p
                                      className="text-[10px] text-[color:var(--p50)] mt-1 text-right break-all"
                                      dir="ltr"
                                    >
                                      {permission.key}
                                    </p>
                                  </div>

                                  {checked && (
                                    <Check
                                      size={15}
                                      className="text-[color:var(--s)] mr-auto shrink-0"
                                    />
                                  )}
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer Buttons (always visible) */}

              <div className="shrink-0 flex flex-col-reverse sm:flex-row gap-3 p-3 sm:p-5 border-t border-[color:var(--p15)] bg-[color:var(--bg)]">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="flex-1 py-3 rounded-md border border-[color:var(--p25)] text-[color:var(--p)] font-semibold hover:bg-white transition disabled:opacity-50"
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-md bg-[color:var(--s)] text-[color:var(--bg)] font-bold hover:brightness-110 transition flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      جارٍ الحفظ...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      {editingRole ? "حفظ التعديلات" : "إنشاء الدور"}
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

// ======================================================
// Helpers / small components
// ======================================================

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-EG") : "-";

function SummaryItem({ label, value, icon }) {
  return (
    <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
      <div>
        <p className="text-sm text-[color:var(--p70)]">{label}</p>
        <p className="church-heading text-3xl sm:text-4xl font-bold text-[color:var(--p)] mt-1">
          {value}
        </p>
      </div>
      {icon}
    </div>
  );
}

function RoleName({ role }) {
  return (
    <div className="flex items-center gap-2 flex-wrap min-w-0">
      <ShieldCheck size={17} className="text-[color:var(--s)] shrink-0" />

      <span className="font-bold text-[color:var(--p)] break-all">
        {role.Name}
      </span>

      {role.Name === "superadmin" && (
        <span className="text-[10px] border border-[color:var(--s)] text-[color:var(--p)] px-2 py-0.5 rounded font-semibold">
          رئيسي
        </span>
      )}
    </div>
  );
}

function PermissionsBadge({ count }) {
  return (
    <span className="inline-flex border border-[color:var(--s)] text-[color:var(--p)] px-3 py-1 rounded text-xs font-semibold whitespace-nowrap">
      {count || 0} صلاحية
    </span>
  );
}

function RoleActions({ role, deletingId, onEdit, onDelete }) {
  return (
    <div className="flex items-center justify-center gap-2">
      <button
        onClick={() => onEdit(role)}
        title="تعديل الدور"
        aria-label="تعديل الدور"
        className="p-2.5 rounded-md border border-[color:var(--p25)] text-[color:var(--p)] hover:bg-[color:var(--p)] hover:text-[color:var(--bg)] transition"
      >
        <Pencil size={17} />
      </button>

      <button
        onClick={() => onDelete(role)}
        disabled={role.Name === "superadmin" || deletingId === role._id}
        title="حذف الدور"
        aria-label="حذف الدور"
        className="p-2.5 rounded-md border border-[#6E1F2B]/50 text-[#6E1F2B] hover:bg-[#6E1F2B] hover:text-white transition disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {deletingId === role._id ? (
          <Loader2 size={17} className="animate-spin" />
        ) : (
          <Trash2 size={17} />
        )}
      </button>
    </div>
  );
}

export default RolesManagement;
