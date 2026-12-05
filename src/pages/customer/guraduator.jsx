
import React, { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Edit,
  User,
  Phone,
  MapPin,
  Briefcase,
  CheckCircle,
  XCircle,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  X,
  Save,
  Users,
  UserCheck,
  UserX,
  IdCard,
  ShieldCheck,
} from "lucide-react";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useSystemSettings } from "../../context/shareInfo";
import { showAlertConfirm } from "../../services/alertConfirm";
import { CopticCross } from "../../services/cross";
import { useNavigate } from "react-router-dom";

const fontStyles = `
@import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;500;600;700;800&display=swap');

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

    --s50: color-mix(in srgb, var(--s) 50%, transparent);
    --s30: color-mix(in srgb, var(--s) 30%, transparent);
    --s10: color-mix(in srgb, var(--s) 10%, transparent);

    --bg70: color-mix(in srgb, var(--bg) 70%, transparent);

    font-family: 'Cairo', sans-serif;
    color: var(--p);
}

.church-root .church-heading {
    font-family: 'Amiri', serif;
}

.church-root input,
.church-root select {
    font-family: 'Cairo', sans-serif;
}

.church-root input:focus,
.church-root select:focus {
    outline: none;
    border-color: var(--s);
    box-shadow: 0 0 0 3px var(--s10);
}
`;

const inputBase =
  "w-full pr-11 pl-4 py-3 rounded-lg border border-[color:var(--p20)] bg-[color:var(--p04)] text-base sm:text-sm";

const CrossIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 3V21M5 9H19"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

// ========================================
// Initial Form
// ========================================

const initialForm = {
  Name: "",
  NationalID: "",
  Country: "",
  Activity: "",
  Phone: "",
  type: "Guarantor",
};

export default function GuarantorManagement() {
  const { settings } = useSystemSettings();

  // ========================================
  // States
  // ========================================

  const [guarantors, setGuarantors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    totalCustomers: 0,
    currentPage: 1,
    totalPages: 0,
    pageLimit: 10,
  });

  const [showModal, setShowModal] = useState(false);
  const [editingGuarantor, setEditingGuarantor] = useState(null);

  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  // ========================================
  // Lock page scroll while modal is open
  // ========================================

  useEffect(() => {
    if (!showModal) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [showModal]);

  // ========================================
  // Get Guarantors
  // ========================================

  const getGuarantors = async () => {
    try {
      setLoading(true);

      const response = await api.get("/customer", {
        params: {
          search,
          page,
          limit: 10,
          type: "Guarantor",
        },
      });

      if (response.data.success) {
        setGuarantors(response.data.data || []);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error("Get Guarantors Error:", error);

      showAlert({
        title: "حدث خطأ أثناء تحميل بيانات الضامنين",
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getGuarantors();
  }, [page, search]);

  // ========================================
  // Search
  // ========================================

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  // ========================================
  // Modal
  // ========================================

  const openAddModal = () => {
    setEditingGuarantor(null);

    setFormData({
      ...initialForm,
      type: "Guarantor",
    });

    setShowModal(true);
  };

  const openEditModal = (guarantor) => {
    setEditingGuarantor(guarantor);

    setFormData({
      Name: guarantor.Name || "",
      NationalID: guarantor.NationalID || "",
      Country: guarantor.Country || "",
      Activity: guarantor.Activity || "",
      Phone: guarantor.Phone || "",
      type: "Guarantor",
    });

    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingGuarantor(null);
    setFormData(initialForm);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ========================================
  // Create / Update Guarantor
  // ========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      // Force type to Guarantor
      const guarantorData = {
        ...formData,
        type: "Guarantor",
      };

      let response;

      if (editingGuarantor) {
        response = await api.put(
          `/customer/${editingGuarantor._id}`,
          guarantorData
        );
      } else {
        response = await api.post("/customer", guarantorData);
      }

      if (response.data.success) {
        showAlert({
          icon: "success",
          title: response.data.message,
        });

        setShowModal(false);
        setEditingGuarantor(null);
        setFormData(initialForm);

        await getGuarantors();
      }
    } catch (error) {
      console.error(
        "Save Guarantor Error:",
        error.response?.data || error
      );

      showAlert({
        icon: "error",
        title:
          error.response?.data?.message ||
          error.response?.data?.errors ||
          "حدث خطأ أثناء حفظ بيانات الضامن",
      });
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // Activate / Deactivate Guarantor
  // ========================================

  const toggleGuarantorStatus = async (guarantor) => {
    const isActive = guarantor.isActive;

    const confirmed = await showAlertConfirm({
      title: isActive
        ? "هل أنت متأكد من إيقاف الضامن؟"
        : "هل أنت متأكد من تفعيل الضامن؟",

      icon: isActive ? "warning" : "info",

      confirmButtonText: isActive
        ? "نعم، إيقاف الضامن"
        : "نعم، تفعيل الضامن",

      cancelButtonText: "إلغاء",
    });

    if (!confirmed.isConfirmed) return;

    try {
      const endpoint = isActive
        ? `/customer/${guarantor._id}/deactivate`
        : `/customer/${guarantor._id}/activate`;

      const response = await api.patch(endpoint);

      if (response.data.success) {
        showAlert({
          icon: "success",
          title: response.data.message,
        });

        await getGuarantors();
      }
    } catch (error) {
      console.error("Toggle Guarantor Error:", error);

      showAlert({
        icon: "error",
        title:
          error.response?.data?.message ||
          error.response?.data?.errors ||
          "حدث خطأ أثناء تغيير حالة الضامن",
      });
    }
  };

  // ========================================
  // Pagination
  // ========================================

  const goToPage = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;

    setPage(newPage);
  };

  // ========================================
  // Render
  // ========================================

  return (
    <div
      className="w-full min-w-0 church-root min-h-screen "
      dir="rtl"
    >
      <style>{fontStyles}</style>

      {/* ================= HEADER ================= */}

      <div className="bg-[color:var(--p)] text-[color:var(--bg)] overflow-hidden shadow-lg mb-5 sm:mb-7">
        <div className="p-4 sm:p-6 md:p-8 flex flex-col md:flex-row justify-between md:items-center gap-4 md:gap-5">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-11 h-11 sm:w-14 sm:h-14 shrink-0 rounded-lg bg-white/10 flex items-center justify-center">
              <CopticCross
                size={24}
                className="text-[color:var(--s)]"
              />
            </div>

            <div className="min-w-0">
              <h1 className="church-heading text-2xl sm:text-3xl font-bold">
                إدارة الضامنين
              </h1>

              <p className="text-xs sm:text-sm opacity-75 mt-1 truncate">
                {settings?.churchName ||
                  "نظام إدارة القروض والخدمات المالية"}
              </p>
            </div>
          </div>

          <button
            onClick={openAddModal}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-[color:var(--bg)] text-[color:var(--p)] px-5 py-3 rounded-lg font-bold hover:opacity-90 transition"
          >
            <Plus size={19} />
            إضافة ضامن جديد
          </button>
        </div>

        
      </div>

      {/* ================= STATISTICS ================= */}

      <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-5 sm:mb-7">
        <StatCard
          title="إجمالي الضامنين"
          value={pagination.totalCustomers}
          icon={<Users size={23} />}
        />

        <StatCard
          title="الضامنون النشطون"
          value={guarantors.filter((g) => g.isActive).length}
          icon={<UserCheck size={23} />}
        />

        <div className="sm:col-span-2 lg:col-span-1">
          <StatCard
            title="الضامنون الموقوفون"
            value={guarantors.filter((g) => !g.isActive).length}
            icon={<UserX size={23} />}
          />
        </div>
      </div>

      {/* ================= MAIN CONTENT ================= */}

      <div className=" p-3 bg-white rounded-lg border border-[color:var(--p15)] shadow-sm overflow-hidden">
        {/* Search Header */}

        <div className="p-3 sm:p-5 md:p-6 border-b border-[color:var(--p10)] flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h2 className="church-heading text-xl sm:text-2xl font-bold">
              سجل الضامنين
            </h2>

            <p className="text-xs sm:text-sm text-[color:var(--p60)] mt-1">
              عرض وإدارة بيانات الضامنين المسجلين بالنظام
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search
              size={19}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[color:var(--p50)]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="ابحث بالاسم أو الرقم القومي أو الهاتف..."
              className={inputBase}
            />
          </div>
        </div>

        {/* ================= LOADING / EMPTY ================= */}

        {loading ? (
          <div className="text-center p-10 sm:p-12">
            <RefreshCw
              className="animate-spin mx-auto mb-3 text-[color:var(--s)]"
              size={28}
            />

            <p className="text-sm text-[color:var(--p60)]">
              جاري تحميل بيانات الضامنين...
            </p>
          </div>
        ) : guarantors.length === 0 ? (
          <div className="text-center p-10 sm:p-12">
            <Users
              size={40}
              className="mx-auto mb-3 text-[color:var(--p25)]"
            />

            <p className="font-bold text-[color:var(--p)]">
              لا يوجد ضامنون
            </p>

            <p className="text-sm text-[color:var(--p50)] mt-1">
              لم يتم العثور على بيانات مطابقة للبحث
            </p>
          </div>
        ) : (
          <>
            {/* ===== Desktop table ===== */}

            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full min-w-[850px] text-right">
                <thead className="bg-[color:var(--p04)] text-[color:var(--p70)] text-sm">
                  <tr>
                    <th className="p-4 font-bold">الضامن</th>
                    <th className="p-4 font-bold">الرقم القومي</th>
                    <th className="p-4 font-bold">رقم الهاتف</th>
                    <th className="p-4 font-bold">القريه</th>
                    <th className="p-4 font-bold">الحالة</th>
                    <th className="p-4 font-bold text-center">الإجراءات</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[color:var(--p10)]">
                  {guarantors.map((guarantor) => (
                    <tr
                      key={guarantor._id}
                      className="hover:bg-[color:var(--p04)] transition"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
                            <User size={20} />
                          </div>

                          <span className="font-bold text-[color:var(--p)]">
                            {guarantor.Name}
                          </span>
                        </div>
                      </td>

                      <td className="p-4 text-sm font-semibold">
                        {guarantor.NationalID}
                      </td>

                      <td className="p-4 text-sm" dir="ltr">
                        {guarantor.Phone || "-"}
                      </td>

                      <td className="p-4 text-sm">
                        {guarantor.Country || "-"}
                      </td>


                      <td className="p-4">
                        <StatusBadge isActive={guarantor.isActive} />
                      </td>

                      <td className="p-4">
                        <div className="flex justify-center">
                          <GuarantorActions
                            guarantor={guarantor}
                            onEdit={openEditModal}
                            onToggle={toggleGuarantorStatus}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ===== Mobile / tablet cards ===== */}

            <div className="lg:hidden p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {guarantors.map((guarantor) => (
                <div
                  key={guarantor._id}
                  className="rounded-lg border border-[color:var(--p10)] p-4 flex flex-col gap-4"
                >
                  {/* Name + status */}

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
                        <User size={20} />
                      </div>

                      <p className="font-bold text-[color:var(--p)] break-words">
                        {guarantor.Name}
                      </p>
                    </div>

                    <div className="shrink-0">
                      <StatusBadge isActive={guarantor.isActive} />
                    </div>
                  </div>

                  {/* Info */}

                  <div className="grid grid-cols-2 gap-3 text-sm">
                      <InfoItem label=" نوع العميل">
                      <span className="font-semibold break-all">
                        {guarantor.type=="Customer" ? "عميل" : "ضامن" || "-"}
                      </span>
                    </InfoItem>

                    <InfoItem label="الرقم القومي">
                      <span className="font-semibold break-all">
                        {guarantor.NationalID || "-"}
                      </span>
                    </InfoItem>

                    <InfoItem label="رقم الهاتف">
                      <span dir="ltr" className="inline-block">
                        {guarantor.Phone || "-"}
                      </span>
                    </InfoItem>

                    <InfoItem label="القريه">
                      {guarantor.Country || "-"}
                    </InfoItem>

                    {/* <InfoItem label="النشاط">
                      {guarantor.Activity || "-"}
                    </InfoItem> */}
                  </div>

                  {/* Actions */}

                  <div className="pt-3 border-t border-[color:var(--p10)] flex justify-end">
                    <GuarantorActions
                      guarantor={guarantor}
                      onEdit={openEditModal}
                      onToggle={toggleGuarantorStatus}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ================= PAGINATION ================= */}

        {!loading && pagination.totalPages > 0 && (
          <div className="p-3 sm:p-5 border-t border-[color:var(--p10)] flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4">
            <p className="text-sm text-[color:var(--p60)]">
              إجمالي الضامنين:{" "}
              <span className="font-bold text-[color:var(--p)]">
                {pagination.totalCustomers}
              </span>
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
                className="p-2.5 rounded-lg border border-[color:var(--p20)] disabled:opacity-40 hover:bg-[color:var(--p04)]"
              >
                <ChevronRight size={19} />
              </button>

              <span className="text-sm font-bold whitespace-nowrap">
                صفحة {pagination.currentPage} من {pagination.totalPages}
              </span>

              <button
                onClick={() => goToPage(page + 1)}
                disabled={page >= pagination.totalPages}
                className="p-2.5 rounded-lg border border-[color:var(--p20)] disabled:opacity-40 hover:bg-[color:var(--p04)]"
              >
                <ChevronLeft size={19} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================= GUARANTOR MODAL ================= */}

      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="bg-white w-full max-w-2xl rounded-t-2xl sm:rounded-lg shadow-2xl max-h-[92dvh] sm:max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}

            <div className="shrink-0 bg-[color:var(--p)] text-[color:var(--bg)] p-3 sm:p-5 flex justify-between items-center gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 rounded-lg bg-white/10 flex items-center justify-center">
                  <CrossIcon />
                </div>

                <div className="min-w-0">
                  <h2 className="church-heading text-xl sm:text-2xl font-bold truncate">
                    {editingGuarantor
                      ? "تعديل بيانات الضامن"
                      : "إضافة ضامن جديد"}
                  </h2>

                  <p className="text-xs opacity-70 mt-1">
                    أدخل بيانات الضامن الأساسية
                  </p>
                </div>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="p-2 shrink-0 rounded-lg hover:bg-white/10 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            {/* Modal Form */}

            <form
              onSubmit={handleSubmit}
              className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
  
              
                <FormInput
                  label="اسم الضامن"
                  name="Name"
                  value={formData.Name}
                  onChange={handleChange}
                  icon={<User size={18} />}
                  required
                />

                {/* <FormInput
                  label="الرقم التعريفي"
                  name="ID"
                  value={formData.ID}
                  onChange={handleChange}
                  icon={<IdCard size={18} />}
                  required
                  maxLength={14}
                /> */}

                <FormInput
                  label="الرقم القومي"
                  name="NationalID"
                  value={formData.NationalID}
                  onChange={handleChange}
                  icon={<IdCard size={18} />}
                  required
                  maxLength={14}
                  inputMode="numeric"
                />

                <FormInput
                  label="رقم الهاتف"
                  name="Phone"
                  value={formData.Phone}
                  onChange={handleChange}
                  icon={<Phone size={18} />}
                  inputMode="tel"
                />

                <FormInput
                  label="القريه"
                  name="Country"
                  value={formData.Country}
                  onChange={handleChange}
                  icon={<MapPin size={18} />}
                />
{/* 
                <div className="md:col-span-2">
                  <FormInput
                    label="النشاط"
                    name="Activity"
                    value={formData.Activity}
                    onChange={handleChange}
                    icon={<Briefcase size={18} />}
                  />
                </div> */}
              </div>

              {/* Buttons */}

              <div className="flex flex-col-reverse sm:flex-row gap-3 mt-6 sm:mt-8 pt-5 border-t border-[color:var(--p10)]">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="sm:w-32 py-3 rounded-lg border border-[color:var(--p20)] text-[color:var(--p)] font-bold hover:bg-[color:var(--p04)] disabled:opacity-50"
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 flex justify-center items-center gap-2 bg-[color:var(--p)] text-white py-3 rounded-lg font-bold hover:opacity-90 disabled:opacity-60"
                >
                  {saving ? (
                    <RefreshCw size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}

                  {saving ? "جاري الحفظ..." : "حفظ البيانات"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ========================================
// Guarantor Actions
// ========================================

function GuarantorActions({ guarantor, onEdit, onToggle }) {
  const navigate = useNavigate();
  return (
    <div className="flex justify-center gap-2">
      <button
        onClick={() => onEdit(guarantor)}
        title="تعديل بيانات الضامن"
        className="p-2.5 rounded-lg bg-[color:var(--p10)] text-[color:var(--p)] hover:bg-[color:var(--p20)] transition"
      >
        <Edit size={18} />
      </button>

      <button
        onClick={() => onToggle(guarantor)}
        title={guarantor.isActive ? "إيقاف الضامن" : "تفعيل الضامن"}
        className={`p-2.5 rounded-lg transition ${
          guarantor.isActive
            ? "bg-red-50 text-red-700 hover:bg-red-100"
            : "bg-green-50 text-green-700 hover:bg-green-100"
        }`}
      >
        {guarantor.isActive ? (
          <UserX size={18} />
        ) : (
          <UserCheck size={18} />
        )}
      </button>

      <button
            className="flex items-center gap-2 justify-center p-1 px-2 bg-blue-100 rounded-lg"
        onClick={() =>
          navigate(`/gurantors/${guarantor._id}/guaranteed-loans`)
        }
      >
        <ShieldCheck size={18} />
        القروض التي يضمنها
      </button>
    </div>
  );
}

// ========================================
// Info Item
// ========================================

function InfoItem({ label, children }) {
  return (
    <div className="p-3 rounded-lg bg-[color:var(--p04)] min-w-0">
      <p className="text-xs text-[color:var(--p60)] mb-1">{label}</p>

      <div className="text-[color:var(--p)] break-words">{children}</div>
    </div>
  );
}

// ========================================
// Statistics Card
// ========================================

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-lg border border-[color:var(--p15)] p-4 sm:p-5 shadow-sm h-full">
      <div className="flex justify-between items-center gap-3">
        <div className="min-w-0">
          <p className="text-sm text-[color:var(--p60)]">{title}</p>

          <h3 className="text-2xl sm:text-3xl font-extrabold text-[color:var(--p)] mt-2">
            {value}
          </h3>
        </div>

        <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
          {icon}
        </div>
      </div>

      <div className="h-1 bg-[color:var(--s30)] rounded-md mt-4 sm:mt-5" />
    </div>
  );
}

// ========================================
// Status Badge
// ========================================

function StatusBadge({ isActive }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap ${
        isActive
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-700"
      }`}
    >
      {isActive ? <CheckCircle size={14} /> : <XCircle size={14} />}

      {isActive ? "نشط" : "موقوف"}
    </span>
  );
}

// ========================================
// Form Input
// ========================================

function FormInput({
  label,
  name,
  value,
  onChange,
  icon,
  required = false,
  maxLength,
  inputMode,
})  {
  return (
    <div>
      <label className="block text-sm font-bold text-[color:var(--p)] mb-2">
        {label}
        {required && <span className="text-red-600 mr-1">*</span>}
      </label>

      <div className="relative">
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--p50)]">
          {icon}
        </div>

        <input
          type="text"
          inputMode={inputMode}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          maxLength={maxLength}
          className={inputBase}
        />
      </div>
    </div>
  );
}
