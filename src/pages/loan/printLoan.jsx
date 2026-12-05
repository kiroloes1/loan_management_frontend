
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Printer, Loader2 } from "lucide-react";
import api from "../../services/api";
import { useSystemSettings } from "../../context/shareInfo";

const money = (value) =>
  new Intl.NumberFormat("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0)) + " ج.م";

const date = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-EG", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
    : "—";

const dateTime = () =>
  new Date().toLocaleString("en-EG", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

const statusLabel = (status) => {
  const statuses = {
    active: "نشط",
    completed: "مكتمل",
    closed: "مغلق",
    overdue: "متأخر",
    unpaid: "غير مسدد",
    paid: "مسدد",
    partial: "مسدد جزئياً",
  };

  return statuses[status] || status || "—";
};

const Field = ({ label, value }) => (
  <div className="receipt-field">
    <span className="receipt-label">{label}</span>
    <strong>{value || "—"}</strong>
  </div>
);

const Separator = () => <div className="receipt-separator" />;

export default function LoanInvoice() {
  const { id } = useParams();
  const { settings } = useSystemSettings();

  const [loanData, setLoanData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [printMode, setPrintMode] = useState("a4");

const handlePrint = (mode) => {
  setPrintMode(mode);

  // Wait until the selected print style is rendered
  setTimeout(() => {
    window.print();
  }, 150);
};
  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/loan/${id}`);

        if (!response.data.success) {
          throw new Error(
            response.data.message || "فشل تحميل بيانات الإيصال"
          );
        }

        setLoanData(response.data.data);
      } catch (err) {
        console.error("Get loan invoice error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "حدث خطأ أثناء تحميل الإيصال"
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchInvoice();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin" size={35} />
        <p>جاري تحميل الإيصال...</p>
      </div>
    );
  }

  if (error || !loanData?.loan) {
    return (
      <div className="p-6 text-center text-red-500">
        {error || "بيانات القرض غير موجودة"}
      </div>
    );
  }

  const { loan, financialSummary = {} } = loanData;

  // =========================
  // Financial Calculations
  // =========================

  const amount = Number(financialSummary.amount ?? loan.amount ?? 0);

  const totalAmount = Number(
    financialSummary.totalAmount ?? loan.totalAmount ?? 0
  );

  const interestAmount = Math.max(totalAmount - amount, 0);

  const interestPercentage =
    amount > 0 ? (interestAmount / amount) * 100 : 0;

  const interestType =
    financialSummary.interestType ?? loan.interestType;

  const interestValue =
    financialSummary.interestValue ?? loan.interestValue ?? 0;

  const administrativeExpenses = Number(
    financialSummary.administrativeExpenses ??
      loan.administrativeExpenses ??
      0
  );

  const netAmount = Number(
    financialSummary.netAmount ?? loan.netAmount ?? 0
  );

  const duration = Number(
    financialSummary.duration ?? loan.duration ?? 0
  );

  const monthlyInstallment = Number(
    financialSummary.monthlyInstallment ??
      loan.monthlyInstallment ??
      0
  );

  const paidAmount = Number(
    financialSummary.paidAmount ?? loan.paidAmount ?? 0
  );

  const remainingAmount = Number(
    financialSummary.remainingAmount ?? loan.remainingAmount ?? 0
  );

  // =========================
  // Office Settings
  // =========================

  const officeName =
    settings?.invoiceFactoryName ||
    settings?.factoryName ||
    "اسم المكتب";

  const invoiceFont = settings?.invoiceFont || "Arial";

  const currentDate = dateTime();

  return (
    <div
  dir="rtl"
  className={`receipt-page print-${printMode}`}
>
      {/* Print Button */}
      {/* <div className="receipt-toolbar no-print">
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-2 px-5 py-3 rounded-lg bg-[color:var(--primary)] text-white font-bold"
        >
          <Printer size={18} />
          طباعة الإيصال
        </button>
      </div> */}
      <div className="receipt-toolbar no-print">
  <button
    type="button"
    onClick={() => handlePrint("a4")}
    className="flex items-center gap-2 px-5 py-3 rounded-lg bg-[color:var(--primary)] text-white font-bold"
  >
    <Printer size={18} />
    طباعة A4
  </button>

  <button
    type="button"
    onClick={() => handlePrint("thermal")}
    className="flex items-center gap-2 px-5 py-3 rounded-lg bg-gray-800 text-white font-bold"
  >
    <Printer size={18} />
    طباعة حرارية
  </button>
</div>

      <div
        className="loan-receipt"
        style={{
          fontFamily: `${invoiceFont}, Arial, sans-serif`,
        }}
      >
        {/* =========================
            1. Receipt Header
        ========================= */}

        <div className="receipt-header">
          <div className="receipt-system-info flex flex-col items-start gap-1 font-bold">
            <div>
              <strong>تاريخ الإصدار:</strong> {currentDate}
            </div>

            <div>
              <strong>المستخدم:</strong>{" "}
              {loan.createdBy?.username || "—"}
            </div>
          </div>

          <div className="receipt-office-info">
    {settings?.iconInvoices && (
            <img
                src={settings.iconInvoices?.url}
                alt="Logo"
                className="receipt-logo"
            />
        )}
    </div>

          <div className="receipt-office-info">
            <h1>{officeName}</h1>
            <p>إيصال رسمي بتفاصيل القرض</p>
          </div>

          
        </div>

        <Separator />

        {/* Receipt Number */}
        <div className="receipt-number">
          إيصال قرض رقم : {loan.loanNumber ?? "—"}
        </div>

        {/* =========================
            2. Loan Parties
        ========================= */}

        <div className="receipt-section">
          <h3 className="receipt-section-title">
            أولاً: أطراف القرض
          </h3>

          <div className="receipt-parties">
            {/* Customer */}
            <div className="receipt-party">
              <h3>بيانات العميل</h3>

              <Field
                label="الاسم"
                value={loan.customer?.Name}
              />

              <Field
                label="الرقم القومي"
                value={loan.customer?.NationalID}
              />

              <Field
                label="رقم الهاتف"
                value={loan.customer?.Phone}
              />
            </div>

            {/* Guarantor */}
            <div className="receipt-party">
              <h3>بيانات الضامن</h3>

              <Field
                label="الاسم"
                value={loan.guarantor?.Name}
              />

              <Field
                label="الرقم القومي"
                value={loan.guarantor?.NationalID}
              />

              <Field
                label="رقم الهاتف"
                value={loan.guarantor?.Phone}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* =========================
            3. Loan Financial Details
        ========================= */}

        <div className="receipt-section">
          <h3 className="receipt-section-title">
            ثانياً: تفاصيل التمويل
          </h3>

          <div className="receipt-loan-details">
            <Field
              label="الخدمة"
              value={loan.service?.name}
            />

            <Field
              label="أصل القرض"
              value={money(amount)}
            />

            <Field
              label="نوع الفائدة"
              value={
                interestType === "percentage"
                  ? "نسبة مئوية"
                  : interestType === "fixed"
                    ? "مبلغ ثابت"
                    : "—"
              }
            />

            <Field
              label="قيمة الفائدة المحددة"
              value={
                interestType === "percentage"
                  ? `${interestValue}%`
                  : money(interestValue)
              }
            />

            <Field
              label="إجمالي قيمة الفائدة"
              value={money(interestAmount)}
            />

            <Field
              label="المصاريف الإدارية"
              value={money(administrativeExpenses)}
            />

            <Field
              label="صافي المبلغ المستلم"
              value={money(netAmount)}
            />
          </div>

          {/* Financial Explanation */}
          <div className="receipt-financial-flow">
            <div className="receipt-financial-row">
              <span>أصل القرض</span>
              <strong>{money(amount)}</strong>
            </div>

            <div className="receipt-financial-row">
              <span>إجمالي الفائدة</span>
              <strong>{money(interestAmount)}</strong>
            </div>

            <div className="receipt-financial-row receipt-total-row">
              <span>إجمالي المبلغ المستحق</span>
              <strong>{money(totalAmount)}</strong>
            </div>
          </div>
        </div>

        <Separator />

        {/* =========================
            4. Repayment Commitment
        ========================= */}

        <div className="receipt-section">
          <h3 className="receipt-section-title">
            ثالثاً: الالتزام المالي والسداد
          </h3>

          <div className="receipt-repayment-summary">
            <div className="receipt-repayment-main">
              <span>إجمالي المبلغ المطلوب سداده</span>
              <strong>{money(totalAmount)}</strong>
            </div>

            <div className="receipt-repayment-grid">
              <Field
                label="مدة القرض"
                value={`${duration} شهر`}
              />

              <Field
                label="القسط الشهري"
                value={money(monthlyInstallment)}
              />

              <Field
                label="إجمالي المسدد"
                value={money(paidAmount)}
              />

              <Field
                label="المبلغ المتبقي"
                value={money(remainingAmount)}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* =========================
            5. Repayment Schedule
        ========================= */}
{/* 
        <div className="receipt-section">
          <h3 className="receipt-section-title">
            رابعاً: جدول ومدة السداد
          </h3>

          <div className="receipt-loan-details">
            <Field
              label="تاريخ بداية القرض"
              value={date(loan.startDate)}
            />

            <Field
              label="تاريخ نهاية القرض"
              value={date(loan.endDate)}
            />

            <Field
              label="عدد الأقساط"
              value={`${duration} قسط`}
            />

            <Field
              label="قيمة القسط"
              value={money(monthlyInstallment)}
            />
          </div>

          <table className="receipt-payment-table">
            <thead>
              <tr>
                <th>إجمالي المطلوب سداده</th>
                <th>إجمالي الفائدة</th>
                <th>القسط الشهري</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>{money(totalAmount)}</td>
                <td>{money(interestAmount)}</td>
                <td>{money(monthlyInstallment)}</td>
              </tr>
            </tbody>
          </table>
        </div> */}

        {/* <Separator /> */}

        {/* =========================
            6. Loan Notes
        ========================= */}

        <div className="receipt-section receipt-notes">
          <div>
            <h3 className="receipt-section-title">
              خامساً: ملاحظات وتوضيحات
            </h3>

            <p>{loan.notes || "لا توجد ملاحظات"}</p>
          </div>
        </div>

        {/* =========================
            7. Signatures & Stamp
        ========================= */}

        <div className="receipt-signatures">
          {/* Office Stamp */}
          <div className="receipt-stamp">
            <div className="stamp-circle">
              <span>ختم المكتب</span>
              <strong>{officeName}</strong>
              <span>................</span>
            </div>
          </div>

          {/* Manager Signature */}
          <div className="receipt-manager">
            <strong>المسؤول عن إصدار القرض</strong>

            <div className="signature-line" />

            <strong>
              {loan.createdBy?.username || "........................"}
            </strong>
          </div>
        </div>

        <Separator />

        {/* Footer */}
        <div className="receipt-footer">
            تم إنشاء هذا الإيصال إلكترونياً 
        </div>
      </div>

      {/* =========================
          Receipt Styles
      ========================= */}

      <style>{`
      .receipt-logo {
    width: 150px;
    height: 75px;
    object-fit: contain;
    display: block;
}

/* =========================
   Print Toolbar
========================= */

.receipt-toolbar {
  gap: 12px;
  flex-wrap: wrap;
}

/* =========================
   Thermal Receipt
========================= */

@page thermal {
  size: 80mm auto;
  margin: 3mm;
}

.print-thermal .loan-receipt {
  page: thermal;

  width: 74mm;
  min-height: auto;
  max-width: 74mm;

  padding: 2mm;
  margin: 0 auto;

  border: none;
  box-shadow: none;

  font-size: 10px;
  line-height: 1.5;

  color: #000;
  background: #fff;
}

.print-thermal .receipt-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 5px;
  min-height: auto;
}

.print-thermal .receipt-system-info {
  width: 100%;
  text-align: right;
  font-size: 9px;
}

.print-thermal .receipt-office-info {
  width: 100%;
  text-align: center;
}

.print-thermal .receipt-office-info h1 {
  font-size: 17px;
}

.print-thermal .receipt-office-info p {
  font-size: 10px;
}

.print-thermal .receipt-logo {
  width: 100px;
  height: 55px;
  margin: 0 auto;
}

.print-thermal .receipt-number {
  width: 100%;
  min-width: 0;
  margin: 8px auto;
  padding: 5px;
  font-size: 13px;
}

.print-thermal .receipt-section {
  margin: 8px 0;
}

.print-thermal .receipt-section-title {
  font-size: 12px;
  border-bottom: 1px dashed #555;
  padding-bottom: 4px;
}

.print-thermal .receipt-parties {
  grid-template-columns: 1fr;
  gap: 10px;
}

.print-thermal .receipt-party h3 {
  font-size: 11px;
  margin-bottom: 3px;
}

.print-thermal .receipt-loan-details {
  grid-template-columns: 1fr;
  gap: 2px;
}

.print-thermal .receipt-field {
  padding: 3px 0;
  gap: 5px;
  font-size: 10px;
}

.print-thermal .receipt-field strong {
  max-width: 60%;
}

.print-thermal .receipt-financial-flow {
  padding: 6px;
  margin-top: 8px;
  border: 1px dashed #555;
}

.print-thermal .receipt-financial-row {
  padding: 4px 0;
  font-size: 10px;
}

.print-thermal .receipt-total-row {
  font-size: 11px;
}

.print-thermal .receipt-repayment-summary {
  padding: 6px;
}

.print-thermal .receipt-repayment-main {
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding-bottom: 6px;
}

.print-thermal .receipt-repayment-main strong {
  font-size: 14px;
}

.print-thermal .receipt-repayment-grid {
  grid-template-columns: 1fr;
  gap: 2px;
}

.print-thermal .receipt-notes {
  min-height: auto;
}

.print-thermal .receipt-signatures {
  grid-template-columns: 1fr 1fr;
  min-height: 90px;
  gap: 5px;
}

.print-thermal .receipt-stamp {
  justify-content: center;
  padding: 0;
}

.print-thermal .stamp-circle {
  width: 65px;
  height: 65px;
  font-size: 8px;
}

.print-thermal .stamp-circle strong {
  font-size: 8px;
}

.print-thermal .receipt-manager {
  font-size: 9px;
  text-align: center;
}

.print-thermal .signature-line {
  width: 85px;
}

.print-thermal .receipt-footer {
  font-size: 9px;
  margin-top: 8px;
}

.print-thermal .receipt-separator {
  margin: 7px 0;
  border-top: 1px dashed #555;
}

/* =========================
   Print Settings
========================= */

@media print {
  .receipt-page {
    min-height: auto;
    padding: 0;
    background: #fff !important;
  }

  .no-print {
    display: none !important;
  }

  /* A4 Mode */
  .print-a4 .loan-receipt {
    page: auto;
    width: 100%;
    max-width: none;
    margin: 0;
  }

  /* Thermal Mode */
  .print-thermal .loan-receipt {
    width: 74mm !important;
    max-width: 74mm !important;
    min-height: auto !important;
    margin: 0 auto !important;
    padding: 2mm !important;
    box-shadow: none !important;
    border: none !important;
  }

  .print-thermal .receipt-section,
  .print-thermal .receipt-parties,
  .print-thermal .receipt-signatures,
  .print-thermal .receipt-financial-flow,
  .print-thermal .receipt-repayment-summary {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .print-thermal * {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
}

        .receipt-page {
          min-height: 100vh;
          padding: 24px 12px;
          color: #111;
        }

        .receipt-toolbar {
          width: 210mm;
          max-width: 100%;
          margin: 0 auto 16px;
          display: flex;
          justify-content: flex-start;
        }

        .loan-receipt {
          width: 210mm;
          min-height: 145mm;
          max-width: 100%;
          margin: 0 auto;
          padding: 9mm 10mm;
          box-sizing: border-box;
          background: #fff;
          color: #111;
          font-size: 12px;
          line-height: 1.6;
          box-shadow: 0 2px 18px rgba(0,0,0,.12);
          border: 1px solid #ddd;
        }

        /* Header */

        .receipt-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          min-height: 42px;
        }

        .receipt-office-info {
          text-align: right;
        }

        .receipt-office-info h1 {
          font-size: 22px;
          font-weight: 900;
          line-height: 1.4;
        }

        .receipt-office-info p {
          font-size: 11px;
        }

        .receipt-system-info {
          text-align: left;
          direction: rtl;
          font-size: 10px;
          line-height: 1.7;
        }

        /* Separator */

        .receipt-separator {
          border-top: 1px dashed #555;
          margin: 10px 0;
        }

        /* Receipt Number */

        .receipt-number {
          width: fit-content;
          min-width: 190px;
          margin: 5px auto 12px;
          padding: 3px 25px;
          text-align: center;
          background: #e9e9e9;
          border: 1px solid #555;
          border-radius: 3px;
          font-size: 16px;
          font-weight: 900;
        }

        /* Sections */

        .receipt-section {
          margin: 10px 0;
        }

        .receipt-section-title {
          font-size: 13px;
          font-weight: 900;
          margin-bottom: 8px;
        }

        /* Parties */

        .receipt-parties {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 25px;
        }

        .receipt-party {
          min-width: 0;
        }

        .receipt-party h3 {
          font-size: 12px;
          font-weight: 900;
          margin-bottom: 5px;
        }

        /* Fields */

        .receipt-field {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 8px;
          min-width: 0;
          padding: 3px 0;
        }

        .receipt-field strong {
          text-align: left;
          overflow-wrap: anywhere;
          font-weight: 700;
        }

        .receipt-label {
          white-space: nowrap;
        }

        /* Financial Details */

        .receipt-loan-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          column-gap: 30px;
        }

        .receipt-financial-flow {
          margin-top: 12px;
          padding: 8px 12px;
          border: 1px solid #777;
          border-radius: 4px;
        }

        .receipt-financial-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 5px 0;
        }

        .receipt-total-row {
          border-top: 1px dashed #555;
          margin-top: 5px;
          padding-top: 8px;
          font-weight: 900;
        }

        /* Repayment Summary */

        .receipt-repayment-summary {
          border: 1px solid #555;
          border-radius: 4px;
          padding: 10px;
        }

        .receipt-repayment-main {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding-bottom: 10px;
          border-bottom: 1px dashed #555;
        }

        .receipt-repayment-main strong {
          font-size: 17px;
          font-weight: 900;
        }

        .receipt-repayment-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px 25px;
          margin-top: 8px;
        }

        /* Payment Table */

        .receipt-payment-table {
          width: 100%;
          border-collapse: collapse;
          margin: 10px 0 0;
          text-align: center;
        }

        .receipt-payment-table th,
        .receipt-payment-table td {
          border: 1px solid #444;
          padding: 6px;
        }

        .receipt-payment-table th {
          font-weight: 900;
          background: #eee;
        }

        /* Notes */

        .receipt-notes {
          min-height: 35px;
          display: flex;
          justify-content: space-between;
        }

        .receipt-notes p {
          margin-top: 5px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        /* Signatures */

        .receipt-signatures {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          min-height: 105px;
          margin-top: 8px;
        }

        .receipt-stamp {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          padding-right: 12px;
        }

        .stamp-circle {
          width: 85px;
          height: 85px;
          border: 2px solid #222;
          border-radius: 50%;
          outline: 1px solid #222;
          outline-offset: 3px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          font-size: 9px;
          transform: rotate(-10deg);
          padding: 8px;
        }

        .stamp-circle strong {
          font-size: 10px;
          margin: 4px 0;
        }

        .receipt-manager {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
        }

        .signature-line {
          width: 115px;
          height: 25px;
          border-bottom: 1px solid #222;
          transform: skewY(-12deg);
        }

        /* Footer */

        .receipt-footer {
          text-align: center;
          font-size: 9px;
          margin-top: 5px;
        }

        /* Print */

        @page {
          size: A4;
          margin: 8mm;
        }

        @media print {
          html,
          body {
            background: #fff !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .receipt-page {
            min-height: auto;
            padding: 0;
          }

          .no-print {
            display: none !important;
          }

          .loan-receipt {
            width: 100%;
            max-width: none;
            min-height: 0;
            margin: 0;
            padding: 0;
            border: none;
            box-shadow: none;
            font-size: 11px;
          }

          .receipt-number,
          .receipt-payment-table th {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .receipt-parties,
          .receipt-section,
          .receipt-signatures,
          .receipt-payment-table,
          .receipt-financial-flow,
          .receipt-repayment-summary {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }

        /* Responsive */

        @media screen and (max-width: 700px) {
          .loan-receipt {
            width: 100%;
            padding: 16px;
            font-size: 11px;
          }

          .receipt-parties {
            gap: 12px;
          }

          .receipt-loan-details {
            column-gap: 12px;
          }

          .receipt-field {
            gap: 4px;
          }

          .receipt-repayment-main {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}
