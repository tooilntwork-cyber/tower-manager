import { useMemo, useState } from "react";

const readArray = (key) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const formatNumber = (value, digits = 2) => {
  return Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: digits,
  });
};

const formatDate = (value) => {
  if (!value) return "غير محدد";

  try {
    const cleanDate = String(value).slice(0, 10);

    return new Date(
      `${cleanDate}T00:00:00`
    ).toLocaleDateString("ar-SY");
  } catch {
    return value;
  }
};

const getCurrentMonth = () => {
  const now = new Date();

  const year = now.getFullYear();

  const month = String(
    now.getMonth() + 1
  ).padStart(2, "0");

  return `${year}-${month}`;
};

const getRecordDate = (record) => {
  return String(
    record.date ||
      record.createdAt ||
      ""
  ).slice(0, 10);
};

const transactionTypes = {
  fundDeposit: {
    name: "إيداع مباشر في الصندوق",
    direction: "in",
  },

  partnerDeposit: {
    name: "إيداع شريك في الصندوق",
    direction: "in",
  },

  incomeRemittance: {
    name: "تسليم إيرادات من شريك",
    direction: "in",
  },

  contribution: {
    name: "مساهمة إضافية من شريك",
    direction: "in",
  },

  repayAdvance: {
    name: "تسديد سلفة من شريك",
    direction: "in",
  },

  reimbursement: {
    name: "إرجاع مصروف إلى شريك",
    direction: "out",
  },

  advance: {
    name: "سلفة لشريك",
    direction: "out",
  },

  profitAdvance: {
    name: "دفعة أرباح مقدمًا",
    direction: "out",
  },

  fundWithdrawal: {
    name: "سحب أو تسوية من الصندوق",
    direction: "out",
  },
};

function Receipts() {
  const towers = readArray("towers");
  const partners = readArray("partners");
  const incomes = readArray("incomes");
  const expenses = readArray("expenses");

  const fundTransactions = readArray(
    "fundTransactions"
  );

  const [towerFilter, setTowerFilter] =
    useState("all");

  const [receiptTypeFilter, setReceiptTypeFilter] =
    useState("all");

  const [sourceFilter, setSourceFilter] =
    useState("all");

  const [monthFilter, setMonthFilter] =
    useState(getCurrentMonth());

  const [searchTerm, setSearchTerm] =
    useState("");

  const [selectedReceipt, setSelectedReceipt] =
    useState(null);

  const getTowerName = (towerId) => {
    return (
      towers.find(
        (tower) =>
          String(tower.id) === String(towerId)
      )?.name || "برج غير معروف"
    );
  };

  const getPartnerName = (partnerId) => {
    return (
      partners.find(
        (partner) =>
          String(partner.id) === String(partnerId)
      )?.name || ""
    );
  };

  const receipts = useMemo(() => {
    const incomeReceipts = incomes.map(
      (income) => {
        const receiverName =
          income.receiverPartnerName ||
          getPartnerName(
            income.receiverPartnerId
          );

        return {
          id: `income-${income.id}`,

          originalId: income.id,

          receiptNumber:
            income.receiptNumber ||
            income.referenceNumber ||
            `INC-${income.id}`,

          source: "income",
          sourceName: "إيراد",

          receiptType: "receipt",
          receiptTypeName: "سند قبض",

          icon: "📥",

          towerId: income.towerId,

          towerName:
            income.towerName ||
            getTowerName(income.towerId),

          date: getRecordDate(income),

          title:
            income.sourceName ||
            income.incomeType ||
            income.category ||
            "إيراد",

          description:
            income.description ||
            income.notes ||
            "",

          amount: Number(
            income.amount || 0
          ),

          currency:
            income.currency || "USD",

          personName:
            income.customerName ||
            income.payerName ||
            receiverName ||
            "غير محدد",

          personRole:
            income.receiverType === "partner"
              ? "الشريك المستلم"
              : "الدافع أو مصدر الإيراد",

          paymentMethod:
            income.paymentMethod ||
            "غير محددة",

          referenceNumber:
            income.referenceNumber ||
            income.receiptNumber ||
            "",

          notes: income.notes || "",
        };
      }
    );

    const expenseReceipts = expenses.map(
      (expense) => {
        const payerPartnerName =
          expense.payerPartnerName ||
          getPartnerName(
            expense.payerPartnerId
          );

        return {
          id: `expense-${expense.id}`,

          originalId: expense.id,

          receiptNumber:
            expense.receiptNumber ||
            expense.invoiceNumber ||
            expense.referenceNumber ||
            `EXP-${expense.id}`,

          source: "expense",
          sourceName: "مصروف",

          receiptType: "payment",
          receiptTypeName: "سند صرف",

          icon: "📤",

          towerId: expense.towerId,

          towerName:
            expense.towerName ||
            getTowerName(expense.towerId),

          date: getRecordDate(expense),

          title:
            expense.itemName ||
            expense.mainCategory ||
            expense.category ||
            "مصروف",

          description:
            expense.description ||
            expense.notes ||
            "",

          amount: Number(
            expense.amount || 0
          ),

          currency:
            expense.currency || "USD",

          personName:
            expense.supplierName ||
            payerPartnerName ||
            "غير محدد",

          personRole:
            expense.payerType === "partner"
              ? "الشريك الدافع"
              : "المستفيد أو المورد",

          paymentMethod:
            expense.paymentMethod ||
            "غير محددة",

          referenceNumber:
            expense.invoiceNumber ||
            expense.referenceNumber ||
            "",

          notes: expense.notes || "",
        };
      }
    );

    const fundReceipts =
      fundTransactions.map(
        (transaction) => {
          const typeDetails =
            transactionTypes[
              transaction.type
            ];

          const direction =
            transaction.direction ||
            typeDetails?.direction ||
            "in";

          const isIncoming =
            direction !== "out";

          return {
            id: `fund-${transaction.id}`,

            originalId:
              transaction.id,

            receiptNumber:
              transaction.receiptNumber ||
              transaction.referenceNumber ||
              `FUND-${transaction.id}`,

            source: "fund",
            sourceName:
              "حركة صندوق",

            receiptType: isIncoming
              ? "receipt"
              : "payment",

            receiptTypeName: isIncoming
              ? "سند قبض"
              : "سند صرف",

            icon: isIncoming
              ? "📥"
              : "📤",

            towerId:
              transaction.towerId,

            towerName:
              transaction.towerName ||
              getTowerName(
                transaction.towerId
              ),

            date:
              getRecordDate(
                transaction
              ),

            title:
              transaction.typeName ||
              typeDetails?.name ||
              "حركة صندوق",

            description:
              transaction.notes ||
              "",

            amount: Number(
              transaction.amount || 0
            ),

            currency:
              transaction.currency ||
              "USD",

            personName:
              transaction.partnerName ||
              getPartnerName(
                transaction.partnerId
              ) ||
              "غير محدد",

            personRole: isIncoming
              ? "تم الاستلام من"
              : "تم الدفع إلى",

            paymentMethod:
              transaction.paymentMethod ||
              "غير محددة",

            referenceNumber:
              transaction.referenceNumber ||
              "",

            notes:
              transaction.notes || "",
          };
        }
      );

    return [
      ...incomeReceipts,
      ...expenseReceipts,
      ...fundReceipts,
    ].sort((a, b) => {
      if (a.date === b.date) {
        return String(b.id).localeCompare(
          String(a.id)
        );
      }

      return String(
        b.date || ""
      ).localeCompare(
        String(a.date || "")
      );
    });
  }, [
    incomes,
    expenses,
    fundTransactions,
    towers,
    partners,
  ]);

  const filteredReceipts = useMemo(() => {
    const search =
      searchTerm.trim().toLowerCase();

    return receipts.filter((receipt) => {
      const matchesTower =
        towerFilter === "all" ||
        String(receipt.towerId) ===
          String(towerFilter);

      const matchesReceiptType =
        receiptTypeFilter === "all" ||
        receipt.receiptType ===
          receiptTypeFilter;

      const matchesSource =
        sourceFilter === "all" ||
        receipt.source === sourceFilter;

      const matchesMonth =
        !monthFilter ||
        String(receipt.date || "").startsWith(
          monthFilter
        );

      const searchableText = [
        receipt.receiptNumber,
        receipt.receiptTypeName,
        receipt.sourceName,
        receipt.towerName,
        receipt.title,
        receipt.description,
        receipt.personName,
        receipt.paymentMethod,
        receipt.referenceNumber,
        receipt.amount,
        receipt.currency,
        receipt.date,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !search ||
        searchableText.includes(search);

      return (
        matchesTower &&
        matchesReceiptType &&
        matchesSource &&
        matchesMonth &&
        matchesSearch
      );
    });
  }, [
    receipts,
    towerFilter,
    receiptTypeFilter,
    sourceFilter,
    monthFilter,
    searchTerm,
  ]);

  const receiptCount =
    filteredReceipts.filter(
      (receipt) =>
        receipt.receiptType ===
        "receipt"
    ).length;

  const paymentCount =
    filteredReceipts.filter(
      (receipt) =>
        receipt.receiptType ===
        "payment"
    ).length;

  const totalReceiptUSD =
    filteredReceipts
      .filter(
        (receipt) =>
          receipt.receiptType ===
            "receipt" &&
          receipt.currency === "USD"
      )
      .reduce(
        (total, receipt) =>
          total +
          Number(receipt.amount || 0),
        0
      );

  const totalPaymentUSD =
    filteredReceipts
      .filter(
        (receipt) =>
          receipt.receiptType ===
            "payment" &&
          receipt.currency === "USD"
      )
      .reduce(
        (total, receipt) =>
          total +
          Number(receipt.amount || 0),
        0
      );

  const totalReceiptSYP =
    filteredReceipts
      .filter(
        (receipt) =>
          receipt.receiptType ===
            "receipt" &&
          receipt.currency === "SYP"
      )
      .reduce(
        (total, receipt) =>
          total +
          Number(receipt.amount || 0),
        0
      );

  const totalPaymentSYP =
    filteredReceipts
      .filter(
        (receipt) =>
          receipt.receiptType ===
            "payment" &&
          receipt.currency === "SYP"
      )
      .reduce(
        (total, receipt) =>
          total +
          Number(receipt.amount || 0),
        0
      );

  const openReceipt = (receipt) => {
    setSelectedReceipt(receipt);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const printReceipt = (receipt) => {
    setSelectedReceipt(receipt);

    setTimeout(() => {
      window.print();
    }, 150);
  };

  return (
    <div
      className="receipts-page"
      dir="rtl"
    >
      <style>{`
        .receipts-page {
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
        }

        .receipts-header,
        .receipts-section,
        .receipt-preview-section {
          border: 1px solid var(--border-main);
          border-radius: var(--radius-large);
          background: var(--bg-card);
          box-shadow: var(--shadow-card);
        }

        .receipts-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          flex-wrap: wrap;
          padding: 24px;
          border-color: rgba(14, 165, 233, 0.25);
          background: linear-gradient(
            135deg,
            rgba(17, 67, 95, 0.97),
            rgba(10, 28, 49, 0.98)
          );
        }

        .receipts-header h1 {
          margin: 0;
          font-size: 29px;
        }

        .receipts-header p {
          margin: 8px 0 0;
          color: var(--text-secondary);
        }

        .receipt-close-button,
        .receipt-print-button,
        .receipt-view-button,
        .receipt-small-print-button,
        .receipt-filter-button {
          min-height: 41px;
          padding: 9px 14px;
          border-radius: 10px;
          color: white;
          font-weight: 800;
          cursor: pointer;
        }

        .receipt-print-button,
        .receipt-small-print-button {
          border: 1px solid rgba(74, 222, 128, 0.35);
          background: linear-gradient(
            135deg,
            #15803d,
            #22c55e
          );
        }

        .receipt-view-button {
          border: 1px solid rgba(96, 165, 250, 0.35);
          background: rgba(59, 130, 246, 0.13);
          color: #bfdbfe;
        }

        .receipt-close-button,
        .receipt-filter-button {
          border: 1px solid var(--border-main);
          background: rgba(148, 163, 184, 0.09);
        }

        .receipts-stats {
          display: grid;
          grid-template-columns: repeat(
            6,
            minmax(145px, 1fr)
          );
          gap: 13px;
          margin-top: 18px;
        }

        .receipt-stat {
          padding: 17px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: var(--bg-card);
        }

        .receipt-stat span {
          color: var(--text-secondary);
          font-size: 12px;
        }

        .receipt-stat strong {
          display: block;
          margin-top: 11px;
          font-size: 20px;
        }

        .receipt-green {
          color: #4ade80;
        }

        .receipt-red {
          color: #f87171;
        }

        .receipt-blue {
          color: #60a5fa;
        }

        .receipt-yellow {
          color: #facc15;
        }

        .receipts-section,
        .receipt-preview-section {
          margin-top: 18px;
          padding: 20px;
        }

        .receipt-section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }

        .receipt-section-header h2 {
          margin: 0;
          font-size: 21px;
        }

        .receipt-section-header p {
          margin: 5px 0 0;
          color: var(--text-muted);
          font-size: 12px;
        }

        .receipt-filters {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
        }

        .receipt-filter-input {
          min-height: 42px;
          padding: 9px 12px;
          border: 1px solid var(--border-strong);
          border-radius: 10px;
          background: rgba(9, 23, 41, 0.92);
          color: white;
          font-size: 14px;
        }

        .receipt-search {
          min-width: 220px;
        }

        .receipts-grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(310px, 1fr)
          );
          gap: 13px;
        }

        .receipt-card {
          padding: 17px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: linear-gradient(
            135deg,
            rgba(18, 42, 68, 0.93),
            rgba(9, 24, 42, 0.96)
          );
        }

        .receipt-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 11px;
        }

        .receipt-card-title {
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }

        .receipt-card-icon {
          width: 43px;
          height: 43px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 12px;
          font-size: 20px;
        }

        .receipt-icon-in {
          background: rgba(34, 197, 94, 0.13);
        }

        .receipt-icon-out {
          background: rgba(239, 68, 68, 0.13);
        }

        .receipt-card h3 {
          margin: 0;
          font-size: 16px;
        }

        .receipt-card p {
          margin: 5px 0 0;
          color: var(--text-muted);
          font-size: 11px;
        }

        .receipt-type-badge {
          flex-shrink: 0;
          padding: 6px 9px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 800;
        }

        .receipt-badge-in {
          background: rgba(34, 197, 94, 0.12);
          color: #86efac;
        }

        .receipt-badge-out {
          background: rgba(239, 68, 68, 0.12);
          color: #fca5a5;
        }

        .receipt-card-information {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(120px, 1fr)
          );
          gap: 8px;
          margin-top: 14px;
        }

        .receipt-info-item {
          padding: 10px;
          border: 1px solid var(--border-main);
          border-radius: 10px;
          background: rgba(8, 20, 36, 0.48);
        }

        .receipt-info-item span {
          display: block;
          color: var(--text-muted);
          font-size: 10px;
        }

        .receipt-info-item strong {
          display: block;
          margin-top: 5px;
          font-size: 12px;
          line-height: 1.5;
        }

        .receipt-card-amount {
          margin-top: 14px;
          padding: 13px;
          border: 1px solid var(--border-main);
          border-radius: 10px;
          text-align: center;
          font-size: 21px;
          font-weight: 800;
        }

        .receipt-card-actions {
          display: flex;
          gap: 8px;
          margin-top: 14px;
        }

        .receipt-card-actions button {
          flex: 1;
        }

        .receipts-empty {
          padding: 34px;
          border: 1px dashed var(--border-strong);
          border-radius: var(--radius-medium);
          text-align: center;
          color: var(--text-muted);
        }

        .receipt-preview-section {
          border-color: rgba(14, 165, 233, 0.25);
          background: linear-gradient(
            135deg,
            rgba(17, 48, 76, 0.97),
            rgba(10, 26, 46, 0.98)
          );
        }

        .receipt-preview-actions {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
        }

        .receipt-paper {
          width: 100%;
          max-width: 850px;
          margin: 0 auto;
          padding: 35px;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          background: white;
          color: #0f172a;
          font-family:
            Arial,
            Tahoma,
            sans-serif;
        }

        .receipt-paper-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          padding-bottom: 20px;
          border-bottom: 2px solid #0f172a;
        }

        .receipt-company h2 {
          margin: 0;
          color: #0f172a;
          font-size: 25px;
        }

        .receipt-company p {
          margin: 6px 0 0;
          color: #475569;
          font-size: 13px;
        }

        .receipt-paper-type {
          padding: 10px 17px;
          border: 2px solid #0f172a;
          border-radius: 8px;
          font-size: 21px;
          font-weight: 800;
        }

        .receipt-paper-meta {
          display: grid;
          grid-template-columns: repeat(
            3,
            minmax(150px, 1fr)
          );
          gap: 12px;
          margin-top: 22px;
        }

        .receipt-paper-meta div {
          padding: 11px;
          border: 1px solid #cbd5e1;
          border-radius: 7px;
        }

        .receipt-paper-meta span {
          display: block;
          color: #64748b;
          font-size: 11px;
        }

        .receipt-paper-meta strong {
          display: block;
          margin-top: 5px;
          font-size: 14px;
        }

        .receipt-paper-body {
          margin-top: 23px;
        }

        .receipt-paper-row {
          display: grid;
          grid-template-columns:
            180px
            1fr;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid #e2e8f0;
        }

        .receipt-paper-row span {
          color: #475569;
          font-weight: 700;
        }

        .receipt-paper-amount {
          margin-top: 23px;
          padding: 20px;
          border: 2px solid #0f172a;
          border-radius: 8px;
          text-align: center;
        }

        .receipt-paper-amount span {
          display: block;
          color: #475569;
          font-size: 13px;
        }

        .receipt-paper-amount strong {
          display: block;
          margin-top: 8px;
          font-size: 29px;
        }

        .receipt-signatures {
          display: grid;
          grid-template-columns: repeat(
            3,
            minmax(150px, 1fr)
          );
          gap: 30px;
          margin-top: 55px;
          text-align: center;
        }

        .receipt-signature {
          padding-top: 10px;
          border-top: 1px solid #0f172a;
          font-size: 13px;
        }

        @media (max-width: 1200px) {
          .receipts-stats {
            grid-template-columns: repeat(
              3,
              minmax(145px, 1fr)
            );
          }
        }

        @media (max-width: 720px) {
          .receipts-header {
            padding: 18px;
          }

          .receipts-header h1 {
            font-size: 24px;
          }

          .receipts-stats {
            grid-template-columns: repeat(
              2,
              minmax(135px, 1fr)
            );
          }

          .receipts-section,
          .receipt-preview-section {
            padding: 15px;
          }

          .receipt-filters,
          .receipt-filter-input {
            width: 100%;
          }

          .receipt-search {
            min-width: 0;
          }

          .receipt-card-information {
            grid-template-columns: 1fr;
          }

          .receipt-paper {
            padding: 20px;
          }

          .receipt-paper-header {
            flex-direction: column;
          }

          .receipt-paper-meta,
          .receipt-signatures {
            grid-template-columns: 1fr;
          }

          .receipt-paper-row {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 420px) {
          .receipts-stats {
            grid-template-columns: 1fr;
          }
        }

        @media print {
          body * {
            visibility: hidden !important;
          }

          .receipt-print-area,
          .receipt-print-area * {
            visibility: visible !important;
          }

          .receipt-print-area {
            position: absolute !important;
            top: 0 !important;
            right: 0 !important;
            left: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .receipt-preview-section {
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
            background: white !important;
          }

          .receipt-section-header {
            display: none !important;
          }

          .receipt-paper {
            max-width: none !important;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }

          @page {
            size: A4;
            margin: 12mm;
          }
        }
      `}</style>

      <section className="receipts-header">
        <div>
          <h1>🧾 الإيصالات والسندات</h1>

          <p>
            عرض وطباعة سندات القبض والصرف الناتجة عن الحركات المالية
          </p>
        </div>
      </section>

      <section className="receipts-stats">
        <div className="receipt-stat">
          <span>سندات القبض</span>

          <strong className="receipt-green">
            {receiptCount}
          </strong>
        </div>

        <div className="receipt-stat">
          <span>سندات الصرف</span>

          <strong className="receipt-red">
            {paymentCount}
          </strong>
        </div>

        <div className="receipt-stat">
          <span>مقبوضات USD</span>

          <strong className="receipt-green">
            {formatNumber(totalReceiptUSD)} USD
          </strong>
        </div>

        <div className="receipt-stat">
          <span>مدفوعات USD</span>

          <strong className="receipt-red">
            {formatNumber(totalPaymentUSD)} USD
          </strong>
        </div>

        <div className="receipt-stat">
          <span>مقبوضات SYP</span>

          <strong className="receipt-blue">
            {formatNumber(totalReceiptSYP)} SYP
          </strong>
        </div>

        <div className="receipt-stat">
          <span>مدفوعات SYP</span>

          <strong className="receipt-yellow">
            {formatNumber(totalPaymentSYP)} SYP
          </strong>
        </div>
      </section>

      {selectedReceipt && (
        <section className="receipt-preview-section receipt-print-area">
          <div className="receipt-section-header">
            <div>
              <h2>🖨️ معاينة السند</h2>

              <p>
                راجع المعلومات ثم اضغط طباعة
              </p>
            </div>

            <div className="receipt-preview-actions">
              <button
                type="button"
                className="receipt-print-button"
                onClick={() =>
                  window.print()
                }
              >
                🖨️ طباعة السند
              </button>

              <button
                type="button"
                className="receipt-close-button"
                onClick={() =>
                  setSelectedReceipt(null)
                }
              >
                ✕ إغلاق المعاينة
              </button>
            </div>
          </div>

          <div className="receipt-paper">
            <div className="receipt-paper-header">
              <div className="receipt-company">
                <h2>TowerManager</h2>

                <p>
                  إدارة الأبراج والحسابات المالية
                </p>

                <p>
                  البرج: {selectedReceipt.towerName}
                </p>
              </div>

              <div className="receipt-paper-type">
                {selectedReceipt.receiptTypeName}
              </div>
            </div>

            <div className="receipt-paper-meta">
              <div>
                <span>رقم السند</span>

                <strong>
                  {selectedReceipt.receiptNumber}
                </strong>
              </div>

              <div>
                <span>تاريخ السند</span>

                <strong>
                  {formatDate(
                    selectedReceipt.date
                  )}
                </strong>
              </div>

              <div>
                <span>نوع الحركة</span>

                <strong>
                  {selectedReceipt.sourceName}
                </strong>
              </div>
            </div>

            <div className="receipt-paper-body">
              <div className="receipt-paper-row">
                <span>
                  {selectedReceipt.personRole}
                </span>

                <strong>
                  {selectedReceipt.personName}
                </strong>
              </div>

              <div className="receipt-paper-row">
                <span>وذلك مقابل</span>

                <strong>
                  {selectedReceipt.title}
                </strong>
              </div>

              {selectedReceipt.description && (
                <div className="receipt-paper-row">
                  <span>البيان والتفاصيل</span>

                  <strong>
                    {selectedReceipt.description}
                  </strong>
                </div>
              )}

              <div className="receipt-paper-row">
                <span>طريقة الدفع</span>

                <strong>
                  {selectedReceipt.paymentMethod}
                </strong>
              </div>

              {selectedReceipt.referenceNumber && (
                <div className="receipt-paper-row">
                  <span>رقم المرجع أو الفاتورة</span>

                  <strong>
                    {selectedReceipt.referenceNumber}
                  </strong>
                </div>
              )}

              {selectedReceipt.notes && (
                <div className="receipt-paper-row">
                  <span>ملاحظات</span>

                  <strong>
                    {selectedReceipt.notes}
                  </strong>
                </div>
              )}
            </div>

            <div className="receipt-paper-amount">
              <span>المبلغ</span>

              <strong>
                {formatNumber(
                  selectedReceipt.amount
                )}{" "}
                {selectedReceipt.currency}
              </strong>
            </div>

            <div className="receipt-signatures">
              <div className="receipt-signature">
                توقيع المستلم
              </div>

              <div className="receipt-signature">
                توقيع المسؤول
              </div>

              <div className="receipt-signature">
                الختم
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="receipts-section">
        <div className="receipt-section-header">
          <div>
            <h2>📋 سجل السندات</h2>

            <p>
              يظهر {filteredReceipts.length} من أصل{" "}
              {receipts.length} سند
            </p>
          </div>

          <div className="receipt-filters">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="🔍 بحث برقم السند أو الاسم..."
              className="receipt-filter-input receipt-search"
            />

            <select
              value={towerFilter}
              onChange={(event) =>
                setTowerFilter(
                  event.target.value
                )
              }
              className="receipt-filter-input"
            >
              <option value="all">
                جميع الأبراج
              </option>

              {towers.map((tower) => (
                <option
                  key={tower.id}
                  value={tower.id}
                >
                  {tower.name}
                </option>
              ))}
            </select>

            <select
              value={receiptTypeFilter}
              onChange={(event) =>
                setReceiptTypeFilter(
                  event.target.value
                )
              }
              className="receipt-filter-input"
            >
              <option value="all">
                قبض وصرف
              </option>

              <option value="receipt">
                سندات القبض
              </option>

              <option value="payment">
                سندات الصرف
              </option>
            </select>

            <select
              value={sourceFilter}
              onChange={(event) =>
                setSourceFilter(
                  event.target.value
                )
              }
              className="receipt-filter-input"
            >
              <option value="all">
                جميع المصادر
              </option>

              <option value="income">
                الإيرادات
              </option>

              <option value="expense">
                المصروفات
              </option>

              <option value="fund">
                حركات الصندوق
              </option>
            </select>

            <input
              type="month"
              value={monthFilter}
              onChange={(event) =>
                setMonthFilter(
                  event.target.value
                )
              }
              className="receipt-filter-input"
            />

            <button
              type="button"
              className="receipt-filter-button"
              onClick={() =>
                setMonthFilter("")
              }
            >
              كل الشهور
            </button>

            {!monthFilter && (
              <button
                type="button"
                className="receipt-filter-button"
                onClick={() =>
                  setMonthFilter(
                    getCurrentMonth()
                  )
                }
              >
                الشهر الحالي
              </button>
            )}
          </div>
        </div>

        {filteredReceipts.length === 0 ? (
          <div className="receipts-empty">
            <div
              style={{
                fontSize: "43px",
              }}
            >
              🧾
            </div>

            <h3>لا توجد سندات مطابقة</h3>

            <p>
              غيّر خيارات البحث والتصفية أو أضف حركة مالية جديدة.
            </p>
          </div>
        ) : (
          <div className="receipts-grid">
            {filteredReceipts.map(
              (receipt) => {
                const isReceipt =
                  receipt.receiptType ===
                  "receipt";

                return (
                  <article
                    key={receipt.id}
                    className="receipt-card"
                  >
                    <div className="receipt-card-header">
                      <div className="receipt-card-title">
                        <div
                          className={`receipt-card-icon ${
                            isReceipt
                              ? "receipt-icon-in"
                              : "receipt-icon-out"
                          }`}
                        >
                          {receipt.icon}
                        </div>

                        <div>
                          <h3>
                            {receipt.title}
                          </h3>

                          <p>
                            {receipt.receiptNumber}
                            {" • "}
                            {formatDate(
                              receipt.date
                            )}
                          </p>

                          <p>
                            🗼 {receipt.towerName}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`receipt-type-badge ${
                          isReceipt
                            ? "receipt-badge-in"
                            : "receipt-badge-out"
                        }`}
                      >
                        {receipt.receiptTypeName}
                      </span>
                    </div>

                    <div className="receipt-card-information">
                      <div className="receipt-info-item">
                        <span>
                          {receipt.personRole}
                        </span>

                        <strong>
                          {receipt.personName}
                        </strong>
                      </div>

                      <div className="receipt-info-item">
                        <span>مصدر السند</span>

                        <strong>
                          {receipt.sourceName}
                        </strong>
                      </div>

                      <div className="receipt-info-item">
                        <span>طريقة الدفع</span>

                        <strong>
                          {receipt.paymentMethod}
                        </strong>
                      </div>

                      <div className="receipt-info-item">
                        <span>رقم المرجع</span>

                        <strong>
                          {receipt.referenceNumber ||
                            "غير محدد"}
                        </strong>
                      </div>
                    </div>

                    <div
                      className={`receipt-card-amount ${
                        isReceipt
                          ? "receipt-green"
                          : "receipt-red"
                      }`}
                    >
                      {isReceipt ? "+" : "-"}
                      {formatNumber(
                        receipt.amount
                      )}{" "}
                      {receipt.currency}
                    </div>

                    <div className="receipt-card-actions">
                      <button
                        type="button"
                        className="receipt-view-button"
                        onClick={() =>
                          openReceipt(receipt)
                        }
                      >
                        👁️ عرض السند
                      </button>

                      <button
                        type="button"
                        className="receipt-small-print-button"
                        onClick={() =>
                          printReceipt(receipt)
                        }
                      >
                        🖨️ طباعة
                      </button>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default Receipts;