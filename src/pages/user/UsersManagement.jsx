import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  Loader2,
  X,
  Save,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useSystemSettings } from "../../context/shareInfo";
import { showAlertConfirm } from "../../services/alertConfirm";
import { CopticCross } from "../../services/cross";

const initialForm = {
  username: "",
  email: "",
  password: "",
  phone: "",
  notes: "",
  roleName: "",
  roleId: "",
};

/*
  الألوان بتيجي من الثيم في الإعدادات (SystemSettingsProvider):
    --primary    -> الكحلي: الهيدر والعناوين والنصوص
    --secondary  -> البني: الأزرار والحدود والأيقونات
    --accent     -> التمييز: حلقة التركيز (focus)
    --background -> الخلفية العامة

  المتغيرات القصيرة بالأسفل (--p, --s, --a, --bg) بتقرأ من الثيم،
  والدرجات الشفافة (--p25 = primary بنسبة 25%) بتتحسب تلقائيًا
  بـ color-mix، فمش محتاج تكتب ألوان ثابتة.

  ألوان الحالة (أخضر للتفعيل / أحمر للحذف والتعطيل) ثابتة
  عن قصد، لأن معناها لازم يفضل واضح مهما تغيّر الثيم.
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
  --bg70: color-mix(in srgb, var(--bg) 70%, transparent);
}

/* عناوين بخط أميري، وباقي النصوص بتاخد خط النظام (systemFont) */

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

function UsersManagement() {
  const { settings } = useSystemSettings();

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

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

  // =========================================
  // Fetch Users
  // =========================================

  const fetchUsers = async () => {
    setLoading(true);

    try {
      const response = await api.get("/users");
      setUsers(response.data.users || []);
    } catch (error) {
      showAlert({
        title:
          error.response?.data?.message ||
          "تعذّر تحميل بيانات المستخدمين. يُرجى المحاولة مرة أخرى",
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // Fetch Roles
  // =========================================

  const fetchRoles = async () => {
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
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  // =========================================
  // Search
  // =========================================

  const filteredUsers = users.filter((user) => {
    const value = search.toLowerCase();

    return (
      user.username?.toLowerCase().includes(value) ||
      user.email?.toLowerCase().includes(value) ||
      user.phone?.toLowerCase().includes(value) ||
      user.RoleID?.Name?.toLowerCase().includes(value)
    );
  });

  // =========================================
  // Open Create / Edit Form
  // =========================================

  const openCreateForm = () => {
    setEditingUser(null);
    setFormData(initialForm);
    setShowForm(true);
  };

  const openEditForm = (user) => {
    setEditingUser(user);

    setFormData({
      username: user.username || "",
      email: user.email || "",
      password: "",
      phone: user.phone || "",
      notes: user.notes || "",
      roleName: user.RoleID?.Name || "",
      roleId: user.RoleID?._id || "",
    });

    setShowForm(true);
  };

  // =========================================
  // Close Form
  // =========================================

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingUser(null);
    setFormData(initialForm);
  };

  // =========================================
  // Handle Inputs
  // =========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================================
  // Create / Update User
  // =========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.username.trim() || !formData.email.trim()) {
      showAlert({
        title: "يُرجى إدخال اسم المستخدم والبريد الإلكتروني",
        icon: "warning",
      });
      return;
    }

    if (!editingUser && !formData.password) {
      showAlert({
        title: "يُرجى إدخال كلمة المرور",
        icon: "warning",
      });
      return;
    }

    if (!editingUser && !formData.roleName) {
      showAlert({
        title: "يُرجى تحديد دور المستخدم",
        icon: "warning",
      });
      return;
    }

    if (editingUser && !formData.roleId) {
      showAlert({
        title: "يُرجى تحديد دور المستخدم",
        icon: "warning",
      });
      return;
    }

    setSaving(true);

    try {
      if (editingUser) {
        const payload = {
          username: formData.username.trim(),
          email: formData.email.trim(),
          phone: formData.phone,
          notes: formData.notes,
          role: formData.roleId,
        };

        await api.put(`/users/${editingUser._id}`, payload);

        showAlert({
          title: "تم حفظ التعديلات بنجاح",
          icon: "success",
        });
      } else {
        const payload = {
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
          phone: formData.phone,
          notes: formData.notes,
          roleName: formData.roleName,
        };

        await api.post("/users", payload);

        showAlert({
          title: "تم إنشاء حساب المستخدم بنجاح",
          icon: "success",
        });
      }

      setShowForm(false);
      setEditingUser(null);
      setFormData(initialForm);

      await fetchUsers();
    } catch (error) {
      showAlert({
        title:
          error.response?.data?.message ||
          "تعذّر حفظ بيانات المستخدم. يُرجى المحاولة مرة أخرى",
        icon: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // Activate / Deactivate User
  // =========================================

  const toggleUserStatus = async (user) => {
    const isActive = user.isActive !== false;
    const action = isActive ? "تعطيل" : "تفعيل";

    const result = await showAlertConfirm({
      title: `تأكيد ${action} الحساب`,
      text: `هل تريد بالفعل ${action} حساب المستخدم "${user.username}"؟`,
      icon: "warning",
      confirmButtonText: `نعم، ${action}`,
      cancelButtonText: "إلغاء",
    });

    if (!result.isConfirmed) return;

    setActionId(user._id);

    try {
      if (isActive) {
        await api.patch(`/users/${user._id}/deactivate`);
      } else {
        await api.patch(`/users/${user._id}/activate`);
      }

      showAlert({
        title: `تم ${action} الحساب بنجاح`,
        icon: "success",
      });

      await fetchUsers();
    } catch (error) {
      showAlert({
        title:
          error.response?.data?.message ||
          `تعذّر ${action} الحساب. يُرجى المحاولة مرة أخرى`,
        icon: "error",
      });
    } finally {
      setActionId(null);
    }
  };

  // =========================================
  // Delete User
  // =========================================

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `سيتم حذف حساب المستخدم "${user.username}" نهائيًا ولا يمكن التراجع عن ذلك. هل تود المتابعة؟`
    );

    if (!confirmed) return;

    setActionId(user._id);

    try {
      await api.delete(`/users/${user._id}`);

      showAlert({
        title: "تم حذف الحساب بنجاح",
        icon: "success",
      });

      await fetchUsers();
    } catch (error) {
      showAlert({
        title:
          error.response?.data?.message ||
          "تعذّر حذف الحساب. يُرجى المحاولة مرة أخرى",
        icon: "error",
      });
    } finally {
      setActionId(null);
    }
  };

  const activeCount = users.filter((u) => u.isActive !== false).length;
  const inactiveCount = users.filter((u) => u.isActive === false).length;

  const actions = {
    actionId,
    onEdit: openEditForm,
    onToggle: toggleUserStatus,
    onDelete: handleDelete,
  };

  // =========================================
  // UI
  // =========================================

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
                إدارة حسابات المستخدمين
              </h1>
              <p className="text-xs sm:text-sm text-[color:var(--bg70)] mt-1 truncate">
                {settings?.churchName ||
                  settings?.factoryName ||
                  "نظام القروض الكنسي"}
              </p>
            </div>
          </div>

          <button
            onClick={openCreateForm}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-[color:var(--bg)] text-[color:var(--p)] px-6 py-3 rounded-md font-bold hover:brightness-95 transition"
          >
            <Plus size={18} />
            إضافة مستخدم جديد
          </button>
        </div>
      </header>

      <main className="mx-auto px-3 sm:px-4 md:px-8 py-5 sm:py-8">
        {/* Summary */}

        <section
          aria-label="ملخص الحسابات"
          className="grid grid-cols-1 sm:grid-cols-3 bg-white border border-[color:var(--p15)] rounded-md divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[color:var(--p15)] mb-5 sm:mb-6"
        >
          <SummaryItem
            label="إجمالي الحسابات"
            value={users.length}
            icon={<ShieldCheck size={28} className="text-[color:var(--s)]" />}
          />
          <SummaryItem
            label="الحسابات المفعّلة"
            value={activeCount}
            icon={<UserCheck size={28} className="text-[#2F5D4A]" />}
          />
          <SummaryItem
            label="الحسابات المعطّلة"
            value={inactiveCount}
            icon={<UserX size={28} className="text-[#6E1F2B]" />}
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
            placeholder="البحث بالاسم أو البريد الإلكتروني أو الهاتف أو الدور"
            aria-label="بحث في المستخدمين"
            className="w-full pr-12 pl-4 py-3 bg-white border border-[color:var(--p20)] rounded-md outline-none focus:border-[color:var(--s)] text-base sm:text-sm text-[color:var(--p)]"
          />
        </div>

        {/* Users */}

        <section className="bg-white border border-[color:var(--p15)] rounded-md overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-3 sm:px-5 py-4 border-b-2 border-[color:var(--s)]">
            <h2 className="church-heading text-xl sm:text-2xl font-bold text-[color:var(--p)]">
              سجل المستخدمين
            </h2>

            <button
              onClick={fetchUsers}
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
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12 sm:py-16">
              <Cross
                size={36}
                className="mx-auto text-[color:var(--s50)] mb-3"
              />
              <p className="font-semibold text-[color:var(--p70)]">
                لا توجد حسابات مطابقة لعرضها
              </p>
            </div>
          ) : (
            <>
              {/* ===== Desktop table (lg and up) ===== */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full min-w-[850px] text-right">
                  <thead className="bg-[color:var(--p04)] text-[color:var(--p)]">
                    <tr>
                      <th className="p-4 text-sm font-bold">المستخدم</th>
                      <th className="p-4 text-sm font-bold">البريد الإلكتروني</th>
                      <th className="p-4 text-sm font-bold">الهاتف</th>
                      <th className="p-4 text-sm font-bold">الدور</th>
                      <th className="p-4 text-sm font-bold">الحالة</th>
                      <th className="p-4 text-sm font-bold text-center">
                        الإجراءات
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredUsers.map((user) => {
                      const active = user.isActive !== false;

                      return (
                        <tr
                          key={user._id}
                          className="border-t border-[color:var(--p10)] hover:bg-[color:var(--p02)]"
                        >
                          <td className="p-4">
                            <p className="font-bold text-[color:var(--p)]">
                              {user.username}
                            </p>
                            <p className="text-xs text-[color:var(--p50)] mt-1">
                              {user.notes || "لا توجد ملاحظات"}
                            </p>
                          </td>

                          <td className="p-4 text-sm text-[color:var(--p80)]">
                            {user.email}
                          </td>

                          <td className="p-4 text-sm text-[color:var(--p80)]">
                            {user.phone || "-"}
                          </td>

                          <td className="p-4">
                            <RoleBadge name={user.RoleID?.Name} />
                          </td>

                          <td className="p-4">
                            <StatusDot active={active} />
                          </td>

                          <td className="p-4">
                            <div className="flex justify-center">
                              <UserActions user={user} {...actions} />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* ===== Mobile / tablet cards (below lg) ===== */}
              <div className="lg:hidden p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {filteredUsers.map((user) => {
                  const active = user.isActive !== false;

                  return (
                    <div
                      key={user._id}
                      className="rounded-md border border-[color:var(--p15)] p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-bold text-[color:var(--p)] break-words">
                            {user.username}
                          </p>
                          <p className="text-xs text-[color:var(--p50)] mt-1 break-words">
                            {user.notes || "لا توجد ملاحظات"}
                          </p>
                        </div>

                        <div className="shrink-0">
                          <StatusDot active={active} />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div className="min-w-0">
                          <p className="text-xs text-[color:var(--p60)] mb-1">
                            البريد الإلكتروني
                          </p>
                          <p className="text-[color:var(--p80)] break-all">
                            {user.email}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-[color:var(--p60)] mb-1">
                            الهاتف
                          </p>
                          <p className="text-[color:var(--p80)]">
                            {user.phone || "-"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3 border-t border-[color:var(--p10)]">
                        <RoleBadge name={user.RoleID?.Name} />
                        <UserActions user={user} {...actions} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </main>

      {/* Create / Update Modal */}

      {showForm && (
        <div
          className="church-root fixed inset-0 z-50 bg-[color:var(--p60)] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6"
          role="dialog"
          aria-modal="true"
          dir="rtl"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="bg-[color:var(--bg)] w-full max-w-2xl max-h-[92dvh] sm:max-h-[90vh] flex flex-col overflow-hidden rounded-t-2xl sm:rounded-md shadow-2xl border-t-4 border-[color:var(--s)]">
            <div className="shrink-0 bg-[color:var(--p)] text-[color:var(--bg)] flex items-center justify-between gap-3 p-3 sm:p-5">
              <div className="flex items-center gap-3 min-w-0">
                <Cross size={20} className="text-[color:var(--bg)] shrink-0" />
                <div className="min-w-0">
                  <h2 className="church-heading text-xl sm:text-2xl font-bold truncate">
                    {editingUser
                      ? "تعديل بيانات المستخدم"
                      : "إضافة مستخدم جديد"}
                  </h2>
                  <p className="text-xs text-[color:var(--bg70)] mt-0.5">
                    يُرجى إدخال بيانات الحساب وتحديد الدور المناسب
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
              className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 md:p-7"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Username */}

                <div>
                  <label className={labelCls}>اسم المستخدم</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    className={inputCls}
                    placeholder="الاسم الكامل"
                  />
                </div>

                {/* Role - Create & Update */}

                <div>
                  <label className={labelCls}>دور المستخدم</label>

                  <select
                    name={editingUser ? "roleId" : "roleName"}
                    value={editingUser ? formData.roleId : formData.roleName}
                    onChange={handleChange}
                    required
                    className={inputCls}
                  >
                    <option value="">اختر الدور</option>

                    {roles.map((role) => (
                      <option
                        key={role._id}
                        value={editingUser ? role._id : role.Name}
                      >
                        {role.Name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Email */}

                <div>
                  <label className={labelCls}>البريد الإلكتروني</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={inputCls}
                    placeholder="example@email.com"
                  />
                </div>

                {/* Password - Create Only */}

                {!editingUser && (
                  <div>
                    <label className={labelCls}>كلمة المرور</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength={8}
                      className={inputCls}
                      placeholder="٨ أحرف على الأقل"
                    />
                  </div>
                )}

                {/* Phone */}

                <div>
                  <label className={labelCls}>رقم الهاتف</label>
                  <input
                    type="tel"
                    inputMode="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={inputCls}
                    placeholder="رقم الهاتف"
                  />
                </div>

                {/* Notes */}

                <div className="md:col-span-2">
                  <label className={labelCls}>ملاحظات</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={3}
                    className={`${inputCls} resize-none`}
                    placeholder="أي ملاحظات إضافية"
                  />
                </div>
              </div>

              {editingUser && (
                <p className="text-xs text-[color:var(--p60)] mt-4">
                  تعديل كلمة المرور غير متاح من هذه الشاشة حاليًا.
                </p>
              )}

              <div className="flex flex-col-reverse sm:flex-row gap-3 mt-6 sm:mt-8 pt-5 border-t border-[color:var(--p15)]">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="flex-1 py-3 rounded-md border border-[color:var(--p25)] text-[color:var(--p)] font-semibold hover:bg-white disabled:opacity-50"
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-md bg-[color:var(--s)] text-[color:var(--bg)] font-bold hover:brightness-110 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      جارٍ الحفظ...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      {editingUser ? "حفظ التعديلات" : "إنشاء الحساب"}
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

// =========================================
// Summary Item
// =========================================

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

// =========================================
// Role Badge
// =========================================

function RoleBadge({ name }) {
  return (
    <span className="inline-flex items-center gap-1.5 border border-[color:var(--s)] text-[color:var(--p)] px-3 py-1 rounded text-xs font-semibold">
      <ShieldCheck size={14} className="text-[color:var(--s)]" />
      {name || "غير محدد"}
    </span>
  );
}

// =========================================
// Status Dot
// =========================================

function StatusDot({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-xs font-semibold whitespace-nowrap ${
        active ? "text-[#2F5D4A]" : "text-[#6E1F2B]"
      }`}
    >
      <span
        className={`w-2 h-2 rounded-md ${
          active ? "bg-[#2F5D4A]" : "bg-[#6E1F2B]"
        }`}
      />
      {active ? "مفعّل" : "معطّل"}
    </span>
  );
}

// =========================================
// User Actions (shared by table + cards)
// =========================================

function UserActions({ user, actionId, onEdit, onToggle, onDelete }) {
  const active = user.isActive !== false;
  const busy = actionId === user._id;

  return (
    <div className="flex items-center justify-center gap-2">
      <button
        onClick={() => onEdit(user)}
        title="تعديل بيانات المستخدم"
        aria-label="تعديل بيانات المستخدم"
        className="p-2.5 rounded-md border border-[color:var(--p25)] text-[color:var(--p)] hover:bg-[color:var(--p)] hover:text-[color:var(--bg)] transition"
      >
        <Pencil size={17} />
      </button>

      <button
        onClick={() => onToggle(user)}
        disabled={busy}
        title={active ? "تعطيل الحساب" : "تفعيل الحساب"}
        aria-label={active ? "تعطيل الحساب" : "تفعيل الحساب"}
        className="p-2.5 rounded-md border border-[color:var(--s)] text-[color:var(--s)] hover:bg-[color:var(--s)] hover:text-[color:var(--bg)] transition disabled:opacity-40"
      >
        {busy ? (
          <Loader2 size={17} className="animate-spin" />
        ) : active ? (
          <UserX size={17} />
        ) : (
          <UserCheck size={17} />
        )}
      </button>

      <button
        onClick={() => onDelete(user)}
        disabled={busy}
        title="حذف الحساب"
        aria-label="حذف الحساب"
        className="p-2.5 rounded-md border border-[#6E1F2B]/50 text-[#6E1F2B] hover:bg-[#6E1F2B] hover:text-white transition disabled:opacity-40"
      >
        <Trash2 size={17} />
      </button>
    </div>
  );
}

export default UsersManagement;