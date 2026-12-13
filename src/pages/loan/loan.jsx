import React, { useEffect, useRef, useMemo, useState } from "react";
import {
  UserRound,
  Users,
  Wallet,
  Search,
  X,
  Check,
  Plus,
  Calculator,
  
  CalendarDays,
  BriefcaseBusiness,
  Phone,
  CreditCard,
  
  LoaderCircle,
  FileText,
  ChevronDown,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { useNavigate } from "react-router-dom";

const initialGuarantor = {
  Name: "",
  NationalID: "",
  Phone: "",
  Country: "",
  Activity: "",
};

const today = new Date().toLocaleDateString("en-CA");

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const inputClass =
  "w-full px-4 py-3 rounded-lg border border-[color:var(--p20)] bg-white text-[color:var(--p)] outline-none transition focus:border-[color:var(--s)] focus:ring-2 focus:ring-[color:var(--s10)] placeholder:text-gray-400";

export default function CreateLoan() {
  const [notesMode, setNotesMode] = useState("auto");
const [notes, setNotes] = useState("");
  const navigate = useNavigate();
  // =========================
  // Customer
  // =========================
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerResults, setCustomerResults] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerSearching, setCustomerSearching] = useState(false);
  const [showCustomerResults, setShowCustomerResults] = useState(false);

  // =========================
  // Guarantor
  // =========================
  const [guarantorSearch, setGuarantorSearch] = useState("");
  const [guarantorResults, setGuarantorResults] = useState([]);
  const [selectedGuarantor, setSelectedGuarantor] = useState(null);
  const [guarantorSearching, setGuarantorSearching] = useState(false);
  const [showGuarantorResults, setShowGuarantorResults] = useState(false);
  const [newGuarantorMode, setNewGuarantorMode] = useState(false);
  const [guarantorData, setGuarantorData] = useState(initialGuarantor);

  // =========================
  // Service
  // =========================
  const [serviceSearch, setServiceSearch] = useState("");
  const [serviceResults, setServiceResults] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [serviceSearching, setServiceSearching] = useState(false);
  const [showServiceResults, setShowServiceResults] = useState(false);

  // =========================
  // Loan fields
  // =========================
  const [amount, setAmount] = useState("");
  const [duration, setDuration] = useState("");
  const [interestType, setInterestType] = useState("percentage");
  const [interestValue, setInterestValue] = useState("");
  
  const [administrativeExpenses, setAdministrativeExpenses] = useState("");
  const [startDate, setStartDate] = useState(today);

  // =========================
  // General
  // =========================
  const [saving, setSaving] = useState(false);

  // =========================
  // Search Customers
  // =========================
  useEffect(() => {
    if (!customerSearch.trim()) {
      setCustomerResults([]);
      setShowCustomerResults(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setCustomerSearching(true);

        const response = await api.get("/customer/search", {
          params: {
            search: customerSearch.trim(),
            type: "Customer",
          },
        });

        setCustomerResults(response.data.data || []);
        setShowCustomerResults(true);
      } catch (error) {
        setCustomerResults([]);
        setShowCustomerResults(true);
      } finally {
        setCustomerSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [customerSearch]);

  // =========================
  // Search Guarantors
  // =========================
  useEffect(() => {
    if (newGuarantorMode || !guarantorSearch.trim()) {
      setGuarantorResults([]);
      setShowGuarantorResults(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setGuarantorSearching(true);

        const response = await api.get("/customer/search", {
          params: {
            search: guarantorSearch.trim(),
            type: "Guarantor",
          },
        });

        setGuarantorResults(response.data.data || []);
        setShowGuarantorResults(true);
      } catch (error) {
        setGuarantorResults([]);
        setShowGuarantorResults(true);
      } finally {
        setGuarantorSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [guarantorSearch, newGuarantorMode]);

  // =========================
  // Search Services
  // =========================
  useEffect(() => {
    if (!serviceSearch.trim()) {
      setServiceResults([]);
      setShowServiceResults(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setServiceSearching(true);

        const response = await api.get("/service/search", {
          params: {
            search: serviceSearch.trim(),
            gt:true
          },
        });

        setServiceResults(response.data.data || []);
        setShowServiceResults(true);
      } catch (error) {
        setServiceResults([]);
        setShowServiceResults(true);
      } finally {
        setServiceSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [serviceSearch]);

  // =========================
  // Financial Calculations
  // =========================
  const financial = useMemo(() => {
    const loanAmount = Number(amount) || 0;
    const admin = Number(administrativeExpenses) || 0;
    const months = Number(duration) || 0;
    const rate = Number(interestValue) || 0;

    const netAmount = loanAmount - admin;

    let interestAmount = 0;

    if (interestType === "percentage") {
    interestAmount = loanAmount * (rate / 100);
    } else if (interestType === "fixed") {
    interestAmount = rate;
    }

    const totalRepayment = loanAmount + interestAmount;

    const monthlyInstallment =
      months > 0 ? totalRepayment / months : 0;

    const balanceAfterLoan =
      Number(selectedService?.currentBalance || 0) - loanAmount;

    return {
      loanAmount,
      admin,
      netAmount,
      interestAmount,
      totalRepayment,
      monthlyInstallment,
      balanceAfterLoan,
    };
  }, [
    amount,
    administrativeExpenses,
    duration,
    interestType,
    interestValue,
 
    selectedService,
  ]);

  // =========================
  // Select Customer
  // =========================
  const chooseCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerSearch("");
    setCustomerResults([]);
    setShowCustomerResults(false);
  };

  const clearCustomer = () => {
    setSelectedCustomer(null);
    setCustomerSearch("");
  };

  // =========================
  // Select Existing Guarantor
  // =========================
  const chooseGuarantor = (guarantor) => {
    setSelectedGuarantor(guarantor);
    setGuarantorSearch("");
    setGuarantorResults([]);
    setShowGuarantorResults(false);
    setNewGuarantorMode(false);

    setGuarantorData({
      Name: guarantor.Name || "",
      NationalID: guarantor.NationalID || "",
      Phone: guarantor.Phone || "",
      Country: guarantor.Country || "",
      Activity: guarantor.Activity || "",
    });
  };

  const clearGuarantor = () => {
    setSelectedGuarantor(null);
    setGuarantorSearch("");
    setGuarantorData(initialGuarantor);
  };

  const openNewGuarantor = () => {
    setSelectedGuarantor(null);
    setGuarantorSearch("");
    setGuarantorResults([]);
    setShowGuarantorResults(false);
    setNewGuarantorMode(true);
    setGuarantorData(initialGuarantor);
  };

  const handleGuarantorChange = (e) => {
    const { name, value } = e.target;

    setGuarantorData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // Select Service
  // =========================
  const chooseService = (service) => {
    setSelectedService(service);
    setServiceSearch("");
    setServiceResults([]);
    setShowServiceResults(false);
  };

  const clearService = () => {
    setSelectedService(null);
    setServiceSearch("");
  };

  // =========================
  // Reset
  // =========================
  const resetForm = () => {
    setSelectedCustomer(null);
    setCustomerSearch("");

    setSelectedGuarantor(null);
    setGuarantorSearch("");
    setGuarantorData(initialGuarantor);
    setNewGuarantorMode(false);

    setSelectedService(null);
    setServiceSearch("");

    setAmount("");
    setDuration("");
    setInterestType("percentage");
    setInterestValue("");

    setAdministrativeExpenses("");
    setStartDate(today);
    setNotes("");
  };


  const validateLoanForm = () => {
  // Customer
  if (!selectedCustomer) {
    return "من فضلك اختر العميل أولاً";
  }

  // Service
  if (!selectedService) {
    return "من فضلك اختر الخدمة أولاً";
  }

  // Guarantor
  if (!selectedGuarantor && !newGuarantorMode) {
    return "من فضلك اختر الضامن أو أضف ضامناً جديداً";
  }

  // New guarantor validation
  if (newGuarantorMode) {
    if (
      !guarantorData.Name.trim() ||
      !guarantorData.NationalID.trim() ||
      !guarantorData.Phone.trim()
    ) {
      return "من فضلك أكمل اسم الضامن والرقم القومي ورقم الهاتف";
    }

    if (!/^\d{14}$/.test(guarantorData.NationalID.trim())) {
      return "الرقم القومي يجب أن يتكون من 14 رقمًا بالضبط";
    }

    if (!/^\d{10,15}$/.test(guarantorData.Phone.trim())) {
      return "رقم هاتف الضامن غير صحيح";
    }
  }

  // Loan amount
  const loanAmount = Number(amount);

  if (amount === "" || !Number.isFinite(loanAmount) || loanAmount <= 0) {
    return "مبلغ القرض يجب أن يكون رقماً أكبر من صفر";
  }

  // Duration
  const months = Number(duration);

  if (
    duration === "" ||
    !Number.isFinite(months) ||
    !Number.isInteger(months) ||
    months < 1
  ) {
    return "مدة القرض يجب أن تكون عدداً صحيحاً من الشهور وأكبر من صفر";
  }

  // Interest
  const interest = Number(interestValue);

  if (
    interestValue !== "" &&
    (!Number.isFinite(interest) || interest < 0)
  ) {
    return "قيمة الفائدة يجب أن تكون رقماً غير سالب";
  }

  // Administrative expenses
  const admin = Number(administrativeExpenses || 0);

  if (!Number.isFinite(admin) || admin < 0) {
    return "المصروفات الإدارية يجب أن تكون رقماً غير سالب";
  }

  if (admin > loanAmount) {
    return "المصروفات الإدارية لا يمكن أن تتجاوز مبلغ القرض";
  }

  // Service balance
  const serviceBalance = Number(selectedService.currentBalance);

  if (!Number.isFinite(serviceBalance)) {
    return "تعذر قراءة رصيد الخدمة، من فضلك أعد اختيار الخدمة";
  }

  if (financial.netAmount > serviceBalance) {
    return `رصيد الخدمة غير كافٍ. الرصيد الحالي ${formatMoney(
      serviceBalance
    )} جنيه، والمطلوب ${formatMoney(financial.netAmount)} جنيه`;
  }

  // Start date
  if (!startDate || Number.isNaN(new Date(startDate).getTime())) {
    return "من فضلك أدخل تاريخ بداية صحيح";
  }

  return null;
};

  // =========================
  // Submit
  // =========================
const handleSubmit = async (e) => {
  e.preventDefault();

  if (saving) return;

  const validationError = validateLoanForm();

  if (validationError) {
    showAlert({
      icon: "error",
      title:validationError,
      text: validationError,
    });

    return;
  }

  // Existing guarantor -> send ID
  // New guarantor -> send personal data object
  const guarantorPayload = selectedGuarantor
    ? selectedGuarantor._id
    : guarantorData;

  const payload = {
    customer: selectedCustomer._id,
    guarantor: guarantorPayload,
    service: selectedService._id,
    amount: Number(amount),
    duration: Number(duration),
    interestType: interestType || null,
    interestValue:
      interestValue === "" ? 0 : Number(interestValue),
    administrativeExpenses: Number(administrativeExpenses || 0),
    startDate,
    notes: notesMode === "auto"
  ? generateLoanNotes()
  : notes,
  };

  try {
    setSaving(true);

    const response = await api.post("/loan", payload);

    if (response.data.success) {
      const createdLoan = response.data.data;
      showAlert({
        icon: "success",
        title: "تم إنشاء القرض بنجاح",
        text: response.data.message || "تم تسجيل بيانات القرض بنجاح",
      });

        setTimeout(() => {
    navigate(`/loans/invoice/${createdLoan?.loan?._id}`);
  }, 1500);

      resetForm();
    } else {
      showAlert({
        icon: "error",
        title: "لم يتم إنشاء القرض",
        text: response.data.message || "حدث خطأ أثناء إنشاء القرض",
      });
    }
  } catch (error) {
    console.error("Create Loan Error:", error.response?.data );

    showAlert({
      icon: "error",
      title:
      
        error.response?.data?.message ||
        "حدث خطأ أثناء الاتصال بالخادم",
        timer:4000
    });
  } finally {
    setSaving(false);
  }
};


const generateLoanNotes = () => {
    const loanDate = new Date(`${startDate}T${new Date().toTimeString().slice(0, 8)}`);

    const formattedDate = loanDate.toLocaleDateString("en-EG", {
        weekday: "long",
        year: "numeric",
        month: "numeric",
        day: "numeric",
    });

    const formattedTime = loanDate.toLocaleTimeString("en-EG", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });

    return `بيان تفاصيل القرض

مبلغ القرض الأصلي: ${formatMoney(financial.loanAmount)} جنيه مصري

نسبة الفائدة: ${
        interestType === "percentage"
            ? `${interestValue}% من أصل مبلغ القرض، بقيمة ${formatMoney(financial.interestAmount)} جنيه مصري.`
            : `فائدة ثابتة بقيمة ${formatMoney(financial.interestAmount)} جنيه مصري.`
    }

المصاريف الإدارية: ${formatMoney(financial.admin)} جنيه مصري.

تفاصيل المبالغ:
- مبلغ القرض الأصلي: ${formatMoney(financial.loanAmount)} جنيه
- إجمالي الفوائد: ${formatMoney(financial.interestAmount)} جنيه
- المصاريف الإدارية: ${formatMoney(financial.admin)} جنيه
- صافي المبلغ المستلم من العميل: ${formatMoney(financial.netAmount)} جنيه
- إجمالي المبلغ المطلوب سداده: ${formatMoney(financial.totalRepayment)} جنيه

تفاصيل السداد:
- مدة القرض: ${duration} شهر.
- عدد الأقساط: ${duration} قسط.
- قيمة القسط الشهري: ${formatMoney(financial.monthlyInstallment)} جنيه مصري تقريبًا.

تاريخ بداية القرض:
- اليوم والتاريخ: ${formattedDate}
- الوقت: ${formattedTime}`;
};

  // =========================
  // UI
  // =========================
  return (
    <div className="church-root min-h-screen " dir="rtl">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;500;600;700;800&display=swap');

        .church-root {
          --p: var(--primary, #0A2947);
          --s: var(--secondary, #8B5E3C);
          --bg: var(--background, #F3E4C9);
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
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--s) 12%, transparent);
        }
      `}</style>

      {/* ================= HEADER ================= */}
      <div className="bg-[color:var(--p)] text-[color:var(--bg)]  overflow-hidden shadow-lg mb-6">
        <div className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-lg bg-white/10 flex items-center justify-center">
              <Wallet size={27} className="text-[color:var(--bg)]" />
            </div>

            <div>
              <h1 className="church-heading text-2xl sm:text-3xl font-bold">
                إنشاء قرض جديد
              </h1>

              <p className="text-sm opacity-70 mt-1">
                تسجيل قرض وربطه بالعميل والخدمة والضامن
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm bg-white/10 px-4 py-2.5 rounded-lg">
            <FileText size={17} />
            <span>New Loan</span>
          </div>
        </div>

        
      </div>

      <form onSubmit={handleSubmit} className="p-3 space-y-5">
        {/* ================= CUSTOMER & GUARANTOR ================= */}
        <Section
          title="بيانات العميل والضامن"
          subtitle="اختيار العميل والضامن المسؤول عن القرض"
          icon={<Users size={21} />}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* CUSTOMER */}
            <div>
              <FieldLabel label="العميل" required />

            <SearchDropdown
                value={customerSearch}
                onChange={(value) => {
                    setCustomerSearch(value);
                    setSelectedCustomer(null);
                }}
                onOpen={() => setShowCustomerResults(true)}
                placeholder="ابحث بالاسم أو الرقم القومي أو الهاتف..."
                loading={customerSearching}
                results={customerResults}
                visible={showCustomerResults}
                onSelect={chooseCustomer}
        
                onClose={() => setShowCustomerResults(false)}
                renderItem={(item) => <PersonResult item={item} />}
                emptyText="لم يتم العثور على عميل"
            />

              {selectedCustomer && (
                <SelectedPerson
                  person={selectedCustomer}
                  onRemove={clearCustomer}
                  title="العميل المختار"
                />
              )}
            </div>

            {/* GUARANTOR */}
            <div>
              <FieldLabel label="الضامن" required />

              {!newGuarantorMode && (
                <>
              <SearchDropdown
                  value={guarantorSearch}
                  onChange={(value) => {
                      setGuarantorSearch(value);
                      setSelectedGuarantor(null);
                      setGuarantorData(initialGuarantor);
                  }}
                  onOpen={() => setShowGuarantorResults(true)}
                  placeholder="ابحث عن ضامن..."
                  loading={guarantorSearching}
                  results={guarantorResults}
                  visible={showGuarantorResults}
                  onSelect={chooseGuarantor}
                  onClose={() => setShowGuarantorResults(false)}
                  renderItem={(item) => <PersonResult item={item} />}
                  emptyText="لم يتم العثور على ضامن"
              />

                  <button
                    type="button"
                    onClick={openNewGuarantor}
                    className="mt-3 w-full flex justify-center items-center gap-2 border border-dashed border-[color:var(--s)] text-[color:var(--s)] rounded-lg p-3 hover:bg-[color:var(--s)]/5 transition font-bold text-sm"
                  >
                    <Plus size={17} />
                    إضافة ضامن جديد
                  </button>
                </>
              )}

              {selectedGuarantor && !newGuarantorMode && (
                <SelectedPerson
                  person={selectedGuarantor}
                  onRemove={clearGuarantor}
                  title="الضامن المختار"
                />
              )}

              {/* NEW GUARANTOR */}
              {newGuarantorMode && (
                <div className="mt-2 border border-[color:var(--s30)] rounded-lg p-4 bg-[color:var(--s10)]">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 font-bold text-[color:var(--s)]">
                      <UserRound size={18} />
                      ضامن جديد
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setNewGuarantorMode(false);
                        setGuarantorData(initialGuarantor);
                      }}
                      className="p-1.5 rounded-lg hover:bg-black/5"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormField
                      label="اسم الضامن"
                      name="Name"
                      value={guarantorData.Name}
                      onChange={handleGuarantorChange}
                      required
                    />

                    <FormField
                      label="الرقم القومي"
                      name="NationalID"
                      value={guarantorData.NationalID}
                      onChange={handleGuarantorChange}
                      required
                      maxLength={14}
                      inputMode="numeric"
                    />

                    <FormField
                      label="رقم الهاتف"
                      name="Phone"
                      value={guarantorData.Phone}
                      onChange={handleGuarantorChange}
                      required
                      inputMode="tel"
                    />

                    <FormField
                      label="القريه"
                      name="Country"
                      value={guarantorData.Country}
                      onChange={handleGuarantorChange}
                    />
{/* 
                    <div className="sm:col-span-2">
                      <FormField
                        label="النشاط"
                        name="Activity"
                        value={guarantorData.Activity}
                        onChange={handleGuarantorChange}
                      />
                    </div> */}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Section>

        {/* ================= SERVICE & LOAN ================= */}
        <Section
          title="بيانات القرض والخدمة"
          subtitle="تحديد مصدر صرف القرض والمبلغ والمدة"
          icon={<Wallet size={21} />}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* SERVICE */}
            <div className="lg:col-span-2">
              <FieldLabel label="الخدمة" required />

              <SearchDropdown
                  value={serviceSearch}
                  onChange={(value) => {
                      setServiceSearch(value);
                      setSelectedService(null);
                  }}
                  onOpen={() => setShowServiceResults(true)}
                  placeholder="ابحث باسم الخدمة   ..."
                  loading={serviceSearching}
                  results={serviceResults}
                  visible={showServiceResults}
                  onSelect={chooseService}
                  onClose={() => setShowServiceResults(false)}
                  renderItem={(item) => <ServiceResult item={item} />}
                  emptyText="لم يتم العثور على خدمة"
              />

              {selectedService && (
                <div className="mt-3 border border-[color:var(--p15)] rounded-lg p-4 bg-[color:var(--p04)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-lg bg-[color:var(--p10)] flex items-center justify-center">
                        <Wallet size={20} />
                      </div>

                      <div>
                        <p className="font-bold">
                          {selectedService.name}
                        </p>
                        {/* <p className="text-xs opacity-60 mt-1">
                          Code: {selectedService.code || "-"}
                        </p> */}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={clearService}
                      className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <MiniInfo
                      label="الرصيد الحالي"
                      value={`${formatMoney(selectedService.currentBalance)} جنيه`}
                    />

                    <MiniInfo
                      label="الرصيد المتوقع بعد القرض"
                      value={`${formatMoney(financial.balanceAfterLoan)} جنيه`}
                      danger={financial.balanceAfterLoan < 0}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* AMOUNT */}
            <FormField
              label="مبلغ القرض"
              name="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              inputMode="decimal"
              placeholder="0.00"
            />

            {/* DURATION */}
            <FormField
              label="مدة القرض (بالشهور)"
              name="duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
              inputMode="numeric"
              placeholder="مثال: 12"
            />
          </div>
        </Section>

        {/* ================= INTEREST ================= */}
        <Section
          title="الفائدة والمصروفات"
          subtitle="إعداد تفاصيل الفائدة والمصروفات الإدارية"
          icon={<Calculator size={21} />}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* INTEREST TYPE */}
            <div>
              <FieldLabel label="نوع الفائدة" />

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setInterestType("percentage");
                    setInterestValue("");
                  }}
                  className={`p-3 rounded-lg border font-bold transition ${
                    interestType === "percentage"
                      ? "bg-[color:var(--p)] text-white border-[color:var(--p)]"
                      : "bg-white border-[color:var(--p20)] hover:bg-[color:var(--p04)]"
                  }`}
                >
                  نسبة مئوية
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setInterestType("fixed");
                    setInterestValue("");
                 
                  }}
                  className={`p-3 rounded-lg border font-bold transition ${
                    interestType === "fixed"
                      ? "bg-[color:var(--p)] text-white border-[color:var(--p)]"
                      : "bg-white border-[color:var(--p20)] hover:bg-[color:var(--p04)]"
                  }`}
                >
                  مبلغ ثابت
                </button>
              </div>
            </div>

            {/* INTEREST VALUE */}
            <FormField
              label={
                interestType === "percentage"
                  ? "نسبة الفائدة (%)"
                  : "قيمة الفائدة (جنيه)"
              }
              name="interestValue"
              value={interestValue}
              onChange={(e) => setInterestValue(e.target.value)}
              inputMode="decimal"
              placeholder="0"
            />


            {/* ADMIN */}
            <FormField
              label="المصروفات الإدارية (جنيه)"
              name="administrativeExpenses"
              value={administrativeExpenses}
              onChange={(e) => setAdministrativeExpenses(e.target.value)}
              inputMode="decimal"
              placeholder="0"
            />
          </div>
        </Section>

        {/* ================= DATE & NOTES ================= */}
        <Section
          title="تفاصيل إضافية"
          subtitle="تحديد تاريخ بداية القرض وإضافة ملاحظات"
          icon={<CalendarDays size={21} />}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <FormField
              label="تاريخ بداية القرض"
              name="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />

<div>
  <FieldLabel label="ملاحظات القرض" />

  <div className="flex gap-2 mb-3">
    <button
      type="button"
      onClick={() => setNotesMode("auto")}
      className={`px-4 py-2 rounded-lg border text-sm ${
        notesMode === "auto"
          ? "bg-[var(--primary)] text-white"
          : "bg-white text-gray-600"
      }`}
    >
      تلقائي من النظام
    </button>

    <button
      type="button"
      onClick={() => setNotesMode("manual")}
      className={`px-4 py-2 rounded-lg border text-sm ${
        notesMode === "manual"
          ? "bg-[var(--primary)] text-white"
          : "bg-white text-gray-600"
      }`}
    >
      كتابة يدوية
    </button>
  </div>

  <textarea
    value={
      notesMode === "auto"
        ? generateLoanNotes()
        : notes
    }
    onChange={(e) => setNotes(e.target.value)}
    readOnly={notesMode === "auto"}
    placeholder="اكتب ملاحظات القرض..."
    rows={6}
    className={`${inputClass} resize-y ${
      notesMode === "auto" ? "bg-gray-100 cursor-not-allowed" : ""
    }`}
  />
</div>
          </div>
        </Section>

        {/* ================= FINANCIAL SUMMARY ================= */}

{/* ================= FINANCIAL SUMMARY ================= */}
<div className="bg-white rounded-lg overflow-hidden shadow-lg border border-[color:var(--p15)]">

  {/* HEADER */}
  <div className="bg-[color:var(--p)] text-white p-5 sm:p-6">
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center">
          <Calculator size={22} />
        </div>

        <div>
          <h2 className="church-heading text-xl sm:text-2xl font-bold">
            الملخص المالي للقرض
          </h2>
          <p className="text-xs opacity-60 mt-1">
            مراجعة تفاصيل القرض قبل اعتماده
          </p>
        </div>
      </div>

      <div className="hidden sm:block text-left">
        <p className="text-xs opacity-50">Loan Summary</p>
        <p className="font-bold tracking-wider">FINANCIAL STATEMENT</p>
      </div>
    </div>
  </div>

  <div className="p-4 sm:p-6 space-y-5">

    {/* ================= DISBURSEMENT ================= */}
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Wallet size={18} className="text-[color:var(--s)]" />
        <h3 className="font-bold text-[color:var(--p)]">
          تفاصيل صرف القرض
        </h3>
      </div>

      <div className="rounded-lg border border-[color:var(--p15)] overflow-hidden">
        <div className="flex justify-between items-center gap-3 p-4 border-b border-[color:var(--p10)]">
          <span className="text-sm text-gray-500">
            مبلغ القرض الأساسي
          </span>

          <strong className="text-[color:var(--p)]">
            {formatMoney(financial.loanAmount)} جنيه
          </strong>
        </div>

        <div className="flex justify-between items-center gap-3 p-4 border-b border-[color:var(--p10)]">
          <span className="text-sm text-gray-500">
            المصروفات الإدارية
          </span>

          <strong className="text-red-600">
            - {formatMoney(financial.admin)} جنيه
          </strong>
        </div>

        <div className="flex justify-between items-center gap-3 p-4 bg-[color:var(--p04)]">
          <span className="font-bold text-[color:var(--p)]">
            صافي المبلغ المستلم
          </span>

          <strong className="text-lg sm:text-xl text-[color:var(--s)]">
            {formatMoney(financial.netAmount)} جنيه
          </strong>
        </div>
      </div>
    </div>

    {/* ================= REPAYMENT ================= */}
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Calculator size={18} className="text-[color:var(--s)]" />
        <h3 className="font-bold text-[color:var(--p)]">
          تفاصيل السداد
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

        {/* INTEREST */}
        <div className="rounded-lg p-4 border border-[color:var(--p15)] bg-[color:var(--p04)]">
          <p className="text-xs text-gray-500 mb-2">
            قيمة الفائدة
          </p>

          <p className="text-lg font-bold text-[color:var(--p)]">
            {formatMoney(financial.interestAmount)}
            <span className="text-xs font-normal mr-1">جنيه</span>
          </p>
        </div>

        {/* TOTAL REPAYMENT */}
        <div className="rounded-lg p-4 bg-[color:var(--p)] text-white">
          <p className="text-xs opacity-60 mb-2">
            إجمالي المبلغ المطلوب سداده
          </p>

          <p className="text-xl sm:text-2xl font-extrabold">
            {formatMoney(financial.totalRepayment)}
            <span className="text-xs font-normal mr-1 opacity-70">
              جنيه
            </span>
          </p>
        </div>

      </div>

      {/* MONTHLY INSTALLMENT */}
{ duration >0 &&     <div className="mt-3 rounded-lg border border-[color:var(--s)]/30 bg-[color:var(--s)]/5 p-4 flex justify-between items-center gap-3">
        <div>
          <p className="text-xs text-gray-500 mb-1">
            القسط الشهري التقريبي
          </p>
          <p className="text-xs opacity-60">
            موزع على {duration || 0} شهر
          </p>
        </div>

        <p className="text-lg sm:text-xl font-extrabold text-[color:var(--s)]">
          {formatMoney(financial.monthlyInstallment)}
          <span className="text-xs font-normal mr-1">جنيه</span>
        </p>
      </div>}
    </div>

    {/* ================= SERVICE BALANCE ================= */}
    {selectedService && (
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Wallet size={18} className="text-[color:var(--s)]" />
          <h3 className="font-bold text-[color:var(--p)]">
            حركة رصيد الخدمة
          </h3>
        </div>

        <div className="rounded-lg border border-[color:var(--p15)] p-4">

          <div className="flex justify-between items-center gap-3">
            <span className="text-sm text-gray-500">
              الرصيد قبل الصرف
            </span>

            <strong className="text-[color:var(--p)]">
              {formatMoney(selectedService.currentBalance)} جنيه
            </strong>
          </div>

          <div className="flex justify-between items-center gap-3 mt-4">
            <span className="text-sm text-gray-500">
              قيمة الخصم
            </span>

            <strong className="text-red-600">
              - {formatMoney(financial.loanAmount)} جنيه
            </strong>
          </div>

          <div className="border-t border-dashed border-[color:var(--p20)] my-4" />

          <div className="flex justify-between items-center gap-3">
            <span className="font-bold text-[color:var(--p)]">
              الرصيد بعد الصرف
            </span>

            <strong className={`text-lg sm:text-xl font-extrabold ${
              financial.balanceAfterLoan < 0
                ? "text-red-600"
                : "text-green-700"
            }`}>
              {formatMoney(financial.balanceAfterLoan)} جنيه
            </strong>
          </div>
        </div>
      </div>
    )}

{financial.admin > 0 && (
    <div className="rounded-lg border border-[color:var(--p15)] bg-[color:var(--p04)] p-3 sm:p-4 flex items-start gap-3">

        <div className="shrink-0 w-9 h-9 rounded-lg bg-[color:var(--p10)] flex items-center justify-center">
            <Wallet size={19} className="text-[color:var(--p)]" />
        </div>

        <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[color:var(--p)] mb-1">
                ملاحظة: المصاريف الإدارية
            </p>

            <p className="text-xs leading-6 text-[color:var(--p60)]">
                يتم خصم المصاريف الإدارية من إجمالي مبلغ القرض وإضافتها إلى رصيد الخزنة الرئيسية.
            </p>

            <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-[color:var(--p08)] border border-[color:var(--p10)] px-3 py-2">
                <span className="text-xs font-medium text-[color:var(--p60)]">
                    قيمة المصاريف الإدارية
                </span>

                <span className="text-sm font-bold text-[color:var(--p)] tabular-nums">
                    {Number(financial.admin).toLocaleString("en-US")} ج.م
                </span>
            </div>
        </div>
    </div>
)}

    {/* FOOTER NOTE */}
    <div className="rounded-lg bg-[color:var(--p04)] border border-[color:var(--p10)] p-3 flex gap-3 items-start">
      <AlertCircle size={18} className="shrink-0 mt-0.5 text-[color:var(--s)]" />

      <p className="text-xs leading-6 text-[color:var(--p60)]">
        صافي مبلغ الصرف هو مبلغ القرض بعد خصم المصروفات الإدارية.
        إجمالي السداد يشمل مبلغ القرض الأصلي بالإضافة إلى الفائدة.
        القسط الشهري محسوب بشكل تقريبي ولا يشمل أي رسوم أو تسويات إضافية.
      </p>
    </div>

  </div>

  {/* BOTTOM ACCENT */}
  
</div>


        {/* ================= ACTIONS ================= */}
        <div className="flex flex-col-reverse sm:flex-row gap-3">
          <button
            type="button"
            onClick={resetForm}
            disabled={saving}
            className="sm:w-40 py-3.5 px-5 rounded-lg border border-[color:var(--p20)] bg-white text-[color:var(--p)] font-bold hover:bg-[color:var(--p04)] disabled:opacity-50 transition"
          >
            إعادة تعيين
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex-1 flex justify-center items-center gap-2 py-3.5 px-5 rounded-lg bg-[color:var(--p)] text-white font-bold hover:opacity-90 disabled:opacity-60 transition shadow-md"
          >
            {saving ? (
              <LoaderCircle size={19} className="animate-spin" />
            ) : (
              <Check size={19} />
            )}

            {saving ? "جاري إنشاء القرض..." : "إنشاء القرض"}
          </button>
        </div>
      </form>
    </div>
  );
}

// =================================================
// SECTION
// =================================================
function Section({ title, subtitle, icon, children }) {
  return (
    <section className="bg-white rounded-lg border border-[color:var(--p15)] shadow-sm overflow-visible">
      <div className="p-4 sm:p-5 border-b border-[color:var(--p10)] flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-[color:var(--p10)] text-[color:var(--p)] flex items-center justify-center">
          {icon}
        </div>

        <div>
          <h2 className="church-heading text-xl font-bold">
            {title}
          </h2>

          <p className="text-xs sm:text-sm text-[color:var(--p60)] mt-1">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        {children}
      </div>
    </section>
  );
}

// =================================================
// SEARCH DROPDOWN
// =================================================

function SearchDropdown({
    value,
    onChange,
    onOpen,
    placeholder,
    loading,
    results,
    visible,
    onSelect,
    onClose,
    renderItem,
    emptyText,
}) {
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                onClose();
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [onClose]);

    return (
        <div className="relative" ref={dropdownRef}>
            <div className="relative">
                <Search
                    size={18}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[color:var(--p50)]"
                />

                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onFocus={onOpen}
                    placeholder={placeholder}
                    className={`${inputClass} pr-11 pl-11`}
                />

                {loading && (
                    <LoaderCircle
                        size={18}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 animate-spin text-[color:var(--s)]"
                    />
                )}

                {!loading && value && (
                    <button
                        type="button"
                        onClick={() => {
                            onChange("");
                            onOpen();
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-gray-100"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {visible && value.trim() && (
                <div className="absolute top-full right-0 left-0 z-30 mt-2 bg-white rounded-lg border border-[color:var(--p15)] shadow-xl max-h-64 overflow-y-auto">

                    {loading ? (
                        <div className="p-4 flex justify-center">
                            <LoaderCircle className="animate-spin text-[color:var(--s)]" />
                        </div>
                    ) : results.length > 0 ? (
                        results.map((item) => (
                            <button
                                type="button"
                                key={item._id}
                                onClick={() => onSelect(item)}
                                className="w-full text-right p-3 hover:bg-[color:var(--p04)] border-b border-[color:var(--p10)] last:border-0 transition"
                            >
                                {renderItem(item)}
                            </button>
                        ))
                    ) : (
                        <div className="p-4 text-sm text-center text-gray-500">
                            {emptyText}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}


// =================================================
// PERSON RESULT
// =================================================
function PersonResult({ item }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 shrink-0 rounded-lg bg-[color:var(--p10)] text-[color:var(--p)] flex items-center justify-center">
        <UserRound size={19} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-bold text-sm truncate">{item.Name}</p>

        <div className="flex flex-wrap gap-x-3 text-xs text-gray-500 mt-1">
          <span>{item.NationalID}</span>

          {item.Phone && (
            <span dir="ltr">{item.Phone}</span>
          )}
        </div>
      </div>

      <ChevronDown size={16} className="text-gray-400" />
    </div>
  );
}

// =================================================
// SERVICE RESULT
// =================================================
function ServiceResult({ item }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 shrink-0 rounded-lg bg-[color:var(--s10)] text-[color:var(--s)] flex items-center justify-center">
        <Wallet size={19} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm truncate">{item.name}</p>

        {/* <p className="text-xs text-gray-500 mt-1">
          {item.code || "بدون كود"}
        </p> */}
      </div>

      <div className="text-xs font-bold whitespace-nowrap">
        {formatMoney(item.currentBalance)} ج.م
      </div>
    </div>
  );
}

// =================================================
// SELECTED PERSON
// =================================================
function SelectedPerson({ person, onRemove, title }) {
  return (
    <div className="mt-3 p-3.5 rounded-lg border border-green-200 bg-green-50">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 shrink-0 rounded-lg bg-green-100 text-green-700 flex items-center justify-center">
          <Check size={19} />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs text-green-700 mb-1">{title}</p>

          <p className="font-bold text-green-900 break-words">
            {person.Name}
          </p>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-green-800 mt-2">
            <span>{person.NationalID}</span>

            {person.Phone && (
              <span dir="ltr">{person.Phone}</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onRemove}
          className="p-1.5 rounded-lg text-red-600 hover:bg-red-100"
        >
          <X size={17} />
        </button>
      </div>
    </div>
  );
}

// =================================================
// FORM FIELD
// =================================================
function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder,
  maxLength,
  inputMode,
}) {
  return (
    <div>
      <FieldLabel label={label} required={required} />

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        maxLength={maxLength}
        inputMode={inputMode}
        className={inputClass}
      />
    </div>
  );
}

// =================================================
// LABEL
// =================================================
function FieldLabel({ label, required = false }) {
  return (
    <label className="block text-sm font-bold text-[color:var(--p)] mb-2">
      {label}
      {required && <span className="text-red-600 mr-1">*</span>}
    </label>
  );
}

// =================================================
// MINI INFO
// =================================================
function MiniInfo({ label, value, danger = false }) {
  return (
    <div className="rounded-lg bg-white border border-[color:var(--p10)] p-3">
      <p className="text-xs text-[color:var(--p60)] mb-1">{label}</p>

      <p
        className={`font-bold text-sm ${
          danger ? "text-red-600" : "text-[color:var(--p)]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

// =================================================
// SUMMARY CARD
// =================================================
function SummaryCard({ label, value, highlighted = false }) {
  return (
    <div
      className={`rounded-lg p-4 border ${
        highlighted
          ? "bg-white/10 border-white/20"
          : "bg-white/5 border-white/10"
      }`}
    >
      <p className="text-xs opacity-65 mb-2">{label}</p>

      <p className="text-lg sm:text-xl font-extrabold">
        {formatMoney(value)}
        <span className="text-xs font-normal mr-1 opacity-70">
          جنيه
        </span>
      </p>
    </div>
  );
}
