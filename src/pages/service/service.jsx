import React, { useEffect, useState } from "react";

import {
  Search, Plus, Edit, Eye, Layers, Wallet, CircleDollarSign, Tag,
  FileText, CheckCircle, XCircle, RefreshCw, ChevronRight,
  ChevronLeft, X, Save, Power, PowerOff, Filter,
} from "lucide-react";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { showAlertConfirm } from "../../services/alertConfirm";
import { useSystemSettings } from "../../context/shareInfo";
import { CopticCross } from "../../services/cross";

// ========================================
// Styles
// ========================================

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

    font-family: 'Cairo', sans-serif;
    color: var(--p);
}

.church-root .church-heading {
    font-family: 'Amiri', serif;
}

.church-root input,
.church-root select,
.church-root textarea {
    font-family: 'Cairo', sans-serif;
}

.church-root input:focus,
.church-root select:focus,
.church-root textarea:focus {
    outline: none;
    border-color: var(--s);
    box-shadow: 0 0 0 3px var(--s10);
}
`;

// ========================================
// Helpers
// ========================================

const initialForm = {
  name: "",
  code: "",
  description: "",
  openingBalance: "0",
};

const getLocalDate = () => {
    const now = new Date();

    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const initialMoneyForm = {
    amount: "",
    note: "",
    date: getLocalDate()
};
// Shared input classes: text-base on mobile prevents iOS auto-zoom on focus
const inputBase =
  "w-full pr-11 pl-4 py-3 rounded-lg border border-[color:var(--p20)] bg-[color:var(--p04)] text-base sm:text-sm";

const toNumber = (value) => Number(value?.$numberDecimal ?? value ?? 0);

// ========================================
// Main Component
// ========================================

export default function ServiceManagement() {
  const { settings } = useSystemSettings();

  // ================================
  // States
  // ================================
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalServices: 0,
    currentPage: 1,
    totalPages: 0,
    limit: 10,
  });

  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const [showMoneyModal, setShowMoneyModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [moneyForm, setMoneyForm] = useState(initialMoneyForm);
  const [addingMoney, setAddingMoney] = useState(false);
  const [moneyAction, setMoneyAction] = useState("deposit");

  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedDetailsService, setSelectedDetailsService] = useState(null);

  // ================================
  // Lock page scroll while a modal is open
  // ================================
  const anyModalOpen = showModal || showMoneyModal || showDetailsModal;

  useEffect(() => {
    if (!anyModalOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [anyModalOpen]);

  // ================================
  // Details modal
  // ================================
  const openDetailsModal = (service) => {
    setSelectedDetailsService(service);
    setShowDetailsModal(true);
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedDetailsService(null);
  };

  // ================================
  // Get Services
  // ================================
  const getServices = async () => {
    try {
      setLoading(true);

      const response = await api.get("/service", {
        params: {
          search,
          page,
          limit: 10,
          ...(statusFilter !== "" && { isActive: statusFilter }),
        },
      });

      if (response.data.success) {
        setServices(response.data.data || []);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error("Get Services Error:", error);
      showAlert({
        title: "حدث خطأ أثناء تحميل بيانات الخدمات",
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getServices();
  }, [page, search, statusFilter]);

  // ================================
  // Search / Filter
  // ================================
  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  // ================================
  // Add / Edit Modal
  // ================================
  const openAddModal = () => {
    setEditingService(null);
    setFormData(initialForm);
    setShowModal(true);
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name || "",
      code: service.code || "",
      description: service.description || "",
      openingBalance: "0",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingService(null);
    setFormData(initialForm);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ================================
  // Add Money Modal
  // ================================
  const openMoneyModal = (service) => {
      setSelectedService(service);
      setMoneyForm(initialMoneyForm);
      setMoneyAction("deposit");
      setShowMoneyModal(true);
  };

  const closeMoneyModal = () => {
    if (addingMoney) return;
    setShowMoneyModal(false);
    setSelectedService(null);
    setMoneyForm(initialMoneyForm);
  };

  const handleMoneyChange = (e) => {
    const { name, value } = e.target;
    setMoneyForm((prev) => ({ ...prev, [name]: value }));
  };

  // ================================
  // Create / Update Service
  // ================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    // if (!formData.name.trim() || !formData.code.trim()) {
    //   showAlert({
    //     title: "اسم الخدمة وكود الخدمة مطلوبان",
    //     icon: "warning",
    //   });
    //   return;
    // }

    if (!editingService) {
      const balance = Number(formData.openingBalance);

      if (
        formData.openingBalance.trim() === "" ||
        !Number.isFinite(balance) ||
        balance < 0
      ) {
        showAlert({
          title: "من فضلك أدخل رصيدًا افتتاحيًا صحيحًا",
          icon: "warning",
        });
        return;
      }
    }

    try {
      setSaving(true);

      let response;

      if (editingService) {
        // Balance fields are intentionally excluded.
        const updateData = {
          name: formData.name.trim(),
          code: formData.code.trim().toUpperCase(),
          description: formData.description.trim(),
        };

        response = await api.put(`/service/${editingService._id}`, updateData);
      } else {
        const createData = {
          name: formData.name.trim(),
          code: formData.code.trim().toUpperCase(),
          description: formData.description.trim(),
          openingBalance: formData.openingBalance,
        };

        response = await api.post("/service", createData);
      }

      if (response.data.success) {
        showAlert({ icon: "success", title: response.data.message });

        setShowModal(false);
        setEditingService(null);
        setFormData(initialForm);

        await getServices();
      }
    } catch (error) {
      console.error("Save Service Error:", error);
      showAlert({
        icon: "error",
        title:
          error.response?.data?.message || "حدث خطأ أثناء حفظ بيانات الخدمة",
      });
    } finally {
      setSaving(false);
    }
  };

  // ================================
  // Add Money To Service
  // ================================
// Add / Withdraw Money From Service
const handleAddMoney = async (e) => {
    e.preventDefault();

    const amount = Number(moneyForm.amount);

    if (
        moneyForm.amount.trim() === "" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        showAlert({
            title: "من فضلك أدخل مبلغًا صحيحًا",
            icon: "warning"
        });
        return;
    }

    // Prevent withdrawing more than current balance
    if (
        moneyAction === "withdraw" &&
        amount > toNumber(selectedService.currentBalance)
    ) {
        showAlert({
            title: "المبلغ أكبر من الرصيد الحالي",
            icon: "warning"
        });
        return;
    }

    try {
        setAddingMoney(true);

        const endpoint =
            moneyAction === "deposit"
                ? `/service/${selectedService._id}/addMoney`
                : `/service/${selectedService._id}/withdrawMoney`;

        const response = await api.patch(endpoint, {
            amount,
            note: moneyForm.note.trim(),
            date: moneyForm.date
        });

        if (response.data.success) {
            showAlert({
                icon: "success",
                title: response.data.message
            });

            setShowMoneyModal(false);
            setSelectedService(null);
            setMoneyForm(initialMoneyForm);
            setMoneyAction("deposit");

            await getServices();
        }
    } catch (error) {
        console.error("Service Money Operation Error:", error);

        showAlert({
            icon: "error",
            title:
                error.response?.data?.message ||
                (moneyAction === "deposit"
                    ? "حدث خطأ أثناء إضافة المبلغ"
                    : "حدث خطأ أثناء سحب المبلغ")
        });
    } finally {
        setAddingMoney(false);
    }
};

  // ================================
  // Activate / Deactivate Service
  // ================================
  const toggleServiceStatus = async (service) => {
    const isActive = service.isActive;

    const confirmed = await showAlertConfirm({
      title: isActive
        ? "هل أنت متأكد من تعطيل الخدمة؟"
        : "هل أنت متأكد من تفعيل الخدمة؟",
      icon: isActive ? "warning" : "info",
      confirmButtonText: isActive ? "نعم، تعطيل الخدمة" : "نعم، تفعيل الخدمة",
      cancelButtonText: "إلغاء",
    });

    if (!confirmed.isConfirmed) return;

    try {
      const endpoint = isActive
        ? `/service/${service._id}/deactivate`
        : `/service/${service._id}/activate`;

      const response = await api.patch(endpoint);

      if (response.data.success) {
        showAlert({ icon: "success", title: response.data.message });
        await getServices();
      }
    } catch (error) {
      console.error("Toggle Service Error:", error);
      showAlert({
        icon: "error",
        title:
          error.response?.data?.message || "حدث خطأ أثناء تغيير حالة الخدمة",
      });
    }
  };

  // ================================
  // Pagination
  // ================================
  const goToPage = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    setPage(newPage);
  };

  // ================================
  // Currency Formatter
  // ================================
  const formatBalance = (value) => {
    const amount = toNumber(value);

    if (!Number.isFinite(amount)) return "0.00";

    return new Intl.NumberFormat("en-EG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const actions = {
    onDetails: openDetailsModal,
    onEdit: openEditModal,
    onToggle: toggleServiceStatus,
    onAddMoney: openMoneyModal,
  };

  // ================================
  // Render
  // ================================
  return (
    <div
      className="w-full min-w-0 church-root min-h-screen "
      dir="rtl"
    >
      <style>{fontStyles}</style>

      {/* ================= HEADER ================= */}
      <div className="bg-[color:var(--p)] text-[color:var(--bg)]  overflow-hidden shadow-lg mb-5 sm:mb-7">
        <div className="p-4 sm:p-6 md:p-8 flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-11 h-11 sm:w-14 sm:h-14 shrink-0 rounded-lg bg-white/10 flex items-center justify-center">
                        <CopticCross size={24} className="text-[color:var(--s)]" />
            </div>

            <div className="min-w-0">
              <h1 className="church-heading text-2xl sm:text-3xl font-bold">
                إدارة الخدمات
              </h1>
              <p className="text-xs sm:text-sm opacity-75 mt-1 truncate">
                {settings?.churchName || "نظام إدارة القروض والخدمات المالية"}
              </p>
            </div>
          </div>

          <button
            onClick={openAddModal}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-[color:var(--bg)] text-[color:var(--p)] px-5 py-3 rounded-lg font-bold hover:opacity-90 transition"
          >
            <Plus size={19} />
            إضافة خدمة جديدة
          </button>
        </div>

        
      </div>

      {/* ================= STATISTICS ================= */}
      <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-5">
        <StatCard
          title="إجمالي الخدمات"
          value={pagination.totalServices}
          icon={<Layers size={23} />}
        />
        <StatCard
          title="الخدمات النشطة في الصفحة"
          value={services.filter((s) => s.isActive).length}
          icon={<CheckCircle size={23} />}
        />
        <div className="sm:col-span-2 lg:col-span-1">
          <StatCard
            title="الخدمات الموقوفة في الصفحة"
            value={services.filter((s) => !s.isActive).length}
            icon={<XCircle size={23} />}
          />
        </div>
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="p-3 bg-white rounded-lg overflow-hidden border border-[color:var(--p15)] shadow-sm">
        {/* Search Header */}
        <div className="p-3 sm:p-5 md:p-6 border-b border-[color:var(--p10)]">
          <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
            <div>
              <h2 className="church-heading text-xl sm:text-2xl font-bold">
                سجل الخدمات
              </h2>
              <p className="text-xs sm:text-sm text-[color:var(--p60)] mt-1">
                عرض وإدارة الخدمات والأرصدة الخاصة بها
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              {/* Search */}
              <div className="relative w-full sm:flex-1 lg:w-72 lg:flex-none">
                <Search
                  size={19}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[color:var(--p50)]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="ابحث باسم الخدمة أو الكود..."
                  className={inputBase}
                />
              </div>

              {/* Status Filter */}
              <div className="relative w-full sm:w-48">
                <Filter
                  size={17}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--p50)] pointer-events-none"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => handleStatusFilter(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 rounded-lg border border-[color:var(--p20)] bg-[color:var(--p04)] text-base sm:text-sm appearance-none"
                >
                  <option value="">كل الحالات</option>
                  <option value="true">الخدمات النشطة</option>
                  <option value="false">الخدمات الموقوفة</option>
                </select>
              </div>
            </div>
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
              جاري تحميل بيانات الخدمات...
            </p>
          </div>
        ) : services.length === 0 ? (
          <div className="text-center p-10 sm:p-12">
            <Layers
              size={40}
              className="mx-auto mb-3 text-[color:var(--p25)]"
            />
            <p className="font-bold text-[color:var(--p)]">لا توجد خدمات</p>
            <p className="text-sm text-[color:var(--p50)] mt-1">
              لم يتم العثور على خدمات مطابقة للبحث
            </p>
          </div>
        ) : (
          <>
            {/* ===== Desktop table (lg and up) ===== */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full min-w-[900px] text-right">
                <thead className="bg-[color:var(--p04)] text-[color:var(--p70)] text-sm">
                  <tr>
                    <th className="p-4 font-bold">الخدمة</th>
                    {/* <th className="p-4 font-bold">الكود</th> */}
                    <th className="p-4 font-bold">الرصيد الافتتاحي</th>
                    <th className="p-4 font-bold">الرصيد الحالي</th>
                    <th className="p-4 font-bold">الوصف</th>
                    <th className="p-4 font-bold">الحالة</th>
                    <th className="p-4 font-bold text-center">الإجراءات</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[color:var(--p10)]">
                  {services.map((service) => (
                    <tr
                      key={service._id}
                      className="hover:bg-[color:var(--p04)] transition"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
                            <Layers size={20} />
                          </div>
                          <span className="font-bold text-[color:var(--p)]">
                            {service.name}
                          </span>
                        </div>
                      </td>

                      {/* <td className="p-4">
                        <span
                          dir="ltr"
                          className="inline-block font-bold text-sm bg-[color:var(--p04)] px-3 py-1.5 rounded-lg"
                        >
                          {service.code}
                        </span>
                      </td> */}

                      <td className="p-4">
                        <BalanceText
                          icon={<Wallet size={16} />}
                          value={formatBalance(service.openingBalance)}
                        />
                      </td>

                      <td className="p-4">
                        <BalanceText
                          icon={<CircleDollarSign size={17} />}
                          value={formatBalance(service.currentBalance)}
                          strong
                        />
                      </td>

                      <td className="p-4 text-sm text-[color:var(--p70)] max-w-[200px]">
                        <span className="line-clamp-2">
                          {service.description || "-"}
                        </span>
                      </td>

                      <td className="p-4">
                        <StatusBadge isActive={service.isActive} />
                      </td>

                      <td className="p-4">
                        <div className="flex justify-center">
                          <ServiceActions service={service} {...actions} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ===== Mobile / tablet cards (below lg) ===== */}
            <div className="lg:hidden p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {services.map((service) => (
                <div
                  key={service._id}
                  className="rounded-lg border border-[color:var(--p10)] p-4 flex flex-col gap-4"
                >
                  {/* Name + status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
                        <Layers size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[color:var(--p)] break-words">
                          {service.name}
                        </p>
                        <span
                          dir="ltr"
                          className="inline-block mt-1 font-bold text-xs bg-[color:var(--p04)] px-2 py-1 rounded-md"
                        >
                          {service.code}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <StatusBadge isActive={service.isActive} />
                    </div>
                  </div>

                  {/* Balances */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-[color:var(--p04)]">
                      <p className="text-xs text-[color:var(--p60)] mb-1">
                        الرصيد الافتتاحي
                      </p>
                      <BalanceText
                        icon={<Wallet size={15} />}
                        value={formatBalance(service.openingBalance)}
                      />
                    </div>

                    <div className="p-3 rounded-lg bg-[color:var(--p04)]">
                      <p className="text-xs text-[color:var(--p60)] mb-1">
                        الرصيد الحالي
                      </p>
                      <BalanceText
                        icon={<CircleDollarSign size={16} />}
                        value={formatBalance(service.currentBalance)}
                        strong
                      />
                    </div>
                  </div>

                  {/* Description */}
                  {service.description && (
                    <p className="text-sm text-[color:var(--p70)] line-clamp-2">
                      {service.description}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="pt-3 border-t border-[color:var(--p10)] flex justify-end">
                    <ServiceActions service={service} {...actions} />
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
              إجمالي النتائج:
              <span className="font-bold text-[color:var(--p)] mr-1">
                {pagination.totalServices}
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

      {/* ================= SERVICE MODAL ================= */}
      {showModal && (
        <ModalShell maxWidth="max-w-2xl" z="z-50" onBackdrop={closeModal}>
          <ModalHeader
            icon={<Layers size={23} />}
            title={editingService ? "تعديل بيانات الخدمة" : "إضافة خدمة جديدة"}
            subtitle="أدخل بيانات الخدمة الأساسية"
            onClose={closeModal}
            disabled={saving}
          />

          <form
            onSubmit={handleSubmit}
            className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
              <FormInput
                label="اسم الخدمة"
                name="name"
                value={formData.name}
                onChange={handleChange}
                icon={<Layers size={18} />}
                required
                maxLength={100}
              />

              {/* <FormInput
                label="كود الخدمة"
                name="code"
                value={formData.code}
                onChange={handleChange}
                icon={<Tag size={18} />}
                required
                maxLength={20}
              /> */}

              {!editingService && (
                <div className="">
                  <FormInput
                    label="الرصيد الافتتاحي"
                    name="openingBalance"
                    value={formData.openingBalance}
                    onChange={handleChange}
                    icon={<Wallet size={18} />}
                    type="number"
                    min="0"
                    step="0.01"
                    required
                  />
                  <p className="text-xs text-[color:var(--p50)] mt-2">
                    سيتم تعيين الرصيد الحالي مساويًا للرصيد الافتتاحي عند إنشاء
                    الخدمة
                  </p>
                </div>
              )}

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-[color:var(--p)] mb-2">
                  وصف الخدمة
                </label>

                <div className="relative">
                  <div className="absolute right-3 top-4 text-[color:var(--p50)]">
                    <FileText size={18} />
                  </div>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    maxLength={500}
                    rows={4}
                    placeholder="اكتب وصفًا مختصرًا للخدمة..."
                    className={`${inputBase} resize-none`}
                  />
                </div>

                <p className="text-xs text-[color:var(--p50)] mt-1 text-left">
                  {formData.description.length}/500
                </p>
              </div>
            </div>

            {editingService && (
              <div className="mt-5 p-4 rounded-lg bg-[color:var(--p04)] border border-[color:var(--p10)]">
                <div className="flex items-center gap-2 mb-3">
                  <Wallet size={18} className="text-[color:var(--s)]" />
                  <p className="font-bold text-sm">الأرصدة المالية</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-[color:var(--p60)]">
                      الرصيد الافتتاحي
                    </p>
                    <p className="font-bold mt-1">
                      {formatBalance(editingService.openingBalance)} ج.م
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[color:var(--p60)]">
                      الرصيد الحالي
                    </p>
                    <p className="font-bold mt-1">
                      {formatBalance(editingService.currentBalance)} ج.م
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[color:var(--p60)] mt-3">
                  لا يمكن تعديل الأرصدة من شاشة تعديل بيانات الخدمة.
                </p>
              </div>
            )}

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
        </ModalShell>
      )}

      {/* ================= ADD MONEY MODAL ================= */}
      {showMoneyModal && selectedService && (
        <ModalShell maxWidth="max-w-lg" z="z-[60]" onBackdrop={closeMoneyModal}>
          <ModalHeader
            icon={<CircleDollarSign size={23} />}
            title={moneyAction === "deposit" ? "إضافة رصيد للخدمة" : "سحب رصيد من الخدمة"}
            subtitle={
              moneyAction === "deposit"
                ? "إضافة مبلغ جديد إلى رصيد الخدمة"
                : "سحب مبلغ من الرصيد الحالي للخدمة"
            }
            onClose={closeMoneyModal}
            disabled={addingMoney}
          />


        {/* ================= MONEY ACTION TABS ================= */}
          <div className="grid grid-cols-2 gap-2 p-3 sm:p-4 bg-[color:var(--p04)] border-b border-[color:var(--p10)]">

              {/* Deposit */}
              <button
                  type="button"
                  onClick={() => setMoneyAction("deposit")}
                  disabled={addingMoney}
                  className={`flex items-center justify-center gap-2 py-3 px-3 rounded-lg font-bold transition ${
                      moneyAction === "deposit"
                          ? "bg-green-600 text-white shadow-md"
                          : "bg-white text-[color:var(--p70)] hover:bg-green-50"
                  }`}
              >
                  <Plus size={18} />
                  إضافة رصيد
              </button>

              {/* Withdraw */}
              <button
                  type="button"
                  onClick={() => setMoneyAction("withdraw")}
                  disabled={addingMoney}
                  className={`flex items-center justify-center gap-2 py-3 px-3 rounded-lg font-bold transition ${
                      moneyAction === "withdraw"
                          ? "bg-red-600 text-white shadow-md"
                          : "bg-white text-[color:var(--p70)] hover:bg-red-50"
                  }`}
              >
                  <CircleDollarSign size={18} />
                  سحب رصيد
              </button>

          </div>

          <form
            onSubmit={handleAddMoney}
            className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6"
          >
            {/* Service Information */}
            <div className="p-4 rounded-lg bg-[color:var(--p04)] border border-[color:var(--p10)] mb-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
                  <Layers size={20} />
                </div>

                <div className="min-w-0">
                  <p className="font-bold text-[color:var(--p)] break-words">
                    {selectedService.name}
                  </p>
                  {/* <p className="text-xs text-[color:var(--p50)] mt-1">
                    كود الخدمة: {selectedService.code}
                  </p> */}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[color:var(--p10)]">
                <p className="text-xs text-[color:var(--p60)]">الرصيد الحالي</p>

                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <Wallet size={18} className="text-[color:var(--s)]" />
                  <span className="text-lg sm:text-xl font-extrabold text-[color:var(--p)]">
                    {formatBalance(selectedService.currentBalance)}
                  </span>
                  <span className="text-sm text-[color:var(--p50)]">ج.م</span>
                </div>
              </div>
            </div>

            {/* Date */}

              <div className="mb-5">
                  <label className="block text-sm font-bold text-[color:var(--p)] mb-2">
                      {moneyAction === "deposit"
                          ? "تاريخ إضافة المبلغ"
                          : "تاريخ سحب المبلغ"}
                      <span className="text-red-600 mr-1">*</span>
                  </label>

                  <div className="relative">
                      <input
                          type="date"
                          name="date"
                          value={moneyForm.date}
                          onChange={handleMoneyChange}
                          disabled={addingMoney}
                          required
                          className={inputBase}
                      />
                  </div>

                  <p className="text-xs text-[color:var(--p50)] mt-2">
                      {moneyAction === "deposit"
                          ? "اختر التاريخ الذي تمت فيه إضافة المبلغ"
                          : "اختر التاريخ الذي تمت فيه عملية السحب"}
                  </p>
              </div>

            {/* Amount */}

            <div className="mb-5">
                <label className="block text-sm font-bold text-[color:var(--p)] mb-2">
                    {moneyAction === "deposit"
                        ? "المبلغ المراد إضافته"
                        : "المبلغ المراد سحبه"}
                    <span className="text-red-600 mr-1">*</span>
                </label>

                <div className="relative">
                    <CircleDollarSign
                        size={19}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--p50)]"
                    />

                    <input
                        type="number"
                        inputMode="decimal"
                        name="amount"
                        value={moneyForm.amount}
                        onChange={handleMoneyChange}
                        min="0.01"
                        step="0.01"
                        required
                        disabled={addingMoney}
                        placeholder="0.00"
                        className={`${inputBase} font-bold`}
                    />
                </div>

                <p className="text-xs text-[color:var(--p50)] mt-2">
                    {moneyAction === "deposit"
                        ? "أدخل قيمة المبلغ الذي سيتم إضافته إلى رصيد الخدمة"
                        : "أدخل قيمة المبلغ الذي سيتم خصمه من رصيد الخدمة"}
                </p>
            </div>

            {/* Note */}
            <div className="mb-5">
              <label className="block text-sm font-bold text-[color:var(--p)] mb-2">
                ملاحظات
              </label>

              <div className="relative">
                <FileText
                  size={18}
                  className="absolute right-3 top-3.5 text-[color:var(--p50)]"
                />

                <textarea
                  name="note"
                  value={moneyForm.note}
                  onChange={handleMoneyChange}
                  disabled={addingMoney}
                  maxLength={500}
                  rows={3}
                  placeholder={
                      moneyAction === "deposit"
                          ? "اكتب سبب إضافة المبلغ..."
                          : "اكتب سبب سحب المبلغ..."
                  }
                  className={`${inputBase} resize-none`}
                />
              </div>

              <p className="text-xs text-[color:var(--p50)] mt-1 text-left">
                {moneyForm.note.length}/500
              </p>
            </div>

          {/* Preview */}
          {Number(moneyForm.amount) > 0 && (
              <div
                  className={`p-4 rounded-lg border mb-5 ${
                      moneyAction === "deposit"
                          ? "border-green-200 bg-green-50"
                          : "border-red-200 bg-red-50"
                  }`}
              >
                  <p
                      className={`text-sm font-bold mb-2 ${
                          moneyAction === "deposit"
                              ? "text-green-700"
                              : "text-red-700"
                      }`}
                  >
                      {moneyAction === "deposit"
                          ? "معاينة الرصيد بعد الإضافة"
                          : "معاينة الرصيد بعد السحب"}
                  </p>

                  <div className="flex justify-between items-center gap-2 flex-wrap">
                      <span
                          className={`text-sm ${
                              moneyAction === "deposit"
                                  ? "text-green-700"
                                  : "text-red-700"
                          }`}
                      >
                          الرصيد الجديد
                      </span>

                      <span
                          className={`font-extrabold text-base sm:text-lg ${
                              moneyAction === "deposit"
                                  ? "text-green-800"
                                  : "text-red-800"
                          }`}
                      >
                          {formatBalance(
                      toNumber(selectedService.currentBalance) +
                          (moneyAction === "deposit"
                              ? Number(moneyForm.amount)
                              : -Number(moneyForm.amount))
                  )}{" "}
                  ج.م
              </span>
                  </div>

                  {moneyAction === "withdraw" &&
                      Number(moneyForm.amount) >
                          toNumber(selectedService.currentBalance) && (
                      <p className="text-sm text-red-700 font-bold mt-3">
                          ⚠️ المبلغ المطلوب سحبه أكبر من الرصيد المتاح
                      </p>
                  )}
              </div>
          )}

            {/* Buttons */}
            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-5 border-t border-[color:var(--p10)]">
              <button
                type="button"
                onClick={closeMoneyModal}
                disabled={addingMoney}
                className="sm:w-32 py-3 rounded-lg border border-[color:var(--p20)] text-[color:var(--p)] font-bold hover:bg-[color:var(--p04)] disabled:opacity-50"
              >
                إلغاء
              </button>

              <button
          type="submit"
          disabled={addingMoney}
          className={`flex-1 flex justify-center items-center gap-2 text-white py-3 rounded-lg font-bold hover:opacity-90 disabled:opacity-60 transition ${
              moneyAction === "deposit"
                  ? "bg-green-600"
                  : "bg-red-600"
          }`}
      >
          {addingMoney ? (
              <RefreshCw size={18} className="animate-spin" />
          ) : (
              <Save size={18} />
          )}

          {addingMoney
              ? moneyAction === "deposit"
                  ? "جاري إضافة المبلغ..."
                  : "جاري سحب المبلغ..."
              : moneyAction === "deposit"
                  ? "تأكيد إضافة المبلغ"
                  : "تأكيد سحب المبلغ"}
      </button>
            </div>
          </form>
        </ModalShell>
      )}


{/* ================= SERVICE DETAILS MODAL ================= */}
{showDetailsModal && selectedDetailsService && (
    <ModalShell maxWidth="max-w-2xl" z="z-[70]" onBackdrop={closeDetailsModal}>
        <ModalHeader
            icon={<Eye size={23} />}
            title="تفاصيل الخدمة"
            subtitle="عرض بيانات الخدمة وسجل حركاتها المالية"
            onClose={closeDetailsModal}
        />

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <DetailItem label="اسم الخدمة">
                    <p className="font-bold text-[color:var(--p)] break-words">
                        {selectedDetailsService.name || "-"}
                    </p>
                </DetailItem>

                <DetailItem label="الرصيد الافتتاحي">
                    <p className="font-bold text-[color:var(--p)]">
                        {formatBalance(selectedDetailsService.openingBalance)} ج.م
                    </p>
                </DetailItem>

                <DetailItem label="الرصيد الحالي">
                    <p className="font-bold text-lg text-[color:var(--p)]">
                        {formatBalance(selectedDetailsService.currentBalance)} ج.م
                    </p>
                </DetailItem>

                <DetailItem label="حالة الخدمة">
                    <span
                        className={`inline-flex px-3 py-1 rounded-md text-xs font-bold ${
                            selectedDetailsService.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                        }`}
                    >
                        {selectedDetailsService.isActive ? "نشطة" : "غير نشطة"}
                    </span>
                </DetailItem>

                <DetailItem label="ملخص الحركات المالية">
                    {(() => {
                        const transactions = selectedDetailsService.extraMoney || [];
 
                        const openingBalance = toNumber(selectedDetailsService.openingBalance);
                        const deposits = transactions.reduce(
                            (acc, item) =>
                                acc + (item.type === "deposit" ? toNumber(item.balance) : 0),
                            0
                        );

                        const withdrawals = transactions.reduce(
                            (acc, item) =>
                                acc + (item.type === "withdraw" ? toNumber(item.balance) : 0),
                            0
                        );

                        const netMovement = deposits+ (selectedDetailsService.openingBalance) - withdrawals;

                        return (
                            <div className="space-y-2">
                                <div className="flex justify-between gap-2">
                                    <span className="text-sm text-green-700">
                                        إجمالي الإضافات
                                    </span>
                                    <span className="font-bold text-green-700">
                                        + {formatBalance(deposits + (selectedDetailsService.openingBalance))} ج.م
                                    </span>
                                </div>

                                <div className="flex justify-between gap-2">
                                    <span className="text-sm text-red-700">
                                        إجمالي السحوبات
                                    </span>
                                    <span className="font-bold text-red-700">
                                        - {formatBalance(withdrawals)} ج.م
                                    </span>
                                </div>

                                <div className="pt-2 border-t border-[color:var(--p10)] flex justify-between gap-2">
                                    <span className="font-bold text-[color:var(--p)]">
                                        صافي الحركة
                                    </span>

                                    <span className={`font-extrabold ${
                                        netMovement >= 0 ? "text-green-700" : "text-red-700"
                                    }`}>
                                        {netMovement > 0 ? "+" : ""}
                                        {formatBalance(netMovement)} ج.م
                                    </span>
                                </div>
                            </div>
                        );
                    })()}
                </DetailItem>
            </div>

            <DetailItem label="وصف الخدمة">
                <p className="text-sm text-[color:var(--p)] leading-7 break-words">
                    {selectedDetailsService.description || "لا يوجد وصف متاح لهذه الخدمة"}
                </p>
            </DetailItem>

            {/* Financial Transactions History */}
            <div className="rounded-lg border border-[color:var(--p10)] overflow-hidden">
                <div className="p-4 bg-[color:var(--p04)] border-b border-[color:var(--p10)]">
                    <div className="flex items-center gap-2">
                        <CircleDollarSign
                            size={20}
                            className="text-[color:var(--s)]"
                        />

                        <h3 className="font-bold text-[color:var(--p)]">
                            سجل الحركات المالية
                        </h3>
                    </div>

                    <p className="text-xs text-[color:var(--p50)] mt-1">
                        سجل جميع عمليات الإضافة والسحب وصرف القروض على الخدمة
                    </p>
                </div>
<div className="p-3 sm:p-4 space-y-3 overflow-y-auto max-h-64">
    {(() => {
        const openingBalance = toNumber(
            selectedDetailsService.openingBalance
        );

const transactions = [...(selectedDetailsService.extraMoney || [])]
    .sort((a, b) => new Date(a.date) - new Date(b.date));
        // الرصيد الافتتاحي أول حركة، وبعده باقي الحركات من الأحدث للأقدم
        const history = [
            ...(openingBalance > 0
                ? [
                    {
                        _id: "opening-balance",
                        type: "opening",
                        balance: openingBalance,
                        date: selectedDetailsService.createdAt,
                        note: "الرصيد الافتتاحي عند إنشاء الخدمة",
                    },
                ]
                : []),

            ...[...transactions],
        ];

        if (history.length === 0) {
            return (
                <div className="py-8 text-center">
                    <div className="w-12 h-12 rounded-md bg-[color:var(--p04)] flex items-center justify-center mx-auto mb-3">
                        <Wallet
                            size={22}
                            className="text-[color:var(--p50)]"
                        />
                    </div>

                    <p className="text-sm font-bold text-[color:var(--p)]">
                        لا توجد حركات مالية
                    </p>

                    <p className="text-xs text-[color:var(--p50)] mt-1">
                        لم يتم تسجيل أي عمليات إضافة أو سحب على هذه الخدمة
                    </p>
                </div>
            );
        }

        return history.map((item, index) => {
            const isOpening = item.type === "opening";
            const isWithdraw = item.type === "withdraw";

            const sourceLabels = {
                manual: "عملية يدوية",
                loan_payment: "سداد قسط قرض",
                loan_disbursement: "صرف قرض",
            };

            const movementTitle = isOpening
                ? "الرصيد الافتتاحي"
                : isWithdraw
                    ? item.source === "loan_disbursement"
                        ? "صرف قرض"
                        : "سحب من رصيد الخدمة"
                    : "إضافة إلى رصيد الخدمة";

            return (
                <div
                    key={item._id || index}
                    className={`p-3 sm:p-4 rounded-lg border ${
                        isOpening
                            ? "border-blue-200 bg-blue-50/50"
                            : "border-[color:var(--p10)] bg-white"
                    }`}
                >
                    <div className="flex justify-between items-center gap-3">
                        <div className="min-w-0">
                            <p className="text-xs text-[color:var(--p50)] mb-1">
                                {movementTitle} رقم {index + 1}
                            </p>

                            <p
                                className={`font-extrabold text-base sm:text-lg ${
                                    isWithdraw
                                        ? "text-red-700"
                                        : isOpening
                                            ? "text-blue-700"
                                            : "text-green-700"
                                }`}
                            >
                                {isWithdraw ? "-" : "+"}{" "}
                                {formatBalance(item.balance)} ج.م
                            </p>

                            <p className="text-xs text-[color:var(--p50)] mt-2">
                                {isOpening ? "تاريخ إنشاء الخدمة: " : "تاريخ الحركة: "}
                                {item.date
                                    ? new Date(item.date).toLocaleDateString("en-EG")
                                    : "-"}
                            </p>
                        </div>

                        <div
                            className={`w-10 h-10 shrink-0 rounded-md flex items-center justify-center ${
                                isWithdraw
                                    ? "bg-red-50 text-red-700"
                                    : isOpening
                                        ? "bg-blue-50 text-blue-700"
                                        : "bg-green-50 text-green-700"
                            }`}
                        >
                            <CircleDollarSign size={20} />
                        </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-[color:var(--p10)] space-y-2">
                        <div className="flex justify-between items-center gap-2">
                            <span className="text-xs text-[color:var(--p50)]">
                                نوع الحركة
                            </span>

                            <span
                                className={`text-xs font-bold ${
                                    isWithdraw
                                        ? "text-red-700"
                                        : isOpening
                                            ? "text-blue-700"
                                            : "text-green-700"
                                }`}
                            >
                                {movementTitle}
                            </span>
                        </div>

                        {isOpening && (
                            <div className="flex justify-between items-center gap-2">
                                <span className="text-xs text-[color:var(--p50)]">
                                    مصدر الحركة
                                </span>

                                <span className="text-xs font-bold text-[color:var(--p)]">
                                    عند إنشاء الخدمة
                                </span>
                            </div>
                        )}

                        {!isOpening && item.source && (
                            <div className="flex justify-between items-center gap-2">
                                <span className="text-xs text-[color:var(--p50)]">
                                    مصدر الحركة
                                </span>

                                <span className="text-xs font-bold text-[color:var(--p)]">
                                    {sourceLabels[item.source] || item.source}
                                </span>
                            </div>
                        )}

                        {item.loanNumber && (
                            <div className="flex justify-between items-center gap-2">
                                <span className="text-xs text-[color:var(--p50)]">
                                    رقم القرض
                                </span>

                                <span className="text-xs font-bold text-[color:var(--p)]">
                                    {item.loanNumber}
                                </span>
                            </div>
                        )}

                        {item.note && (
                            <div>
                                <p className="text-xs text-[color:var(--p50)] mb-1">
                                    بيان الحركة
                                </p>

                                <p className="text-sm text-[color:var(--p)] leading-6 break-words">
                                    {item.note}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            );
        });
    })()}
</div>
            </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 p-3 sm:p-5 border-t border-[color:var(--p10)] flex sm:justify-end">
            <button
                onClick={closeDetailsModal}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[color:var(--p)] text-white font-bold hover:opacity-90 transition"
            >
                إغلاق
            </button>
        </div>
    </ModalShell>
)}

    </div>
  );
}

// ========================================
// Modal Shell (backdrop + scroll container)
// ========================================

function ModalShell({ children, maxWidth = "max-w-2xl", z = "z-50", onBackdrop }) {
  return (
    <div
      className={`fixed inset-0 ${z} bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onBackdrop?.();
      }}
    >
      <div
        className={`bg-white w-full ${maxWidth} rounded-t-2xl sm:rounded-lg shadow-2xl max-h-[92dvh] sm:max-h-[90vh] flex flex-col overflow-hidden`}
      >
        {children}
      </div>
    </div>
  );
}

// ========================================
// Modal Header
// ========================================

function ModalHeader({ icon, title, subtitle, onClose, disabled = false }) {
  return (
    <div className="shrink-0 bg-[color:var(--p)] text-[color:var(--bg)] p-3 sm:p-5 flex justify-between items-center gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 rounded-lg bg-white/10 flex items-center justify-center">
          {icon}
        </div>

        <div className="min-w-0">
          <h2 className="church-heading text-xl sm:text-2xl font-bold truncate">
            {title}
          </h2>
          <p className="text-xs opacity-70 mt-1 truncate">{subtitle}</p>
        </div>
      </div>

      <button
        onClick={onClose}
        disabled={disabled}
        className="p-2 shrink-0 rounded-lg hover:bg-white/10 disabled:opacity-50"
      >
        <X size={21} />
      </button>
    </div>
  );
}

// ========================================
// Service Actions (shared by table + cards)
// ========================================

function ServiceActions({ service, onDetails, onEdit, onToggle, onAddMoney }) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <button
        onClick={() => onDetails(service)}
        title="عرض تفاصيل الخدمة"
        className="p-2.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
      >
        <Eye size={18} />
      </button>

      <button
        onClick={() => onEdit(service)}
        title="تعديل بيانات الخدمة"
        className="p-2.5 rounded-lg bg-[color:var(--p10)] text-[color:var(--p)] hover:bg-[color:var(--p20)] transition"
      >
        <Edit size={18} />
      </button>

      <button
        onClick={() => onToggle(service)}
        title={service.isActive ? "تعطيل الخدمة" : "تفعيل الخدمة"}
        className={`p-2.5 rounded-lg transition ${
          service.isActive
            ? "bg-red-50 text-red-700 hover:bg-red-100"
            : "bg-green-50 text-green-700 hover:bg-green-100"
        }`}
      >
        {service.isActive ? <PowerOff size={18} /> : <Power size={18} />}
      </button>

        <button
            onClick={() => onAddMoney(service)}
            title="إدارة رصيد الخدمة (إضافة / سحب)"
            className="p-2.5 rounded-lg bg-[color:var(--p08)] text-[color:var(--p)] border border-[color:var(--p15)] hover:bg-[color:var(--p15)] hover:border-[color:var(--p30)] transition-all duration-200"
        >
            <Wallet size={18} />
        </button>
    </div>
  );
}

// ========================================
// Balance Text
// ========================================

function BalanceText({ icon, value, strong = false }) {
  return (
    <div
      className={`flex items-center gap-2 text-sm ${
        strong ? "font-bold text-[color:var(--p)]" : "font-semibold"
      }`}
    >
      <span className="text-[color:var(--s)] shrink-0">{icon}</span>
      <span className="break-all">{value}</span>
      <span className="text-xs text-[color:var(--p50)] shrink-0">ج.م</span>
    </div>
  );
}

// ========================================
// Detail Item
// ========================================

function DetailItem({ label, children }) {
  return (
    <div className="p-3 sm:p-4 rounded-lg bg-[color:var(--p04)] border border-[color:var(--p10)]">
      <p className="text-xs text-[color:var(--p50)] mb-2">{label}</p>
      {children}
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
        isActive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
      }`}
    >
      {isActive ? <CheckCircle size={14} /> : <XCircle size={14} />}
      {isActive ? "نشطة" : "موقوفة"}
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
  type = "text",
  min,
  step,
}) {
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
          type={type}
          inputMode={type === "number" ? "decimal" : undefined}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          maxLength={maxLength}
          min={min}
          step={step}
          className={inputBase}
        />
      </div>
    </div>
  );
}