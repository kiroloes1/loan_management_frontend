import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Search,
  Loader2,
  Wallet,
  Receipt,
  Calendar,
  User,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  HandCoins,
  ArrowRight,
  Landmark,
  Printer,
  Pencil,
  Trash2,
  Save,
} from "lucide-react";

import api from "../../../services/api";
import { useNavigate } from "react-router-dom";
import { CopticCross } from "../../../services/cross";
import {  showAlertConfirm } from "../../../services/alertConfirm";
// =========================
// Helpers
// =========================

const formatMoney = (value) =>
  new Intl.NumberFormat("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-EG", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const installmentStatusMap = {
  paid: {
    label: "تم السداد",
    color: "bg-emerald-500/10 text-emerald-600",
  },
  partial: {
    label: "سداد جزئي",
    color: "bg-amber-500/10 text-amber-600",
  },
  unpaid: {
    label: "لم يسدد",
    color: "bg-blue-500/10 text-blue-600",
  },
  overdue: {
    label: "متأخر",
    color: "bg-red-500/10 text-red-600",
  },
};

const paymentMethods = [
  { value: "cash", label: "نقدي" },
  { value: "bank_transfer", label: "تحويل بنكي" },
  { value: "other", label: "أخرى" },
];

// =========================
// Print: settings & helpers
// =========================


const OFFICE_NAME = "مكتب التنميه";

// TODO: replace with the logged-in user's name (auth context / store)
const PRINT_USER_NAME = "ادمن النظام";

const ORDINALS = ["أولاً", "ثانياً", "ثالثاً", "رابعاً", "خامساً", "سادساً"];

// First non-empty value among several possible field names
const pick = (obj, ...keys) => {
  for (const key of keys) {
    const value = obj?.[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return null;
};

const toNum = (value) =>
  value === null || value === undefined || value === ""
    ? null
    : Number(value);

const formatDateTime = (date = new Date()) =>
  date.toLocaleString("en-EG", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

const getPartyInfo = (party) =>
  party
    ? {
        name: pick(party, "Name", "name", "fullName"),
        nationalId: pick(
          party,
          "nationalId",
          "NationalId",
          "nationalID",
          "NationalID",
          "national_id"
        ),
        phone: pick(party, "phone", "Phone", "mobile", "Mobile", "phoneNumber"),
      }
    : null;

// ---- Loan field mapping: if your API uses other names, change them here ----
const buildPrintData = ({
  loan,
  installments,
  totalAmount,
  paidAmount,
  remainingAmount,
  monthlyInstallment,
  duration,
  paymentResult,
  paymentDate,
  paymentMethod,
  amount,
  getStatus,
}) => {
  const principal = toNum(
    pick(loan, "principalAmount", "principal", "loanAmount", "amount")
  );
  const adminFees = toNum(
    pick(loan, "administrativeExpenses", "adminFees", "administrativeFee", "fees")
  );
  const totalInterest =
    toNum(pick(loan, "totalInterest", "interestAmount", "interestTotal")) ??
    (principal !== null ? totalAmount - principal : null);
  const netAmount =
    toNum(pick(loan, "netAmount", "netDisbursed", "netReceived")) ??
    (principal !== null ? principal - (adminFees || 0) : null);

  // const rawInterestType = String(pick(loan, "interestType", "interest_type") || "");
  // const isPercent = /percent|rate|ratio|نسب/i.test(rawInterestType);
  // const isFixed = /fixed|flat|ثابت/i.test(rawInterestType);
  // const interestRate = pick(loan, "interestRate", "interestPercentage", "interest_rate");
const rawInterestType = String(
  pick(loan, "interestType", "interest_type") || ""
).toLowerCase();

const isPercent = /percent|percentage|rate|ratio|نسب|مئوي/.test(rawInterestType);

const isFixed = /fixed|flat|ثابت|amount/.test(rawInterestType);

// قيمة الفائدة المسجلة في القرض
const rawInterestValue = toNum(
  pick(
    loan,
    "interestValue",
    "interestRate",
    "interestPercentage",
    "interestAmount",
    "interest"
  )
);

// لو نسبة مئوية: نحسبها من أصل القرض
// لو ثابتة: نستخدم القيمة كما هي
const calculatedInterestValue = isPercent
  ? principal !== null && rawInterestValue !== null
    ? (principal * rawInterestValue) / 100
    : null
  : rawInterestValue;
  const guarantor = loan?.guarantor || loan?.guarantors?.[0] || null;

  const service =
    pick(loan?.service, "name", "Name") ||
    (typeof loan?.service === "string" ? loan.service : null) ||
    pick(loan, "serviceName");

  const payment = paymentResult?.payment;
  const methodValue = payment?.paymentMethod || paymentMethod;

  return {
    issuedAt: formatDateTime(),
    userName: PRINT_USER_NAME,

    loanNumber: loan?.loanNumber || "-",
    customer: getPartyInfo(loan?.customer) || {},
    guarantor: getPartyInfo(guarantor),
    service,

    principal,
interestTypeText: isPercent
  ? "نسبة مئوية"
  : isFixed
  ? "مبلغ ثابت"
  : rawInterestType || null,

interestValue:
  calculatedInterestValue === null
    ? null
    : `${formatMoney(calculatedInterestValue)} ج.م`,
    totalInterest,
    adminFees,
    netAmount,

    totalAmount,
    paidAmount,
    remainingAmount,
    monthlyInstallment,
    duration,
    progress:
      totalAmount > 0
        ? Math.min(100, Math.max(0, (paidAmount / totalAmount) * 100))
        : 0,

    installments: installments.map((item, index) => ({
      number: item.installmentNumber ?? index + 1,
      dueDate: formatDate(item.dueDate),
      amount: formatMoney(item.amount),
      paidAmount: formatMoney(item.paidAmount),
      remainingAmount: formatMoney(item.remainingAmount),
      status: getStatus(item).label,
    })),

    notes: pick(loan, "notes", "note", "remarks"),

    payment: {
      amount: payment?.amount ?? amount,
      date: formatDate(payment?.paymentDate || paymentDate),
      method: paymentMethods.find((m) => m.value === methodValue)?.label || "-",
      note: payment?.note || null,
    },
    allocations: (paymentResult?.allocations || []).map((a) => ({
      number: a.installmentNumber,
      dueDate: formatDate(a.dueDate),
      amount: a.allocatedAmount,
    })),
  };
};

// =========================
// Print: building blocks
// =========================

function Money({ value }) {
  if (value === null || value === undefined || value === "") return <>-</>;
  return <span className="pr-money">{formatMoney(value)} ج.م</span>;
}

function PrintField({ label, children }) {
  return (
    <div className="pr-field">
      <span>{label}</span>
      <strong>{children ?? "-"}</strong>
    </div>
  );
}

function PrintSection({ index, title, children }) {
  return (
    <section className="pr-section">
      <h2 className="pr-section-title">
        {ORDINALS[index]}: {title}
      </h2>
      {children}
    </section>
  );
}

function PrintParty({ title, party, emptyText }) {
  return (
    <div>
      <h3 className="pr-col-title">{title}</h3>

      {party ? (
        <div className="pr-stack">
          <PrintField label="الاسم">{party.name}</PrintField>
          <PrintField label="الرقم القومي">{party.nationalId}</PrintField>
          <PrintField label="رقم الهاتف">{party.phone}</PrintField>
        </div>
      ) : (
        <p className="pr-muted">{emptyText}</p>
      )}
    </div>
  );
}

function PrintTable({ headers, children }) {
  return (
    <table className="pr-table">
      <thead>
        <tr>
          {headers.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

function OfficeStamp() {
  return (
    <div className="pr-stamp">
      <div className="pr-stamp-text">
        <div>ختم المكتب</div>
        <div>{OFFICE_NAME}</div>
        <div>..............</div>
      </div>
    </div>
  );
}

// Shared frame: header, title box, signature + stamp, footer
function PrintFrame({ d, title, subtitle, signRole, footerText, children }) {
  return (
    <div className="pr-doc">
      <div className="pr-top">
        <div className="pr-meta">
          <p>
            تاريخ الإصدار: <bdi dir="ltr">{d.issuedAt}</bdi>
          </p>
          <p>المستخدم: {d.userName}</p>
        </div>
{/* 
                  <div className="receipt-office-info">
    {settings?.iconInvoices && (
            <img
                src={settings.iconInvoices?.url}
                alt="Logo"
                className="receipt-logo"
            />
        )}
    </div> */}

        <div className="pr-office">
          <h1>{OFFICE_NAME}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <hr className="pr-dash" />

      <div className="pr-title-wrap">
        <div className="pr-title">{title}</div>
      </div>

      {children}

      <div className="pr-sign-row">
        <OfficeStamp />

        <div className="pr-sign">
          <p>{signRole}</p>
          <span className="pr-sign-line" />
          <strong>{d.userName}</strong>
        </div>
      </div>

      <hr className="pr-dash" />

      <p className="pr-footer">{footerText}</p>
    </div>
  );
}

// =========================
// Print: Loan statement
// =========================

function LoanStatementPrint({ d }) {
  return (
    <PrintFrame
      d={d}
      title={`تفاصيل قرض رقم : ${d.loanNumber}`}
      subtitle="بيان رسمي بتفاصيل القرض وجدول الأقساط"
      signRole="المسؤول عن إصدار البيان"
      footerText="تم إنشاء هذا البيان إلكترونياً"
    >
      <PrintSection index={0} title="أطراف القرض">
        <div className="pr-cols">
          <PrintParty title="بيانات العميل" party={d.customer} />
          <PrintParty
            title="بيانات الضامن"
            party={d.guarantor}
            emptyText="لا يوجد ضامن"
          />
        </div>
      </PrintSection>

      <PrintSection index={1} title="تفاصيل التمويل">
        <div className="pr-cols">
          <PrintField label="الخدمة">{d.service}</PrintField>
          <PrintField label="أصل القرض">
            <Money value={d.principal} />
          </PrintField>

          <PrintField label="نوع الفائدة">{d.interestTypeText}</PrintField>
          <PrintField label="قيمة الفائدة المحددة">{d.interestValue}</PrintField>

          <PrintField label="إجمالي قيمة الفائدة">
            <Money value={d.totalInterest} />
          </PrintField>
          <PrintField label="المصاريف الإدارية">
            <Money value={d.adminFees} />
          </PrintField>

          <PrintField label="صافي المبلغ المستلم">
            <Money value={d.netAmount} />
          </PrintField>
        </div>

        <div className="pr-box">
          <div className="pr-box-row">
            <span>أصل القرض</span>
            <strong>
              <Money value={d.principal} />
            </strong>
          </div>
          <div className="pr-box-row">
            <span>إجمالي الفائدة</span>
            <strong>
              <Money value={d.totalInterest} />
            </strong>
          </div>
          <div className="pr-box-row pr-box-row-sep">
            <span>إجمالي المبلغ المستحق</span>
            <strong>
              <Money value={d.totalAmount} />
            </strong>
          </div>
        </div>
      </PrintSection>

      <PrintSection index={2} title="الالتزام المالي والسداد">
        <div className="pr-box">
          <div className="pr-box-row pr-box-big">
            <span>إجمالي المبلغ المطلوب سداده</span>
            <strong>
              <Money value={d.totalAmount} />
            </strong>
          </div>

          <div className="pr-box-sep" />

          <div className="pr-cols">
            <PrintField label="مدة القرض">{d.duration} شهر</PrintField>
            <PrintField label="القسط الشهري">
              <Money value={d.monthlyInstallment} />
            </PrintField>

            <PrintField label="إجمالي المسدد">
              <Money value={d.paidAmount} />
            </PrintField>
            <PrintField label="المبلغ المتبقي">
              <Money value={d.remainingAmount} />
            </PrintField>
          </div>
        </div>
      </PrintSection>

      <PrintSection index={3} title="جدول الأقساط">
        {d.installments.length > 0 ? (
          <PrintTable
            headers={[
              "رقم القسط",
              "تاريخ الاستحقاق",
              "قيمة القسط",
              "المبلغ المدفوع",
              "المبلغ المتبقي",
              "حالة السداد",
            ]}
          >
            {d.installments.map((row) => (
              <tr key={row.number}>
                <td>{row.number}</td>
                <td>{row.dueDate}</td>
                <td>{row.amount}</td>
                <td>{row.paidAmount}</td>
                <td>{row.remainingAmount}</td>
                <td>{row.status}</td>
              </tr>
            ))}
          </PrintTable>
        ) : (
          <p className="pr-muted">لا يوجد جدول أقساط لهذا القرض</p>
        )}
      </PrintSection>

      <PrintSection index={4} title="ملاحظات وتوضيحات">
        <p className="pr-notes">{d.notes || "لا توجد ملاحظات"}</p>
      </PrintSection>
    </PrintFrame>
  );
}

// =========================
// Print: Payment receipt
// =========================

function PaymentReceiptPrint({ d }) {
  const hasAllocations = d.allocations.length > 0;

  // section numbers shift if there is no allocations table
  const financialIndex = hasAllocations ? 3 : 2;

  return (
    <PrintFrame
      d={d}
      title={`إيصال سداد دفعة قرض رقم : ${d.loanNumber}`}
      subtitle="إيصال رسمي بسداد دفعة من القرض"
      signRole="المسؤول عن استلام الدفعة"
      footerText="تم إنشاء هذا الإيصال إلكترونياً"
    >
      <PrintSection index={0} title="بيانات العميل والقرض">
        <div className="pr-cols">
          <PrintParty title="بيانات العميل" party={d.customer} />

          <div>
            <h3 className="pr-col-title">بيانات القرض</h3>
            <div className="pr-stack">
              <PrintField label="رقم القرض">{d.loanNumber}</PrintField>
              <PrintField label="الخدمة">{d.service}</PrintField>
              <PrintField label="إجمالي القرض">
                <Money value={d.totalAmount} />
              </PrintField>
            </div>
          </div>
        </div>
      </PrintSection>

      <PrintSection index={1} title="تفاصيل الدفعة">
        <div className="pr-cols">
          <PrintField label="تاريخ السداد">{d.payment.date}</PrintField>
          <PrintField label="طريقة السداد">{d.payment.method}</PrintField>
        </div>

        <div className="pr-box">
          <div className="pr-box-row pr-box-big">
            <span>المبلغ المستلم</span>
            <strong>
              <Money value={d.payment.amount} />
            </strong>
          </div>
        </div>
      </PrintSection>

      {hasAllocations && (
        <PrintSection index={2} title="توزيع الدفعة على الأقساط">
          <PrintTable
            headers={["رقم القسط", "تاريخ الاستحقاق", "المبلغ المسدد"]}
          >
            {d.allocations.map((row, index) => (
              <tr key={index}>
                <td>{row.number}</td>
                <td>{row.dueDate}</td>
                <td>
                  <Money value={row.amount} />
                </td>
              </tr>
            ))}
          </PrintTable>
        </PrintSection>
      )}

      <PrintSection index={financialIndex} title="الموقف المالي بعد السداد">
        <div className="pr-box">
          <div className="pr-box-row pr-box-big">
            <span>إجمالي المبلغ المطلوب سداده</span>
            <strong>
              <Money value={d.totalAmount} />
            </strong>
          </div>

          <div className="pr-box-sep" />

          <div className="pr-cols">
            <PrintField label="إجمالي المسدد">
              <Money value={d.paidAmount} />
            </PrintField>
            <PrintField label="المبلغ المتبقي">
              <Money value={d.remainingAmount} />
            </PrintField>

            <PrintField label="القسط الشهري">
              <Money value={d.monthlyInstallment} />
            </PrintField>
            <PrintField label="نسبة السداد">
              {d.progress.toFixed(1)}%
            </PrintField>
          </div>
        </div>
      </PrintSection>

      <PrintSection index={financialIndex + 1} title="ملاحظات وتوضيحات">
        <p className="pr-notes">{d.payment.note || "لا توجد ملاحظات"}</p>
      </PrintSection>
    </PrintFrame>
  );
}

// =========================
// Main Component
// =========================

export default function CreateLoanPayment() {
 
  const navigate = useNavigate();


  // Payment History
const [payments, setPayments] = useState([]);
const [paymentsLoading, setPaymentsLoading] = useState(false);

// Edit Payment
const [showEditPayment, setShowEditPayment] = useState(false);
const [editingPayment, setEditingPayment] = useState(null);
const [editAmount, setEditAmount] = useState("");
const [editDate, setEditDate] = useState("");
const [editMethod, setEditMethod] = useState("cash");
const [editNote, setEditNote] = useState("");
const [editSubmitting, setEditSubmitting] = useState(false);

// Delete Payment
const [deletingPaymentId, setDeletingPaymentId] = useState(null);

// Print
const [printMode, setPrintMode] = useState(null); // loan | payment
const [showPrintOptions, setShowPrintOptions] = useState(false);
const [printPaper, setPrintPaper] = useState("a4"); // a4 | thermal
const [printReady, setPrintReady] = useState(false);

  // Search
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // Loan
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [loanLoading, setLoanLoading] = useState(false);

  // Payment form
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [note, setNote] = useState("");

  // Submit
  const [submitting, setSubmitting] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);

  // Messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");



  // =========================
// Print
// =========================


const fetchPayments = async (loanId) => {
  if (!loanId) return;

  try {
    setPaymentsLoading(true);

    const response = await api.get(
      `/loan/${loanId}/payments`
    );

    const data = response.data?.data || response.data;

    setPayments(
      data?.payments ||
      data?.data ||
      data?.results ||
      (Array.isArray(data) ? data : [])
    );

  } catch (err) {
    console.error("Fetch payments error:", err);
    setPayments([]);
    setError(
      err.response?.data?.message ||
      "تعذر تحميل عمليات السداد"
    );
  } finally {
    setPaymentsLoading(false);
  }
};

useEffect(() => {
  if (!printReady || !printMode) return;

  const timer = setTimeout(() => {
    window.print();
  }, 500);

  const handleAfterPrint = () => {
    setPrintReady(false);
    setPrintMode(null);
  };

  window.addEventListener("afterprint", handleAfterPrint);

  return () => {
    clearTimeout(timer);
    window.removeEventListener("afterprint", handleAfterPrint);
  };
}, [printReady, printMode, printPaper]);
  // =========================
  // Search Loans
  // =========================

const openPrintOptions = (type) => {
  if (type === "payment" && !paymentResult) return;

  setPrintReady(false);
  setPrintMode(type);
  setShowPrintOptions(true);
};

const handlePrintSelection = (paper) => {
  setPrintPaper(paper);
  setShowPrintOptions(false);
  setPrintReady(true);
};

const closePrintOptions = () => {
  setShowPrintOptions(false);
  setPrintReady(false);
  setPrintMode(null);
};

  useEffect(() => {
    const trimmedSearch = search.trim();

    if (!trimmedSearch) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        setSearchLoading(true);
        setError("");

        const response = await api.get("/loan/search", {
          params: {
            search: trimmedSearch,
            page: 1,
            limit: 10,
          },
        });

        const data = response.data;

        setSearchResults(
          data?.data?.loans ||
            data?.data?.results ||
            data?.data ||
            []
        );
      } catch (err) {
        console.error("Search loans error:", err);
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [search]);

  // =========================
  // Fetch Full Loan Details
  // =========================

  const fetchLoanDetails = async (loanId) => {
    const response = await api.get(`/loan/${loanId}`);

    const data = response.data?.data || response.data;

    return data;
  };

  // =========================
  // Select Loan
  // =========================

  const selectLoan = async (loan) => {
    try {
      setLoanLoading(true);
      setError("");
      setSuccess("");

      setSearch("");
      setSearchResults([]);

      setAmount("");
      setNote("");
      setPaymentResult(null);

      // Fetch loan details including installments
      const loanDetails = await fetchLoanDetails(loan._id);

      setSelectedLoan(loanDetails);
      await fetchPayments(loan._id);
    } catch (err) {
      console.error("Fetch loan details error:", err);

      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء تحميل تفاصيل القرض"
      );
    } finally {
      setLoanLoading(false);
    }
  };

  // =========================
  // Refresh Loan
  // =========================

  const refreshLoan = async () => {
    if (!selectedLoan?._id) return;

    try {
      setLoanLoading(true);

      const loanDetails = await fetchLoanDetails(selectedLoan._id);

      setSelectedLoan(loanDetails);
      await fetchPayments(selectedLoan._id);
    } catch (err) {
      console.error("Refresh loan error:", err);

      setError("تعذر تحديث بيانات القرض");
    } finally {
      setLoanLoading(false);
    }
  };

  // =========================
  // Reset
  // =========================

  const resetSelectedLoan = () => {
    setSelectedLoan(null);
    setAmount("");
    setNote("");
    setPaymentResult(null);
    setError("");
    setSuccess("");
    setSearch("");
    setSearchResults([]);
  };

  // =========================
  // Create Payment
  // =========================



 const handleSubmit = async (e) => {
  e.preventDefault();

  console.log("Submit clicked");

  if (!loanId) {
    setError("لم يتم تحديد القرض بشكل صحيح");
    return;
  }

  const paymentAmount = Number(amount);

  if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
    setError("من فضلك أدخل مبلغ سداد صحيح");
    return;
  }

  const currentRemainingAmount = Number(
    loan?.remainingAmount ??
    repayment?.remainingAmount ??
    0
  );

  if (paymentAmount > currentRemainingAmount) {
    setError(
      `مبلغ السداد أكبر من المبلغ المتبقي (${formatMoney(
        currentRemainingAmount
      )} جنيه)`
    );
    return;
  }

  try {
    setSubmitting(true);
    setError("");
    setSuccess("");
    setPaymentResult(null);

    const response = await api.post(
      `/loan/${loanId}/payments`,
      {
        amount: paymentAmount,
        paymentDate,
        paymentMethod,
        note,
      }
    );

    const result = response.data?.data || response.data;

    setPaymentResult(result);
    setSuccess("تم تسجيل عملية السداد بنجاح");

    setAmount("");
    setNote("");

    const updatedLoan = await fetchLoanDetails(loanId);

    setSelectedLoan(updatedLoan);
    await fetchPayments(loanId);

  } catch (err) {
    console.error("Create payment error:", err);

    setError(
      err.response?.data?.message ||
      err.response?.data?.error ||
      "حدث خطأ أثناء تسجيل عملية السداد"
    );
  } finally {
    setSubmitting(false);
  }
};



// =====================================
// Open Edit Payment Modal
// =====================================

const openEditPayment = (payment) => {
  setEditingPayment(payment);

  setEditAmount(String(payment.amount || ""));

  const date = new Date(payment.paymentDate);

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  ).toISOString().split("T")[0];

  setEditDate(localDate);

  setEditMethod(payment.paymentMethod || "cash");
  setEditNote(payment.note || "");

  setShowEditPayment(true);
};


// =====================================
// Close Edit Modal
// =====================================

const closeEditPayment = () => {
  if (editSubmitting) return;

  setShowEditPayment(false);
  setEditingPayment(null);
  setEditAmount("");
  setEditDate("");
  setEditMethod("cash");
  setEditNote("");
};


// =====================================
// Update Payment
// =====================================

const handleUpdatePayment = async (e) => {
  e.preventDefault();

  if (!editingPayment?._id) return;

  const paymentAmount = Number(editAmount);

  if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
    setError("أدخل مبلغ سداد صحيح");
    return;
  }

  if (!editDate) {
    setError("تاريخ السداد مطلوب");
    return;
  }

  try {
    setEditSubmitting(true);
    setError("");
    setSuccess("");

    await api.put(
      `/loan/payments/${editingPayment._id}`,
      {
        amount: paymentAmount,
        paymentDate: editDate,
        paymentMethod: editMethod,
        note: editNote,
      }
    );

    setShowEditPayment(false);
    setEditingPayment(null);

    await fetchLoanDetailsAndRefresh();

    setSuccess("تم تعديل عملية السداد بنجاح");

  } catch (err) {
    console.error("Update payment error:", err);

    setError(
      err.response?.data?.message ||
      "حدث خطأ أثناء تعديل عملية السداد"
    );
  } finally {
    setEditSubmitting(false);
  }
};


// =====================================
// Refresh After Payment Modification
// =====================================

const fetchLoanDetailsAndRefresh = async () => {
  if (!loanId) return;

  const updatedLoan = await fetchLoanDetails(loanId);

  setSelectedLoan(updatedLoan);

  await fetchPayments(loanId);
};


// =====================================
// Delete Payment
// =====================================

const handleDeletePayment = async (payment) => {
  if (!payment?._id) return;

  const result = await showAlertConfirm({
    title: "تأكيد حذف عملية السداد",
    text: `هل أنت متأكد من حذف عملية السداد بقيمة ${formatMoney(
      payment.amount
    )} جنيه؟ سيتم إعادة حساب المبالغ المسددة والمتبقية للقرض.`,
    icon: "warning",
    confirmButtonText: "نعم، احذف",
    cancelButtonText: "إلغاء",
  });

  if (!result.isConfirmed) return;

  try {
    setDeletingPaymentId(payment._id);
    setError("");
    setSuccess("");

    await api.delete(`/loan/payments/${payment._id}`);

    await fetchLoanDetailsAndRefresh();

    setSuccess("تم حذف عملية السداد بنجاح");

  } catch (err) {
    console.error("Delete payment error:", err);

    setError(
      err.response?.data?.message ||
      "حدث خطأ أثناء حذف عملية السداد"
    );
  } finally {
    setDeletingPaymentId(null);
  }
};


  // =========================
  // Loan Data
  // =========================

  const loan = selectedLoan?.loan || selectedLoan;
 const loanId = loan?._id;
  const financialSummary = selectedLoan?.financialSummary || {};

  const repayment = financialSummary?.repayment || {};

  const installments = selectedLoan?.installments || [];

  const totalAmount = Number(
    loan?.totalAmount ?? financialSummary?.repayment?.totalAmount ?? 0
  );

  const paidAmount = Number(
    loan?.paidAmount ?? repayment?.paidAmount ?? 0
  );

  const remainingAmount = Number(
    loan?.remainingAmount ?? repayment?.remainingAmount ?? 0
  );

  const monthlyInstallment = Number(
    loan?.monthlyInstallment ?? repayment?.monthlyInstallment ?? 0
  );

  const duration = Number(
    loan?.duration ?? repayment?.duration ?? installments.length
  );

  // =========================
  // Status
  // =========================

  const getInstallmentStatus = (installment) => {
    const status = installment.status;

    if (installmentStatusMap[status]) {
      return installmentStatusMap[status];
    }

    return {
      label: status || "غير محدد",
      color: "bg-gray-500/10 text-gray-500",
    };
  };

  // =========================
  // Print data
  // =========================

  const printData = buildPrintData({
    loan,
    installments,
    totalAmount,
    paidAmount,
    remainingAmount,
    monthlyInstallment,
    duration,
    paymentResult,
    paymentDate,
    paymentMethod,
    amount,
    adminFees: loan?.administrativeExpenses ?? loan?.adminFees ?? 0,
    getStatus: getInstallmentStatus,
  });

  // =========================
  // UI
  // =========================

  return (
    <div className="min-h-screen " dir="rtl">
      <div className="mx-auto  space-y-6">

{/* ========================= */}
{/* Page Header */}
{/* ========================= */}

<div className=" overflow-hidden border border-[color:var(--secondary)] bg-[color:var(--background)] ">

  <div className="bg-[color:var(--primary)] text-white p-4 sm:p-6">

    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

      {/* Title & Back Button */}
      <div className="flex items-center gap-3">

           <div className="w-11 h-11 sm:w-14 sm:h-14 shrink-0 rounded-lg bg-white/10 flex items-center justify-center">
              <CopticCross size={24} className="text-[color:var(--s)]" />
            </div>

        <div>
          <h1 className="text-lg sm:text-2xl font-bold">
            تسجيل دفعة قرض
          </h1>

          <p className="text-white/70 text-xs sm:text-sm mt-2">
            البحث عن قرض وتسجيل دفعة مع متابعة جدول الأقساط
          </p>
        </div>

      </div>

      {/* Header Icon */}
      <div className="hidden sm:flex w-12 h-12 items-center justify-center rounded-lg border border-white/10">
        <HandCoins size={25} />
      </div>

    </div>

  </div>


</div>

        {/* ========================= */}
        {/* Alerts */}
        {/* ========================= */}

        {error && (
          <div className="flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-red-600">
            <AlertCircle size={20} />

            <p className="flex-1 text-sm">{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              className="rounded-lg p-1 hover:bg-red-500/10"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-emerald-600">
            <CheckCircle2 size={20} />

            <p className="text-sm">{success}</p>
          </div>
        )}
{/* ========================= */}
{/* Search Loan */}
{/* ========================= */}

{!selectedLoan && (
  <div className="p-3 overflow-hidden rounded-lg border border-[color:var(--secondary)] bg-[color:var(--background)] shadow-sm">

    {/* Header */}
    <div className=" p-3 border-b border-[color:var(--secondary)] px-4 py-4 sm:px-6">
      <h2 className="text-base font-bold text-[color:var(--primary)] sm:text-lg">
        البحث عن قرض
      </h2>

      <p className="mt-1 text-xs text-gray-500 sm:text-sm">
        ابحث باستخدام رقم القرض أو اسم العميل لتسجيل دفعة جديدة.
      </p>
    </div>

    <div className="p-4 sm:p-6">

      {/* Search Input */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-[color:var(--primary)]">
          بيانات البحث
        </label>

        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="رقم القرض أو اسم العميل..."
            className="
              h-12 w-full rounded-lg
              border border-[color:var(--secondary)]
              bg-[color:var(--background)]
              px-4 pl-11
              text-sm text-[color:var(--primary)]
              placeholder:text-gray-400
              outline-none transition-colors
              focus:border-[color:var(--primary)]
              focus:ring-2 focus:ring-[color:var(--primary)]/10
            "
          />

          {searchLoading && (
            <Loader2
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 animate-spin text-gray-400"
            />
          )}
        </div>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="mt-5 overflow-hidden rounded-lg border border-[color:var(--secondary)]">

          <div className="border-b border-[color:var(--secondary)] bg-gray-50 px-4 py-3">
            <p className="text-sm font-semibold text-[color:var(--primary)]">
              نتائج البحث ({searchResults.length})
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {searchResults.map((loanItem) => {
              const loanData = loanItem.loan || loanItem;

              const customer =
                loanData.customer?.Name ||
                loanData.customer?.name ||
                "غير معروف";

              return (
                <button
                  key={loanItem._id}
                  type="button"
                  onClick={() => selectLoan(loanItem)}
                  className="
                    w-full p-4 text-right
                    transition-colors
                    hover:bg-gray-50
                    focus:outline-none
                    focus:bg-gray-50
                  "
                >
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">

                    {/* Customer & Loan Number */}
                    <div>
                      <p className="font-bold text-[color:var(--primary)]">
                        {customer}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        رقم القرض: {loanData.loanNumber || "-"}
                      </p>
                    </div>

                    {/* Financial Information */}
                    <div className="grid grid-cols-2 gap-4 text-sm md:flex md:gap-6">

                      <div>
                        <p className="mb-1 text-xs text-gray-500">
                          إجمالي القرض
                        </p>

                        <p className="font-semibold text-[color:var(--primary)]">
                          {formatMoney(loanData.totalAmount)} ج.م
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs text-gray-500">
                          المبلغ المتبقي
                        </p>

                        <p className="font-semibold text-red-600">
                          {formatMoney(loanData.remainingAmount)} ج.م
                        </p>
                      </div>

                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* No Results */}
      {search.trim() !== "" &&
        !searchLoading &&
        searchResults.length === 0 && (
          <div className="mt-5 rounded-lg border border-dashed border-[color:var(--secondary)] bg-gray-50 px-4 py-8 text-center">
            <p className="text-sm font-semibold text-gray-600">
              لا توجد نتائج
            </p>

            <p className="mt-1 text-xs text-gray-400">
              تأكد من رقم القرض أو اسم العميل وحاول مرة أخرى.
            </p>
          </div>
        )}

    </div>
  </div>
)}

        {/* ========================= */}
        {/* Loan Loading */}
        {/* ========================= */}

        {loanLoading && (
          <div className="p-3 flex min-h-40 items-center justify-center rounded-lg border bg-white">
            <div className="text-center">
              <Loader2
                className="mx-auto mb-3 animate-spin text-[var(--primary)]"
                size={32}
              />

              <p className="text-sm text-gray-500">
                جاري تحميل تفاصيل القرض والأقساط...
              </p>
            </div>
          </div>
        )}

        {/* ========================= */}
        {/* Selected Loan */}
        {/* ========================= */}

        {selectedLoan && !loanLoading && (
          <>
            {/* Loan Header */}

            <div className=" rounded-lg border border-gray-200 bg-white p-4 shadow-sm md:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-[var(--primary)]/10 p-3 text-[var(--primary)]">
                    <Receipt size={24} />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold">
                      بيانات القرض
                    </h2>

                    <p className="text-sm text-gray-500">
                      رقم القرض: {loan?.loanNumber || "-"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-3">
                  <button
                    type="button"
                    onClick={refreshLoan}
                    disabled={loanLoading}
                    className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    <RefreshCw size={16} />
                    تحديث
                  </button>
<div className="flex flex-wrap items-center gap-2">

  {/* طباعة كشف القرض */}
  <button
    type="button"
    onClick={() => openPrintOptions("loan")}
    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-sm font-semibold transition-colors"
  >
    <Printer size={16} />
    طباعة كشف القرض
  </button>

  {/* طباعة إيصال الدفع */}
  <button
    type="button"
    onClick={() => openPrintOptions("payment")}
    disabled={!paymentResult}
    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <Printer size={16} />
    طباعة إيصال الدفع
  </button>

</div>

{/* ========================= */}
{/* Print Options Modal */}
{/* ========================= */}

{showPrintOptions && (
  <div
    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4"
    onClick={closePrintOptions}
  >
    <div
      dir="rtl"
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-md overflow-hidden rounded-xl border border-[color:var(--secondary)] bg-[color:var(--background)] shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[color:var(--secondary)] p-5">
        <div>
          <h2 className="text-lg font-bold text-[color:var(--primary)]">
            اختيار نوع الطباعة
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            اختر حجم الورق المناسب للطابعة
          </p>
        </div>

        <button
          type="button"
          onClick={closePrintOptions}
          className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
        >
          <X size={20} />
        </button>
      </div>

      {/* Options */}
      <div className="space-y-3 p-5">

        {/* A4 */}
        <button
          type="button"
          onClick={() => handlePrintSelection("a4")}
          className="group flex w-full items-center gap-4 rounded-xl p-4 text-right transition hover:border-[color:var(--primary)] hover:bg-[color:var(--primary)]/5"
        >
          <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
            <Receipt size={27} />
          </div>

          <div className="flex-1">
            <h3 className="font-bold text-[color:var(--primary)]">
              طباعة ورق A4
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              للطابعات العادية والورق بحجم A4
            </p>
          </div>

          <ArrowRight
            size={20}
            className="rotate-180 text-gray-400 transition group-hover:text-[color:var(--primary)]"
          />
        </button>

        {/* Thermal */}
        <button
          type="button"
          onClick={() => handlePrintSelection("thermal")}
          className="group flex w-full items-center gap-4 rounded-xl  p-4 text-right transition hover:border-[color:var(--primary)] hover:bg-[color:var(--primary)]/5"
        >
          <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
            <Printer size={27} />
          </div>

          <div className="flex-1">
            <h3 className="font-bold text-[color:var(--primary)]">
              طباعة حرارية 80mm
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              لطابعات الفواتير والإيصالات الصغيرة
            </p>
          </div>

          <ArrowRight
            size={20}
            className="rotate-180 text-gray-400 transition group-hover:text-[color:var(--primary)]"
          />
        </button>
      </div>

      {/* Footer */}
      <div className="border-t border-[color:var(--secondary)] px-5 py-3">
        <p className="text-center text-xs text-gray-400">
          سيتم طباعة {printMode === "loan" ? "تفاصيل القرض" : "إيصال السداد"} حسب الحجم المحدد
        </p>
      </div>
    </div>
  </div>
)}





                  <button
                    type="button"
                    onClick={resetSelectedLoan}
                    className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-500 transition hover:bg-red-50"
                  >
                    <X size={16} />
                    تغيير القرض
                  </button>
                </div>
              </div>

              {/* Customer */}

{/* ===================================================== */}
{/* Customer / Guarantor / Service Information */}
{/* ===================================================== */}

<div className="grid grid-cols-1 gap-5 my-5 xl:grid-cols-3">

  {/* ================= Customer ================= */}
  <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">

    <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-4">
      <User size={20} className="text-gray-600" />

      <div>
        <h3 className="font-bold text-gray-800">بيانات العميل</h3>
        <p className="mt-1 text-xs text-gray-500">
          المعلومات الشخصية للعميل
        </p>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-x-5 gap-y-5 p-5 sm:grid-cols-2">

      <div className="sm:col-span-2">
        <p className="mb-1.5 text-xs text-gray-500">اسم العميل</p>
        <p className="font-bold text-gray-800">
          {loan?.customer?.Name || loan?.customer?.name || "-"}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-xs text-gray-500">رقم العميل</p>
        <p className="font-semibold text-gray-700">
          {loan?.customer?.ID || "-"}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-xs text-gray-500">رقم الهاتف</p>
        <p dir="ltr" className="text-right font-semibold text-gray-700">
          {loan?.customer?.Phone || "-"}
        </p>
      </div>

      <div className="sm:col-span-2">
        <p className="mb-1.5 text-xs text-gray-500">الرقم القومي</p>
        <p className="font-semibold text-gray-700">
          {loan?.customer?.NationalID || "-"}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-xs text-gray-500">البلد / العنوان</p>
        <p className="font-semibold text-gray-700">
          {loan?.customer?.Country || "-"}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-xs text-gray-500">النشاط</p>
        <p className="font-semibold text-gray-700">
          {loan?.customer?.Activity || "-"}
        </p>
      </div>

      <div className="sm:col-span-2 flex items-center justify-between border-t border-gray-100 pt-4">
        <span className="text-xs text-gray-500">حالة العميل</span>
        <span className="text-sm font-semibold text-gray-700">
          {loan?.customer?.isActive ? "نشط" : "غير نشط"}
        </span>
      </div>

    </div>
  </div>


  {/* ================= Guarantor ================= */}
  <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">

    <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-4">
      <User size={20} className="text-gray-600" />

      <div>
        <h3 className="font-bold text-gray-800">بيانات الضامن</h3>
        <p className="mt-1 text-xs text-gray-500">
          المعلومات الشخصية للضامن
        </p>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-x-5 gap-y-5 p-5 sm:grid-cols-2">

      <div className="sm:col-span-2">
        <p className="mb-1.5 text-xs text-gray-500">اسم الضامن</p>
        <p className="font-bold text-gray-800">
          {loan?.guarantor?.Name || loan?.guarantor?.name || "-"}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-xs text-gray-500">رقم الهاتف</p>
        <p dir="ltr" className="text-right font-semibold text-gray-700">
          {loan?.guarantor?.Phone || "-"}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-xs text-gray-500">الرقم القومي</p>
        <p className="font-semibold text-gray-700">
          {loan?.guarantor?.NationalID || "-"}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-xs text-gray-500">البلد / العنوان</p>
        <p className="font-semibold text-gray-700">
          {loan?.guarantor?.Country || "-"}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-xs text-gray-500">النشاط</p>
        <p className="font-semibold text-gray-700">
          {loan?.guarantor?.Activity || "-"}
        </p>
      </div>

      <div className="sm:col-span-2 flex items-center justify-between border-t border-gray-100 pt-4">
        <span className="text-xs text-gray-500">حالة الضامن</span>
        <span className="text-sm font-semibold text-gray-700">
          {loan?.guarantor?.isActive ? "نشط" : "غير نشط"}
        </span>
      </div>

    </div>
  </div>


  {/* ================= Service ================= */}
  <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">

    <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-4">
      <Landmark size={20} className="text-gray-600" />

      <div>
        <h3 className="font-bold text-gray-800">بيانات الخدمة</h3>
        <p className="mt-1 text-xs text-gray-500">
          بيانات الجهة المسؤولة عن القرض
        </p>
      </div>
    </div>

    <div className="space-y-5 p-5">

      <div>
        <p className="mb-1.5 text-xs text-gray-500">اسم الخدمة</p>
        <p className="font-bold text-gray-800">
          {loan?.service?.name || "-"}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-xs text-gray-500">وصف الخدمة</p>
        <p className="text-sm leading-6 text-gray-700">
          {loan?.service?.description || "-"}
        </p>
      </div>

      {/* <div className="border-t border-gray-100 pt-4">
        <p className="mb-1.5 text-xs text-gray-500">الرصيد الافتتاحي</p>
        <p className="font-semibold text-gray-800">
          {Number(loan?.service?.openingBalance || 0).toLocaleString("en-EG", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })} ج.م
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-xs text-gray-500">الرصيد الحالي</p>
        <p className="text-xl font-bold text-gray-900">
          {Number(loan?.service?.currentBalance || 0).toLocaleString("en-EG", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })} ج.م
        </p>
      </div> */}

      {/* <div className="flex items-center justify-between border-t border-gray-100 pt-4">
        <span className="text-xs text-gray-500">حالة الخدمة</span>
        <span className="text-sm font-semibold text-gray-700">
          {loan?.service?.isActive ? "نشطة" : "غير نشطة"}
        </span>
      </div> */}

    </div>
  </div>

</div>

              {/* Financial Cards */}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {/* Total */}

                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <Receipt size={18} />

                    <span className="text-sm">
                      إجمالي القرض
                    </span>
                  </div>

                  <p className="text-xl font-bold text-gray-800">
                    {formatMoney(totalAmount)}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    جنيه مصري
                  </p>
                </div>

                {/* Monthly */}

                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <Calendar size={18} />

                    <span className="text-sm">
                      قيمة القسط
                    </span>
                  </div>

                  <p className="text-xl font-bold text-[var(--primary)]">
                    {formatMoney(monthlyInstallment)}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    مدة القرض: {duration} شهر
                  </p>
                </div>

                {/* Paid */}

                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <Wallet size={18} />

                    <span className="text-sm">
                      إجمالي المدفوع
                    </span>
                  </div>

                  <p className="text-xl font-bold text-emerald-600">
                    {formatMoney(paidAmount)}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    جنيه مصري
                  </p>
                </div>

                {/* Remaining */}

                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <Wallet size={18} />

                    <span className="text-sm">
                      المبلغ المتبقي
                    </span>
                  </div>

                  <p className="text-xl font-bold text-red-500">
                    {formatMoney(remainingAmount)}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    جنيه مصري
                  </p>
                </div>
              </div>

              {/* Progress */}

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    نسبة السداد
                  </span>

                  <span className="font-bold">
                    {totalAmount > 0
                      ? `${Math.min(
                          100,
                          Math.max(
                            0,
                            (paidAmount / totalAmount) * 100
                          )
                        ).toFixed(1)}%`
                      : "0%"}
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-md bg-gray-100">
                  <div
                    className="h-full rounded-md bg-emerald-500 transition-all duration-500"
                    style={{
                      width: `${
                        totalAmount > 0
                          ? Math.min(
                              100,
                              Math.max(
                                0,
                                (paidAmount / totalAmount) * 100
                              )
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* ========================= */}
            {/* Installments Table */}
            {/* ========================= */}


<div className="p-3 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
  {/* Header */}
  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4">
    <div>
      <h2 className="text-base font-bold text-slate-800">
        جدول الأقساط
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        تفاصيل الأقساط ومتابعة عمليات السداد
      </p>
    </div>

    <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
      <span className="text-xs text-slate-500">
        إجمالي الأقساط
      </span>
      <span className="text-sm font-bold tabular-nums text-slate-800">
        {installments.length}
      </span>
    </div>
  </div>

  {installments.length > 0 ? (
    <>
      {/* Desktop Table */}
      <div className="hidden max-h-96 overflow-auto md:block">
        <table className="w-full min-w-[800px] border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-slate-100">
            <tr className="border-b border-slate-200 text-xs font-bold text-slate-600">
              <th className="px-5 py-4 text-center">رقم القسط</th>
              <th className="px-5 py-4 text-center">تاريخ الاستحقاق</th>
              <th className="px-5 py-4 text-center">قيمة القسط</th>
              <th className="px-5 py-4 text-center">المبلغ المدفوع</th>
              <th className="px-5 py-4 text-center">المبلغ المتبقي</th>
              <th className="px-5 py-4 text-center">حالة السداد</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {installments.map((installment, index) => {
              const status = getInstallmentStatus(installment);

              return (
                <tr
                  key={installment.installmentNumber ?? index}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-5 py-4 text-center">
                    <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-slate-100 px-2 text-xs font-bold text-slate-700">
                      {installment.installmentNumber ?? index + 1}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-center font-medium text-slate-700">
                    {formatDate(installment.dueDate)}
                  </td>

                  <td className="px-5 py-4 text-center font-semibold tabular-nums text-slate-800">
                    {formatMoney(installment.amount)}
                  </td>

                  <td className="px-5 py-4 text-center font-semibold tabular-nums text-emerald-700">
                    {formatMoney(installment.paidAmount)}
                  </td>

                  <td className="px-5 py-4 text-center font-semibold tabular-nums text-slate-700">
                    {formatMoney(installment.remainingAmount)}
                  </td>

                  <td className="px-5 py-4 text-center">
                    <span
                      className={`inline-flex min-w-20 items-center justify-center rounded-md border px-3 py-1.5 text-xs font-semibold ${status.color}`}
                    >
                      {status.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 bg-slate-50/50 p-3 md:hidden">
        {installments.map((installment, index) => {
          const status = getInstallmentStatus(installment);

          return (
            <div
              key={installment.installmentNumber ?? index}
              className="overflow-hidden rounded-lg border border-slate-200 bg-white"
            >
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
                <span className="text-sm font-bold text-slate-800">
                  القسط رقم {installment.installmentNumber ?? index + 1}
                </span>

                <span
                  className={`inline-flex items-center justify-center rounded-md border px-3 py-1 text-xs font-semibold ${status.color}`}
                >
                  {status.label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-4 p-4">
                <div>
                  <p className="text-xs text-slate-400">تاريخ الاستحقاق</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {formatDate(installment.dueDate)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">قيمة القسط</p>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-slate-800">
                    {formatMoney(installment.amount)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">المبلغ المدفوع</p>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-emerald-700">
                    {formatMoney(installment.paidAmount)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">المبلغ المتبقي</p>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-slate-700">
                    {formatMoney(installment.remainingAmount)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  ) : (
    <div className="px-5 py-14 text-center">
      <p className="text-sm font-semibold text-slate-600">
        لا يوجد جدول أقساط لهذا القرض
      </p>
      <p className="mt-1 text-xs text-slate-400">
        ستظهر تفاصيل الأقساط هنا عند توفرها
      </p>
    </div>
  )}
</div>


{/* ====================================== */}
{/* Payment History */}
{/* ====================================== */}

<div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">

  {/* Header */}
  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4">

    <div>
      <h2 className="text-base font-bold text-slate-800">
        سجل عمليات السداد
      </h2>

      <p className="mt-1 text-xs text-slate-500">
        عرض وتعديل وحذف عمليات السداد المسجلة
      </p>
    </div>

    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
      <span className="text-xs text-gray-500">
        عدد العمليات:
      </span>

      <span className="mr-2 font-bold text-slate-800">
        {payments.length}
      </span>
    </div>

  </div>

  {/* Content */}
  <div className="p-4">

    {paymentsLoading ? (

      <div className="flex justify-center py-10">
        <Loader2
          size={28}
          className="animate-spin text-[var(--primary)]"
        />
      </div>

    ) : payments.length > 0 ? (

      <div className="overflow-x-auto rounded-lg border border-slate-200">

        <table className="w-full min-w-[850px] text-sm">

          <thead className="bg-slate-100">
            <tr className="text-slate-600">

              <th className="px-4 py-4 text-center">
                #
              </th>

              <th className="px-4 py-4 text-center">
                تاريخ السداد
              </th>

              <th className="px-4 py-4 text-center">
                مبلغ السداد
              </th>

              <th className="px-4 py-4 text-center">
                طريقة الدفع
              </th>

              <th className="px-4 py-4 text-center">
                الملاحظات
              </th>

              <th className="px-4 py-4 text-center">
                الإجراءات
              </th>

            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {payments.map((payment, index) => (

              <tr
                key={payment._id}
                className="transition hover:bg-slate-50"
              >

                <td className="px-4 py-4 text-center font-semibold">
                  {index + 1}
                </td>

                <td className="px-4 py-4 text-center">
                  {formatDate(payment.paymentDate)}
                </td>

                <td className="px-4 py-4 text-center font-bold text-emerald-600">
                  {formatMoney(payment.amount)} جنيه
                </td>

                <td className="px-4 py-4 text-center">
                  {paymentMethods.find(
                    (m) => m.value === payment.paymentMethod
                  )?.label || "أخرى"}
                </td>

                <td className="max-w-[200px] truncate px-4 py-4 text-center text-gray-500">
                  {payment.note || "-"}
                </td>

                <td className="px-4 py-4">

                  <div className="flex items-center justify-center gap-2">

                    {/* Edit */}
                    <button
                      type="button"
                      onClick={() => openEditPayment(payment)}
                      disabled={deletingPaymentId !== null}
                      title="تعديل عملية السداد"
                      className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 disabled:opacity-50"
                    >
                      <Pencil size={15} />
                      تعديل
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => handleDeletePayment(payment)}
                      disabled={
                        deletingPaymentId !== null ||
                        editSubmitting
                      }
                      title="حذف عملية السداد"
                      className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      {deletingPaymentId === payment._id ? (
                        <Loader2
                          size={15}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={15} />
                      )}

                      حذف
                    </button>

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

          <tfoot className="border-t-2 border-slate-200 bg-slate-50">

            <tr>
              <td
                colSpan={2}
                className="px-4 py-4 text-center font-bold text-slate-700"
              >
                إجمالي عمليات السداد
              </td>

              <td className="px-4 py-4 text-center font-bold text-emerald-600">
                {formatMoney(
                  payments.reduce(
                    (sum, payment) =>
                      sum + Number(payment.amount || 0),
                    0
                  )
                )} جنيه
              </td>

              <td colSpan={3}></td>
            </tr>

          </tfoot>

        </table>

      </div>

    ) : (

      <div className="py-12 text-center">

        <Receipt
          size={38}
          className="mx-auto mb-3 text-gray-300"
        />

        <p className="font-semibold text-gray-600">
          لا توجد عمليات سداد
        </p>

        <p className="mt-1 text-xs text-gray-400">
          ستظهر عمليات السداد هنا بعد تسجيلها
        </p>

      </div>

    )}

  </div>

</div>



            {/* ========================= */}
            {/* Payment Form */}
            {/* ========================= */}

            <form
              onSubmit={handleSubmit}
              className="p-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm md:p-6"
            >
              <div className="mb-5 flex items-center gap-2">
                <Wallet className="text-[var(--primary)]" size={22} />

                <h2 className="text-lg font-bold">
                  تسجيل دفعة جديدة
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Amount */}

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    مبلغ السداد (جنيه)
                  </label>

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    max={remainingAmount}
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setError("");
                    }}
                    placeholder="أدخل مبلغ السداد"
                    required
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10"
                  />

                  <p className="mt-2 text-xs text-gray-400">
                    المتبقي من القرض:{" "}
                    {formatMoney(remainingAmount)} جنيه
                  </p>
                </div>

                {/* Date */}

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    تاريخ السداد
                  </label>

                  <input
                    type="date"
                    value={paymentDate}
                    onChange={(e) =>
                      setPaymentDate(e.target.value)
                    }
                    required
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10"
                  />
                </div>

                {/* Payment Method */}

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    طريقة السداد
                  </label>

                  <select
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[var(--primary)]"
                  >
                    {paymentMethods.map((method) => (
                      <option
                        key={method.value}
                        value={method.value}
                      >
                        {method.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Note */}

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    ملاحظات
                  </label>

                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="ملاحظات على عملية السداد (اختياري)"
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[var(--primary)]"
                  />
                </div>
              </div>

              {/* Submit */}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  
                  disabled={
                    submitting ||
                    !amount ||
                    Number(amount) <= 0 ||
                    remainingAmount <= 0
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />

                      جاري تسجيل السداد...
                    </>
                  ) : (
                    <>
                      <Wallet size={20} />

                      تسجيل السداد
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* ========================= */}
            {/* Payment Result */}
            {/* ========================= */}

            {paymentResult && (
              <div className="overflow-hidden rounded-lg border border-emerald-500/20 bg-white shadow-sm">
                <div className="flex items-center gap-3 border-b border-emerald-500/10 bg-emerald-500/5 p-4 md:p-6">
                  <CheckCircle2
                    className="text-emerald-600"
                    size={24}
                  />

                  <div>
                    <h2 className="font-bold text-emerald-600">
                      تم تسجيل الدفعة بنجاح
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      تفاصيل توزيع مبلغ السداد على الأقساط
                    </p>
                  </div>
                </div>

                {/* Payment Information */}

                {paymentResult.payment && (
                  <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 md:p-6">
                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-sm text-gray-500">
                        مبلغ الدفعة
                      </p>

                      <p className="mt-2 text-xl font-bold text-emerald-600">
                        {formatMoney(
                          paymentResult.payment.amount
                        )}{" "}
                        جنيه
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-sm text-gray-500">
                        تاريخ الدفعة
                      </p>

                      <p className="mt-2 text-lg font-bold">
                        {formatDate(
                          paymentResult.payment.paymentDate ||
                            paymentDate
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {/* Allocations */}

                {paymentResult.allocations?.length > 0 && (
                  <div className="p-4 md:p-6">
                    <h3 className="mb-4 font-bold">
                      توزيع الدفعة على الأقساط
                    </h3>

                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                      <table className="w-full min-w-[400px] text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-center">
                              رقم القسط
                            </th>

                            <th className="px-4 py-3 text-center">
                              تاريخ الاستحقاق
                            </th>

                            <th className="px-4 py-3 text-center">
                              المبلغ المخصص
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {paymentResult.allocations.map(
                            (allocation, index) => (
                              <tr
                                key={index}
                                className="border-t border-gray-100"
                              >
                                <td className="px-4 py-3 text-center font-semibold">
                                  {allocation.installmentNumber}
                                </td>

                                <td className="px-4 py-3 text-center">
                                  {formatDate(
                                    allocation.dueDate
                                  )}
                                </td>

                                <td className="px-4 py-3 text-center font-bold text-emerald-600">
                                  {formatMoney(
                                    allocation.allocatedAmount
                                  )}{" "}
                                  جنيه
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}


{/* ====================================== */}
{/* Edit Payment Modal */}
{/* ====================================== */}

{showEditPayment && editingPayment && (

  <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4">

    <form
      onSubmit={handleUpdatePayment}
      dir="rtl"
      className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[var(--secondary)] bg-white shadow-2xl"
    >

      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 p-5">

        <div>
          <h2 className="text-lg font-bold text-[var(--primary)]">
            تعديل عملية السداد
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            تعديل بيانات عملية السداد المسجلة
          </p>
        </div>

        <button
          type="button"
          onClick={closeEditPayment}
          disabled={editSubmitting}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-200 disabled:opacity-50"
        >
          <X size={20} />
        </button>

      </div>

      {/* Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5">

        <div>
          <label className="mb-2 block text-sm font-semibold">
            مبلغ السداد (جنيه)
          </label>

          <input
            type="number"
            min="0.01"
            step="0.01"
            value={editAmount}
            onChange={(e) => setEditAmount(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            تاريخ السداد
          </label>

          <input
            type="date"
            value={editDate}
            onChange={(e) => setEditDate(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            طريقة السداد
          </label>

          <select
            value={editMethod}
            onChange={(e) => setEditMethod(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[var(--primary)]"
          >
            {paymentMethods.map((method) => (
              <option key={method.value} value={method.value}>
                {method.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            ملاحظات
          </label>

          <textarea
            rows={3}
            value={editNote}
            onChange={(e) => setEditNote(e.target.value)}
            placeholder="ملاحظات على عملية السداد..."
            className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-6 text-amber-700">
          عند حفظ التعديلات سيتم تحديث رصيد الخدمة وإعادة حساب إجمالي المسدد والمتبقي وتوزيع المدفوعات على الأقساط.
        </div>

      </div>

      {/* Footer */}
      <div className="flex flex-col gap-3 border-t border-gray-200 bg-gray-50 p-5 sm:flex-row">

        <button
          type="submit"
          disabled={editSubmitting}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-3 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {editSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              جاري الحفظ...
            </>
          ) : (
            <>
              <Save size={18} />
              حفظ التعديلات
            </>
          )}
        </button>

        <button
          type="button"
          onClick={closeEditPayment}
          disabled={editSubmitting}
          className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-50"
        >
          إلغاء
        </button>

      </div>

    </form>

  </div>

)}



            {/* ========================= */}
            {/* Print Area (rendered outside the app layout) */}
            {/* ========================= */}
{printMode &&
  createPortal(
    <div
      id="print-root"
      dir="rtl"
      className={`print-${printPaper}`}
    >
      {printMode === "payment" && paymentResult && (
        <PaymentReceiptPrint d={printData} />
      )}

      {printMode === "loan" && (
        <LoanStatementPrint d={printData} />
      )}
    </div>,
    document.body
  )}

          </>
        )}
      </div>

      <style>
        {`
#print-root {
  display: none;
}


@page thermal {
  size: 80mm auto;
  margin: 3mm;
}

@media print {
  @page {
    size: A4;
    margin: 12mm;
  }

  html,
  body {
    margin: 0 !important;
    padding: 0 !important;
    height: auto !important;
    background: #fff !important;
  }

  /* Remove the whole app from the layout (not just hide it),
     so it cannot create extra blank pages */
  body > *:not(#print-root) {
    display: none !important;
  }

  #print-root {
    display: block !important;
    direction: rtl;
    color: #000;
    background: #fff;
    font-family: Arial, Tahoma, sans-serif;
    font-size: 12px;
    line-height: 1.5;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  #print-root * {
    box-sizing: border-box;
  }

  /* ---------- Header ---------- */

  .pr-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 8px;
  }
  /* =========================
   Thermal Receipt - 80mm
========================= */



#print-root.print-thermal {
  page: thermal !important;
  width: 74mm !important;
  max-width: 74mm !important;
  margin: 0 auto !important;
  font-size: 10px !important;
  line-height: 1.4 !important;
}

#print-root.print-thermal .pr-doc {
  width: 74mm !important;
  max-width: 74mm !important;
  margin: 0 auto !important;
  padding: 1mm !important;
}

#print-root.print-thermal .pr-top {
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
}

#print-root.print-thermal .pr-meta {
  width: 100%;
  text-align: right;
}

#print-root.print-thermal .pr-office {
  width: 100%;
  text-align: center;
}

#print-root.print-thermal .pr-office h1 {
  font-size: 17px;
}

#print-root.print-thermal .pr-office p {
  font-size: 10px;
}

#print-root.print-thermal .pr-title-wrap {
  margin: 8px 0;
}

#print-root.print-thermal .pr-title {
  min-width: 0;
  width: 100%;
  padding: 5px;
  font-size: 13px;
  box-shadow: none;
}

#print-root.print-thermal .pr-section {
  margin-top: 8px;
}

#print-root.print-thermal .pr-section + .pr-section {
  margin-top: 9px;
  padding-top: 7px;
}

#print-root.print-thermal .pr-section-title {
  font-size: 11px;
  margin-bottom: 6px;
}

#print-root.print-thermal .pr-cols {
  grid-template-columns: 1fr;
  gap: 6px;
}

#print-root.print-thermal .pr-field {
  gap: 5px;
  font-size: 10px;
}

#print-root.print-thermal .pr-field > span {
  flex-basis: 42%;
  font-size: 9px;
}

#print-root.print-thermal .pr-field > strong {
  font-size: 10px;
  overflow-wrap: anywhere;
}

#print-root.print-thermal .pr-col-title {
  font-size: 10px;
  margin-bottom: 4px;
}

#print-root.print-thermal .pr-stack {
  gap: 4px;
}

#print-root.print-thermal .pr-box {
  padding: 6px;
  margin-top: 7px;
}

#print-root.print-thermal .pr-box-row {
  padding: 4px 0;
  gap: 5px;
}

#print-root.print-thermal .pr-box-row span {
  font-size: 9px;
}

#print-root.print-thermal .pr-box-row strong {
  font-size: 11px;
}

#print-root.print-thermal .pr-box-big strong {
  font-size: 15px;
}

#print-root.print-thermal .pr-table {
  font-size: 8px;
  table-layout: auto;
}

#print-root.print-thermal .pr-table th,
#print-root.print-thermal .pr-table td {
  padding: 3px 1px;
  overflow-wrap: anywhere;
}

#print-root.print-thermal .pr-sign-row {
  gap: 5px;
  margin-top: 15px;
}

#print-root.print-thermal .pr-sign {
  width: 50%;
  margin-inline-end: 0;
}

#print-root.print-thermal .pr-sign p,
#print-root.print-thermal .pr-sign strong {
  font-size: 9px;
}

#print-root.print-thermal .pr-sign-line {
  width: 85px;
  margin-top: 18px;
}

#print-root.print-thermal .pr-stamp {
  width: 75px;
  height: 75px;
}

#print-root.print-thermal .pr-stamp-text {
  font-size: 8px;
}

#print-root.print-thermal .pr-footer {
  font-size: 8px;
  margin-top: 5px;
}

#print-root.print-thermal .pr-dash {
  margin: 6px 0;
}

#print-root.print-thermal .pr-section,
#print-root.print-thermal .pr-box,
#print-root.print-thermal .pr-sign-row,
#print-root.print-thermal .pr-table tr {
  break-inside: avoid;
  page-break-inside: avoid;
}

  .pr-meta p {
    margin: 0 0 6px;
    font-size: 11px;
    font-weight: bold;
  }

  .pr-office h1 {
    margin: 0 0 8px;
    font-size: 21px;
    font-weight: bold;
  }

  .pr-office p {
    margin: 0;
    font-size: 11px;
    font-weight: bold;
  }

  .pr-dash {
    border: 0;
    border-top: 1px dashed #444;
    margin: 8px 0;
  }

  .pr-title-wrap {
    text-align: center;
    margin: 12px 0 14px;
  }

  .pr-title {
    display: inline-block;
    min-width: 250px;
    padding: 7px 36px;
    border: 1px solid #555;
    border-radius: 4px;
    background: #eee;
    box-shadow: 1px 2px 0 rgba(0, 0, 0, 0.25);
    font-size: 17px;
    font-weight: bold;
  }

  /* ---------- Sections ---------- */

  .pr-section {
    margin-top: 6px;
  }

  .pr-section + .pr-section {
    border-top: 1px dashed #444;
    margin-top: 12px;
    padding-top: 10px;
  }

  .pr-section-title {
    margin: 0 0 10px;
    font-size: 13px;
    font-weight: bold;
  }

  .pr-col-title {
    margin: 0 0 8px;
    font-size: 12.5px;
    font-weight: bold;
  }

  .pr-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 30px;
    row-gap: 8px;
  }

  .pr-stack {
    display: grid;
    row-gap: 8px;
  }

  .pr-field {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-height: 16px;
  }

  .pr-field > span {
    flex: 0 0 44%;
    font-size: 11px;
    font-weight: bold;
  }

  .pr-field > strong {
    font-size: 12px;
    font-weight: bold;
  }

  .pr-money {
    display: inline-block;
    direction: ltr;
    unicode-bidi: isolate;
    white-space: nowrap;
  }

  .pr-muted,
  .pr-notes {
    margin: 0;
    font-size: 11px;
    font-weight: bold;
  }

  /* ---------- Boxes ---------- */

  .pr-box {
    margin-top: 12px;
    padding: 8px 16px;
    border: 1px solid #666;
    border-radius: 5px;
    page-break-inside: avoid;
  }

  .pr-box-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px 0;
  }

  .pr-box-row span {
    font-size: 11px;
    font-weight: bold;
  }

  .pr-box-row strong {
    font-size: 13px;
    font-weight: bold;
  }

  .pr-box-row-sep {
    margin-top: 4px;
    padding-top: 9px;
    border-top: 1px dashed #666;
  }

  .pr-box-big strong {
    font-size: 22px;
  }

  .pr-box-sep {
    border-top: 1px dashed #666;
    margin: 6px 0 10px;
  }

  /* ---------- Tables ---------- */

  .pr-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 10.5px;
  }

  .pr-table thead {
    display: table-header-group;
  }

  .pr-table th,
  .pr-table td {
    border: 1px solid #777;
    padding: 4px 4px;
    text-align: center;
  }

  .pr-table th {
    background: #eee;
    font-weight: bold;
  }

  .pr-table tr {
    page-break-inside: avoid;
  }

  /* ---------- Signature, stamp, footer ---------- */

  .pr-sign-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 22px;
    page-break-inside: avoid;
  }

  .pr-sign {
    width: 190px;
    margin-inline-end: 80px;
    text-align: center;
  }

  .pr-sign p {
    margin: 0;
    font-size: 11px;
    font-weight: bold;
  }

  .pr-sign strong {
    font-size: 11px;
  }

  .pr-sign-line {
    display: block;
    width: 180px;
    margin: 26px auto 6px;
    border-top: 1px solid #000;
    transform: rotate(-8deg);
  }

  .pr-stamp {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 112px;
    height: 112px;
    border: 3px solid #222;
    border-radius: 50%;
  }

  .pr-stamp::before {
    content: "";
    position: absolute;
    top: 5px;
    right: 5px;
    bottom: 5px;
    left: 5px;
    border: 1px solid #222;
    border-radius: 50%;
  }

  .pr-stamp-text {
    transform: rotate(-14deg);
    text-align: center;
    font-size: 10px;
    font-weight: bold;
    line-height: 1.9;
  }

  .pr-footer {
    margin: 0;
    text-align: center;
    font-size: 10px;
    font-weight: bold;
  }
}`}
      </style>
    </div>
  );
}