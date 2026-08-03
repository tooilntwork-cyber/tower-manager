import { useEffect, useMemo, useState } from "react";

const readArray = (key) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const getToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getCurrentMonth = () => getToday().slice(0, 7);

const formatNumber = (value, digits = 2) =>
  Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: digits,
  });

const formatDate = (value) => {
  if (!value) return "غير محدد";

  try {
    return new Date(`${String(value).slice(0, 10)}T00:00:00`)
      .toLocaleDateString("ar-SY");
  } catch {
    return value;
  }
};

const transactionTypes = {
  fundDeposit: {
    label: "إيداع مباشر في الصندوق",
    direction: "in",
    icon: "➕",
    needsPartner: false,
    description: "إضافة مبلغ مباشر إلى صندوق البرج.",
  },

  partnerDeposit: {
    label: "إيداع شريك في الصندوق",
    direction: "in",
    icon: "👤",
    needsPartner: true,
    description: "مبلغ دفعه الشريك إلى صندوق البرج.",
  },

  incomeRemittance: {
    label: "تسليم إيرادات من شريك",
    direction: "in",
    icon: "📥",
    needsPartner: true,
    description: "إيرادات كانت بحوزة الشريك ثم سلمها للصندوق.",
  },

  contribution: {
    label: "مساهمة إضافية من شريك",
    direction: "in",
    icon: "🤝",
    needsPartner: true,
    description: "مساهمة إضافية من الشريك لصندوق البرج.",
  },

  repayAdvance: {
    label: "تسديد سلفة من شريك",
    direction: "in",
    icon: "↩️",
    needsPartner: true,
    description: "مبلغ أعاده الشريك لتسديد سلفة سابقة.",
  },

  reimbursement: {
    label: "إرجاع مصروف إلى شريك",
    direction: "out",
    icon: "💸",
    needsPartner: true,
    description: "الصندوق يعيد للشريك مبلغًا دفعه سابقًا عن البرج.",
  },

  advance: {
    label: "سلفة لشريك",
    direction: "out",
    icon: "📤",
    needsPartner: true,
    description: "مبلغ يخرج من الصندوق كسلفة على الشريك.",
  },

  profitAdvance: {
    label: "دفعة أرباح مقدمًا",
    direction: "out",
    icon: "💰",
    needsPartner: true,
    description: "دفعة أرباح تصرف للشريك قبل التسوية النهائية.",
  },

  fundWithdrawal: {
    label: "سحب أو تسوية من الصندوق",
    direction: "out",
    icon: "➖",
    needsPartner: false,
    description: "سحب عام أو تسوية يدوية من صندوق البرج.",
  },
};

const paymentMethods = [
  "نقدي",
  "تحويل مصرفي",
  "حوالة مالية",
  "دفع إلكتروني",
  "شيك",
  "أخرى",
];

function Fund() {
  const towers = readArray("towers");
  const partners = readArray("partners");
  const incomes = readArray("incomes");
  const expenses = readArray("expenses");
  const exchangeRates = readArray("exchangeRates");

  const [fundTransactions, setFundTransactions] = useState(() =>
    readArray("fundTransactions")
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const [towerId, setTowerId] = useState("");
  const [transactionType, setTransactionType] =
    useState("fundDeposit");

  const [partnerId, setPartnerId] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [date, setDate] = useState(getToday());
  const [paymentMethod, setPaymentMethod] = useState("نقدي");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [notes, setNotes] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [towerFilter, setTowerFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [directionFilter, setDirectionFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState(getCurrentMonth());

  useEffect(() => {
    localStorage.setItem(
      "fundTransactions",
      JSON.stringify(fundTransactions)
    );
  }, [fundTransactions]);

  const selectedType =
    transactionTypes[transactionType] ||
    transactionTypes.fundDeposit;

  const partnersForSelectedTower = useMemo(() => {
    if (!towerId) return [];

    return partners.filter(
      (partner) =>
        String(partner.towerId) === String(towerId)
    );
  }, [partners, towerId]);

  const getTowerName = (selectedTowerId) =>
    towers.find(
      (tower) =>
        String(tower.id) === String(selectedTowerId)
    )?.name || "برج غير معروف";

  const getTransactionDetails = (transaction) => {
    if (transactionTypes[transaction.type]) {
      return transactionTypes[transaction.type];
    }

    return {
      label: transaction.typeName || "حركة صندوق",
      direction:
        transaction.direction === "out" ? "out" : "in",
      icon:
        transaction.direction === "out" ? "➖" : "➕",
      needsPartner: Boolean(transaction.partnerId),
      description: "",
    };
  };

  const findExchangeRate = (operationDate) => {
    const matchedRate = exchangeRates
      .filter((rate) => {
        const value = Number(
          rate.mid || rate.buy || rate.sell || 0
        );

        return (
          rate.date &&
          rate.date <= operationDate &&
          value > 0
        );
      })
      .sort((a, b) =>
        String(b.date).localeCompare(String(a.date))
      )[0];

    if (!matchedRate) {
      return {
        value: 0,
        date: "",
      };
    }

    return {
      value: Number(
        matchedRate.mid ||
          matchedRate.buy ||
          matchedRate.sell ||
          0
      ),

      date: matchedRate.date,
    };
  };

  const currentRate = useMemo(() => {
    return findExchangeRate(date);
  }, [date, exchangeRates]);

  const resetForm = () => {
    setTowerId("");
    setTransactionType("fundDeposit");
    setPartnerId("");
    setAmount("");
    setCurrency("USD");
    setDate(getToday());
    setPaymentMethod("نقدي");
    setReferenceNumber("");
    setNotes("");
    setEditingId(null);
  };

  const openNewForm = () => {
    resetForm();
    setMessage("");
    setFormOpen(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const closeForm = () => {
    resetForm();
    setMessage("");
    setFormOpen(false);
  };

  const saveTransaction = () => {
    setMessage("");

    if (!towerId) {
      setMessage("⚠️ اختر البرج");
      return;
    }

    if (!transactionTypes[transactionType]) {
      setMessage("⚠️ اختر نوع حركة صحيح");
      return;
    }

    if (selectedType.needsPartner && !partnerId) {
      setMessage("⚠️ اختر الشريك المرتبط بهذه الحركة");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setMessage("⚠️ اكتب مبلغًا صحيحًا أكبر من صفر");
      return;
    }

    if (!date) {
      setMessage("⚠️ اختر تاريخ الحركة");
      return;
    }

    const selectedTower = towers.find(
      (tower) => String(tower.id) === String(towerId)
    );

    if (!selectedTower) {
      setMessage("⚠️ البرج المحدد غير موجود");
      return;
    }

    const selectedPartner = partners.find(
      (partner) =>
        String(partner.id) === String(partnerId)
    );

    if (
      selectedType.needsPartner &&
      (!selectedPartner ||
        String(selectedPartner.towerId) !== String(towerId))
    ) {
      setMessage("⚠️ الشريك المحدد غير تابع لهذا البرج");
      return;
    }

    const oldTransaction = fundTransactions.find(
      (transaction) =>
        String(transaction.id) === String(editingId)
    );

    let rateValue = currentRate.value;
    let rateDate = currentRate.date;

    if (
      rateValue <= 0 &&
      oldTransaction &&
      oldTransaction.date === date &&
      Number(oldTransaction.exchangeRateValue || 0) > 0
    ) {
      rateValue = Number(oldTransaction.exchangeRateValue);

      rateDate =
        oldTransaction.exchangeRateDate || date;
    }

    const savedTransaction = {
      ...(oldTransaction || {}),

      id: editingId || Date.now(),

      towerId: selectedTower.id,
      towerName: selectedTower.name,

      type: transactionType,
      typeName: selectedType.label,
      direction: selectedType.direction,

      partnerId: selectedType.needsPartner
        ? selectedPartner?.id || partnerId
        : "",

      partnerName: selectedType.needsPartner
        ? selectedPartner?.name || ""
        : "",

      amount: Number(amount),
      currency,
      date,
      paymentMethod,

      referenceNumber: referenceNumber.trim(),
      notes: notes.trim(),

      exchangeRateValue: rateValue,
      exchangeRateDate: rateDate,

      createdAt:
        oldTransaction?.createdAt ||
        new Date().toISOString(),

      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      setFundTransactions(
        fundTransactions.map((transaction) =>
          String(transaction.id) === String(editingId)
            ? savedTransaction
            : transaction
        )
      );

      setMessage("✅ تم تعديل حركة الصندوق بنجاح");
    } else {
      setFundTransactions([
        savedTransaction,
        ...fundTransactions,
      ]);

      setMessage("✅ تم تسجيل حركة الصندوق بنجاح");
    }

    resetForm();
    setFormOpen(false);
  };

  const editTransaction = (transaction) => {
    const savedType = transactionTypes[transaction.type]
      ? transaction.type
      : transaction.direction === "out"
      ? "fundWithdrawal"
      : "fundDeposit";

    setTowerId(String(transaction.towerId || ""));
    setTransactionType(savedType);
    setPartnerId(String(transaction.partnerId || ""));
    setAmount(String(transaction.amount || ""));
    setCurrency(transaction.currency || "USD");
    setDate(transaction.date || getToday());
    setPaymentMethod(transaction.paymentMethod || "نقدي");

    setReferenceNumber(
      transaction.referenceNumber ||
        transaction.reference ||
        ""
    );

    setNotes(transaction.notes || "");
    setEditingId(transaction.id);
    setFormOpen(true);

    setMessage("✏️ أنت الآن تعدّل حركة صندوق");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteTransaction = (transaction) => {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف حركة ${
        transaction.typeName || "الصندوق"
      } بقيمة ${formatNumber(transaction.amount)} ${
        transaction.currency
      }؟`
    );

    if (!confirmed) return;

    setFundTransactions(
      fundTransactions.filter(
        (savedTransaction) =>
          String(savedTransaction.id) !==
          String(transaction.id)
      )
    );

    if (String(editingId) === String(transaction.id)) {
      closeForm();
    }

    setMessage("✅ تم حذف حركة الصندوق");
  };

  const calculateTowerBalance = (
    selectedTowerId,
    selectedCurrency
  ) => {
    const directFundIncome = incomes
      .filter(
        (income) =>
          String(income.towerId) ===
            String(selectedTowerId) &&
          income.receiverType === "towerFund" &&
          income.currency === selectedCurrency
      )
      .reduce(
        (total, income) =>
          total + Number(income.amount || 0),
        0
      );

    const transactionsBalance = fundTransactions
      .filter(
        (transaction) =>
          String(transaction.towerId) ===
            String(selectedTowerId) &&
          transaction.currency === selectedCurrency
      )
      .reduce((total, transaction) => {
        const details = getTransactionDetails(transaction);

        const transactionAmount = Number(
          transaction.amount || 0
        );

        return details.direction === "out"
          ? total - transactionAmount
          : total + transactionAmount;
      }, 0);

    const fundExpenses = expenses
      .filter(
        (expense) =>
          String(expense.towerId) ===
            String(selectedTowerId) &&
          expense.payerType === "towerFund" &&
          expense.currency === selectedCurrency
      )
      .reduce(
        (total, expense) =>
          total + Number(expense.amount || 0),
        0
      );

    return (
      directFundIncome +
      transactionsBalance -
      fundExpenses
    );
  };

  const filteredTransactions = useMemo(() => {
    const normalizedSearch = searchTerm
      .trim()
      .toLowerCase();

    return fundTransactions
      .filter((transaction) => {
        const details =
          getTransactionDetails(transaction);

        const matchesTower =
          towerFilter === "all" ||
          String(transaction.towerId) ===
            String(towerFilter);

        const matchesType =
          typeFilter === "all" ||
          transaction.type === typeFilter;

        const matchesDirection =
          directionFilter === "all" ||
          details.direction === directionFilter;

        const matchesMonth =
          !monthFilter ||
          String(transaction.date || "").startsWith(
            monthFilter
          );

        const searchableText = [
          transaction.towerName,
          transaction.typeName,
          details.label,
          transaction.partnerName,
          transaction.paymentMethod,
          transaction.referenceNumber,
          transaction.notes,
          transaction.amount,
          transaction.currency,
          transaction.date,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const matchesSearch =
          !normalizedSearch ||
          searchableText.includes(normalizedSearch);

        return (
          matchesTower &&
          matchesType &&
          matchesDirection &&
          matchesMonth &&
          matchesSearch
        );
      })
      .sort((a, b) => {
        if (a.date === b.date) {
          return Number(b.id) - Number(a.id);
        }

        return String(b.date || "").localeCompare(
          String(a.date || "")
        );
      });
  }, [
    fundTransactions,
    towerFilter,
    typeFilter,
    directionFilter,
    monthFilter,
    searchTerm,
  ]);

  const sumFiltered = (
    selectedDirection,
    selectedCurrency
  ) =>
    filteredTransactions
      .filter((transaction) => {
        const details =
          getTransactionDetails(transaction);

        return (
          details.direction === selectedDirection &&
          transaction.currency === selectedCurrency
        );
      })
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount || 0),
        0
      );

  const incomingUSD = sumFiltered("in", "USD");
  const incomingSYP = sumFiltered("in", "SYP");
  const outgoingUSD = sumFiltered("out", "USD");
  const outgoingSYP = sumFiltered("out", "SYP");

  const towerBalances = useMemo(() => {
    return towers.map((tower) => ({
      ...tower,

      balanceUSD: calculateTowerBalance(
        tower.id,
        "USD"
      ),

      balanceSYP: calculateTowerBalance(
        tower.id,
        "SYP"
      ),
    }));
  }, [
    towers,
    incomes,
    expenses,
    fundTransactions,
  ]);

  const visibleTowerBalances =
    towerFilter === "all"
      ? towerBalances
      : towerBalances.filter(
          (tower) =>
            String(tower.id) === String(towerFilter)
        );

  const selectedBalanceUSD =
    visibleTowerBalances.reduce(
      (total, tower) =>
        total + Number(tower.balanceUSD || 0),
      0
    );

  const selectedBalanceSYP =
    visibleTowerBalances.reduce(
      (total, tower) =>
        total + Number(tower.balanceSYP || 0),
      0
    );

  return (
    <div className="fund-page" dir="rtl">
      <style>{`
        .fund-page {
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
        }

        .fund-header,
        .fund-section,
        .fund-form-section {
          border: 1px solid var(--border-main);
          border-radius: var(--radius-large);
          background: var(--bg-card);
          box-shadow: var(--shadow-card);
        }

        .fund-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          flex-wrap: wrap;
          padding: 24px;
          border-color: rgba(59, 130, 246, 0.25);
          background: linear-gradient(
            135deg,
            rgba(20, 54, 92, 0.98),
            rgba(10, 27, 49, 0.98)
          );
        }

        .fund-header h1 {
          margin: 0;
          font-size: 29px;
        }

        .fund-header p {
          margin: 8px 0 0;
          color: var(--text-secondary);
        }

        .fund-primary-button,
        .fund-secondary-button,
        .fund-edit-button,
        .fund-delete-button {
          min-height: 42px;
          padding: 9px 15px;
          border-radius: 10px;
          color: white;
          font-weight: 800;
          cursor: pointer;
        }

        .fund-primary-button {
          border: 1px solid rgba(96, 165, 250, 0.42);
          background: linear-gradient(
            135deg,
            #2563eb,
            #3b82f6
          );
        }

        .fund-secondary-button {
          border: 1px solid var(--border-main);
          background: rgba(148, 163, 184, 0.09);
        }

        .fund-stats-grid {
          display: grid;
          grid-template-columns: repeat(
            6,
            minmax(145px, 1fr)
          );
          gap: 13px;
          margin-top: 18px;
        }

        .fund-stat-card {
          padding: 17px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: var(--bg-card);
        }

        .fund-stat-card span {
          color: var(--text-secondary);
          font-size: 12px;
        }

        .fund-stat-card strong {
          display: block;
          margin-top: 12px;
          font-size: 21px;
        }

        .fund-blue {
          color: #60a5fa;
        }

        .fund-green {
          color: #4ade80;
        }

        .fund-red {
          color: #f87171;
        }

        .fund-message {
          margin-top: 16px;
          padding: 14px 16px;
          border: 1px solid rgba(59, 130, 246, 0.28);
          border-radius: 11px;
          background: rgba(59, 130, 246, 0.1);
        }

        .fund-form-section,
        .fund-section {
          margin-top: 18px;
          padding: 21px;
        }

        .fund-form-section {
          border-color: rgba(59, 130, 246, 0.25);
          background: linear-gradient(
            135deg,
            rgba(18, 48, 81, 0.97),
            rgba(11, 26, 46, 0.98)
          );
        }

        .fund-section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }

        .fund-section-header h2 {
          margin: 0;
          font-size: 21px;
        }

        .fund-form-grid {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(220px, 1fr)
          );
          gap: 15px;
        }

        .fund-form-field {
          display: flex;
          flex-direction: column;
        }

        .fund-form-full {
          grid-column: 1 / -1;
        }

        .fund-form-field label {
          margin-bottom: 7px;
          color: var(--text-secondary);
          font-size: 14px;
          font-weight: 700;
        }

        .fund-input {
          width: 100%;
          min-height: 44px;
          padding: 10px 12px;
          border: 1px solid var(--border-strong);
          border-radius: 10px;
          background: rgba(9, 23, 41, 0.94);
          color: white;
          font-size: 15px;
        }

        textarea.fund-input {
          min-height: 95px;
          resize: vertical;
        }

        .fund-type-information {
          padding: 14px;
          border: 1px solid var(--type-border);
          border-radius: 11px;
          background: var(--type-background);
          color: var(--type-color);
          line-height: 1.7;
        }

        .fund-type-in {
          --type-border: rgba(34, 197, 94, 0.27);
          --type-background: rgba(34, 197, 94, 0.09);
          --type-color: #bbf7d0;
        }

        .fund-type-out {
          --type-border: rgba(239, 68, 68, 0.27);
          --type-background: rgba(239, 68, 68, 0.09);
          --type-color: #fecaca;
        }

        .fund-rate-information {
          padding: 14px;
          border: 1px solid rgba(59, 130, 246, 0.25);
          border-radius: 11px;
          background: rgba(59, 130, 246, 0.09);
          color: #bfdbfe;
        }

        .fund-rate-missing {
          border-color: rgba(245, 158, 11, 0.27);
          background: rgba(245, 158, 11, 0.09);
          color: #fde68a;
        }

        .fund-form-actions,
        .fund-card-actions {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
          margin-top: 18px;
        }

        .fund-balances-grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(240px, 1fr)
          );
          gap: 13px;
        }

        .fund-balance-card {
          padding: 17px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: linear-gradient(
            135deg,
            rgba(22, 45, 76, 0.94),
            rgba(10, 26, 47, 0.96)
          );
        }

        .fund-balance-card h3 {
          margin: 0 0 14px;
        }

        .fund-balance-line {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 10px 0;
          border-top: 1px solid var(--border-main);
        }

        .fund-filters {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
        }

        .fund-filter-input {
          min-height: 42px;
          padding: 9px 12px;
          border: 1px solid var(--border-strong);
          border-radius: 10px;
          background: rgba(9, 23, 41, 0.92);
          color: white;
          font-size: 14px;
        }

        .fund-search {
          min-width: 220px;
        }

        .fund-transactions-list {
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .fund-transaction-card {
          display: grid;
          grid-template-columns:
            minmax(250px, 1.4fr)
            minmax(190px, 1fr)
            minmax(150px, 0.75fr)
            auto;
          align-items: center;
          gap: 15px;
          padding: 16px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: linear-gradient(
            135deg,
            rgba(18, 39, 66, 0.91),
            rgba(9, 23, 41, 0.95)
          );
        }

        .fund-transaction-main {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .fund-transaction-icon {
          width: 45px;
          height: 45px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 13px;
          font-size: 21px;
        }

        .fund-icon-in {
          background: rgba(34, 197, 94, 0.13);
        }

        .fund-icon-out {
          background: rgba(239, 68, 68, 0.13);
        }

        .fund-transaction-main h3 {
          margin: 0;
          font-size: 16px;
        }

        .fund-transaction-main p {
          margin: 5px 0 0;
          color: var(--text-muted);
          font-size: 12px;
          line-height: 1.5;
        }

        .fund-transaction-details {
          color: var(--text-secondary);
          font-size: 12px;
          line-height: 1.8;
        }

        .fund-transaction-details strong {
          color: var(--text-main);
        }

        .fund-transaction-amount {
          text-align: center;
          font-size: 20px;
          font-weight: 800;
        }

        .fund-edit-button,
        .fund-delete-button {
          flex: 1;
          min-height: 38px;
        }

        .fund-edit-button {
          border: 1px solid rgba(250, 204, 21, 0.25);
          background: rgba(250, 204, 21, 0.09);
          color: #fde68a;
        }

        .fund-delete-button {
          border: 1px solid rgba(239, 68, 68, 0.25);
          background: rgba(239, 68, 68, 0.09);
          color: #fca5a5;
        }

        .fund-empty {
          padding: 32px;
          border: 1px dashed var(--border-strong);
          border-radius: var(--radius-medium);
          text-align: center;
          color: var(--text-muted);
        }

        @media (max-width: 1250px) {
          .fund-stats-grid {
            grid-template-columns: repeat(
              3,
              minmax(150px, 1fr)
            );
          }

          .fund-transaction-card {
            grid-template-columns:
              minmax(230px, 1.3fr)
              minmax(180px, 1fr)
              minmax(150px, 0.75fr);
          }

          .fund-card-actions {
            grid-column: 1 / -1;
            justify-content: flex-end;
          }
        }

        @media (max-width: 760px) {
          .fund-header {
            padding: 18px;
          }

          .fund-header h1 {
            font-size: 24px;
          }

          .fund-header .fund-primary-button {
            width: 100%;
          }

          .fund-stats-grid {
            grid-template-columns: repeat(
              2,
              minmax(135px, 1fr)
            );
          }

          .fund-form-grid {
            grid-template-columns: 1fr;
          }

          .fund-form-full {
            grid-column: auto;
          }

          .fund-filters,
          .fund-filter-input {
            width: 100%;
          }

          .fund-search {
            min-width: 0;
          }

          .fund-transaction-card {
            display: flex;
            flex-direction: column;
            align-items: stretch;
          }

          .fund-transaction-amount {
            padding: 12px 0;
            border-top: 1px solid var(--border-main);
            border-bottom: 1px solid var(--border-main);
            text-align: right;
          }

          .fund-card-actions {
            justify-content: stretch;
          }
        }

        @media (max-width: 420px) {
          .fund-stats-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <section className="fund-header">
        <div>
          <h1>💼 إدارة الصندوق</h1>

          <p>
            تسجيل الإيداعات والسلف والتسديدات ومتابعة
            أرصدة صناديق الأبراج
          </p>
        </div>

        <button
          type="button"
          className="fund-primary-button"
          onClick={openNewForm}
        >
          ＋ إضافة حركة صندوق
        </button>
      </section>

      <section className="fund-stats-grid">
        <div className="fund-stat-card">
          <span>الرصيد الحالي USD</span>

          <strong
            className={
              selectedBalanceUSD >= 0
                ? "fund-blue"
                : "fund-red"
            }
          >
            {formatNumber(selectedBalanceUSD)} USD
          </strong>
        </div>

        <div className="fund-stat-card">
          <span>الرصيد الحالي SYP</span>

          <strong
            className={
              selectedBalanceSYP >= 0
                ? "fund-blue"
                : "fund-red"
            }
          >
            {formatNumber(selectedBalanceSYP)} SYP
          </strong>
        </div>

        <div className="fund-stat-card">
          <span>الداخل USD</span>

          <strong className="fund-green">
            {formatNumber(incomingUSD)} USD
          </strong>
        </div>

        <div className="fund-stat-card">
          <span>الخارج USD</span>

          <strong className="fund-red">
            {formatNumber(outgoingUSD)} USD
          </strong>
        </div>

        <div className="fund-stat-card">
          <span>الداخل SYP</span>

          <strong className="fund-green">
            {formatNumber(incomingSYP)} SYP
          </strong>
        </div>

        <div className="fund-stat-card">
          <span>الخارج SYP</span>

          <strong className="fund-red">
            {formatNumber(outgoingSYP)} SYP
          </strong>
        </div>
      </section>

      {message && (
        <div className="fund-message">
          {message}
        </div>
      )}

      {formOpen && (
        <section className="fund-form-section">
          <div className="fund-section-header">
            <h2>
              {editingId
                ? "✏️ تعديل حركة الصندوق"
                : "➕ تسجيل حركة صندوق جديدة"}
            </h2>

            <button
              type="button"
              className="fund-secondary-button"
              onClick={closeForm}
            >
              ✕ إغلاق
            </button>
          </div>

          <div className="fund-form-grid">
            <div className="fund-form-field">
              <label>البرج *</label>

              <select
                value={towerId}
                onChange={(event) => {
                  setTowerId(event.target.value);
                  setPartnerId("");
                  setMessage("");
                }}
                className="fund-input"
              >
                <option value="">اختر البرج</option>

                {towers.map((tower) => (
                  <option
                    key={tower.id}
                    value={tower.id}
                  >
                    {tower.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="fund-form-field">
              <label>تاريخ الحركة *</label>

              <input
                type="date"
                value={date}
                onChange={(event) =>
                  setDate(event.target.value)
                }
                className="fund-input"
              />
            </div>

            <div className="fund-form-field fund-form-full">
              <label>نوع حركة الصندوق *</label>

              <select
                value={transactionType}
                onChange={(event) => {
                  const newType = event.target.value;

                  setTransactionType(newType);

                  if (
                    !transactionTypes[newType]
                      ?.needsPartner
                  ) {
                    setPartnerId("");
                  }

                  setMessage("");
                }}
                className="fund-input"
              >
                {Object.entries(transactionTypes).map(
                  ([typeKey, typeDetails]) => (
                    <option
                      key={typeKey}
                      value={typeKey}
                    >
                      {typeDetails.direction === "in"
                        ? "دخول — "
                        : "خروج — "}

                      {typeDetails.label}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="fund-form-field fund-form-full">
              <div
                className={`fund-type-information ${
                  selectedType.direction === "in"
                    ? "fund-type-in"
                    : "fund-type-out"
                }`}
              >
                <strong>
                  {selectedType.icon} {selectedType.label}
                </strong>

                <br />

                {selectedType.description}

                <br />

                اتجاه الحركة:{" "}
                <strong>
                  {selectedType.direction === "in"
                    ? "دخول إلى الصندوق"
                    : "خروج من الصندوق"}
                </strong>
              </div>
            </div>

            {selectedType.needsPartner && (
              <div className="fund-form-field fund-form-full">
                <label>
                  الشريك المرتبط بالحركة *
                </label>

                <select
                  value={partnerId}
                  onChange={(event) =>
                    setPartnerId(event.target.value)
                  }
                  className="fund-input"
                >
                  <option value="">اختر الشريك</option>

                  {partnersForSelectedTower.map(
                    (partner) => (
                      <option
                        key={partner.id}
                        value={partner.id}
                      >
                        {partner.name}
                      </option>
                    )
                  )}
                </select>

                {!towerId && (
                  <small
                    style={{
                      marginTop: "7px",
                      color: "var(--text-muted)",
                    }}
                  >
                    اختر البرج أولًا حتى تظهر قائمة
                    الشركاء.
                  </small>
                )}

                {towerId &&
                  partnersForSelectedTower.length === 0 && (
                    <small
                      style={{
                        marginTop: "7px",
                        color: "#fde68a",
                      }}
                    >
                      لا يوجد شركاء مسجلون لهذا البرج.
                    </small>
                  )}
              </div>
            )}

            <div className="fund-form-field">
              <label>المبلغ *</label>

              <input
                type="number"
                min="0"
                step="any"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  setMessage("");
                }}
                placeholder="اكتب مبلغ الحركة"
                className="fund-input"
              />
            </div>

            <div className="fund-form-field">
              <label>العملة *</label>

              <select
                value={currency}
                onChange={(event) =>
                  setCurrency(event.target.value)
                }
                className="fund-input"
              >
                <option value="USD">
                  دولار أمريكي USD
                </option>

                <option value="SYP">
                  ليرة سورية SYP
                </option>
              </select>
            </div>

            <div className="fund-form-field">
              <label>
                طريقة الدفع أو الاستلام
              </label>

              <select
                value={paymentMethod}
                onChange={(event) =>
                  setPaymentMethod(event.target.value)
                }
                className="fund-input"
              >
                {paymentMethods.map((method) => (
                  <option
                    key={method}
                    value={method}
                  >
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div className="fund-form-field">
              <label>
                رقم السند أو المرجع
              </label>

              <input
                type="text"
                value={referenceNumber}
                onChange={(event) =>
                  setReferenceNumber(event.target.value)
                }
                placeholder="مثال: FUND-105"
                className="fund-input"
              />
            </div>

            <div className="fund-form-field fund-form-full">
              <label>سعر الصرف المحفوظ</label>

              {currentRate.value > 0 ? (
                <div className="fund-rate-information">
                  سعر الصرف بتاريخ{" "}
                  {formatDate(currentRate.date)}:{" "}

                  <strong>
                    {formatNumber(
                      currentRate.value,
                      6
                    )}{" "}
                    SYP لكل 1 USD
                  </strong>
                </div>
              ) : (
                <div className="fund-rate-information fund-rate-missing">
                  لا يوجد سعر صرف محفوظ لهذا التاريخ أو
                  قبله.
                </div>
              )}
            </div>

            <div className="fund-form-field fund-form-full">
              <label>ملاحظات</label>

              <textarea
                value={notes}
                onChange={(event) =>
                  setNotes(event.target.value)
                }
                placeholder="سبب السلفة أو تفاصيل الحركة"
                className="fund-input"
              />
            </div>
          </div>

          <div className="fund-form-actions">
            <button
              type="button"
              className="fund-primary-button"
              onClick={saveTransaction}
            >
              💾{" "}
              {editingId
                ? "حفظ التعديلات"
                : "تسجيل الحركة"}
            </button>

            <button
              type="button"
              className="fund-secondary-button"
              onClick={closeForm}
            >
              إلغاء
            </button>
          </div>
        </section>
      )}

      <section className="fund-section">
        <div className="fund-section-header">
          <div>
            <h2>🏦 أرصدة صناديق الأبراج</h2>

            <p
              style={{
                margin: "5px 0 0",
                color: "var(--text-muted)",
                fontSize: "12px",
              }}
            >
              الإيرادات وحركات الصندوق ناقص المصروفات
            </p>
          </div>
        </div>

        {visibleTowerBalances.length === 0 ? (
          <div className="fund-empty">
            لا توجد أبراج مسجلة.
          </div>
        ) : (
          <div className="fund-balances-grid">
            {visibleTowerBalances.map((tower) => (
              <article
                key={tower.id}
                className="fund-balance-card"
              >
                <h3>🗼 {tower.name}</h3>

                <div className="fund-balance-line">
                  <span>رصيد الدولار</span>

                  <strong
                    className={
                      tower.balanceUSD >= 0
                        ? "fund-green"
                        : "fund-red"
                    }
                  >
                    {formatNumber(tower.balanceUSD)} USD
                  </strong>
                </div>

                <div className="fund-balance-line">
                  <span>رصيد الليرة</span>

                  <strong
                    className={
                      tower.balanceSYP >= 0
                        ? "fund-green"
                        : "fund-red"
                    }
                  >
                    {formatNumber(tower.balanceSYP)} SYP
                  </strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="fund-section">
        <div className="fund-section-header">
          <div>
            <h2>📋 سجل حركات الصندوق</h2>

            <p
              style={{
                margin: "5px 0 0",
                color: "var(--text-muted)",
                fontSize: "12px",
              }}
            >
              يظهر {filteredTransactions.length} من أصل{" "}
              {fundTransactions.length} حركة
            </p>
          </div>

          <div className="fund-filters">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="🔍 بحث..."
              className="fund-filter-input fund-search"
            />

            <select
              value={towerFilter}
              onChange={(event) =>
                setTowerFilter(event.target.value)
              }
              className="fund-filter-input"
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
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value)
              }
              className="fund-filter-input"
            >
              <option value="all">
                جميع أنواع الحركات
              </option>

              {Object.entries(transactionTypes).map(
                ([typeKey, typeDetails]) => (
                  <option
                    key={typeKey}
                    value={typeKey}
                  >
                    {typeDetails.label}
                  </option>
                )
              )}
            </select>

            <select
              value={directionFilter}
              onChange={(event) =>
                setDirectionFilter(event.target.value)
              }
              className="fund-filter-input"
            >
              <option value="all">
                دخول وخروج
              </option>

              <option value="in">
                دخول فقط
              </option>

              <option value="out">
                خروج فقط
              </option>
            </select>

            <input
              type="month"
              value={monthFilter}
              onChange={(event) =>
                setMonthFilter(event.target.value)
              }
              className="fund-filter-input"
            />

            <button
              type="button"
              className="fund-secondary-button"
              onClick={() => setMonthFilter("")}
            >
              كل الشهور
            </button>

            {!monthFilter && (
              <button
                type="button"
                className="fund-secondary-button"
                onClick={() =>
                  setMonthFilter(getCurrentMonth())
                }
              >
                الشهر الحالي
              </button>
            )}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="fund-empty">
            <div
              style={{
                fontSize: "42px",
              }}
            >
              💼
            </div>

            <h3>لا توجد حركات صندوق مطابقة</h3>

            <p>
              أضف حركة جديدة أو غيّر خيارات البحث
              والتصفية.
            </p>
          </div>
        ) : (
          <div className="fund-transactions-list">
            {filteredTransactions.map((transaction) => {
              const details =
                getTransactionDetails(transaction);

              const isIncoming =
                details.direction !== "out";

              return (
                <article
                  key={transaction.id}
                  className="fund-transaction-card"
                >
                  <div className="fund-transaction-main">
                    <div
                      className={`fund-transaction-icon ${
                        isIncoming
                          ? "fund-icon-in"
                          : "fund-icon-out"
                      }`}
                    >
                      {details.icon}
                    </div>

                    <div>
                      <h3>
                        {transaction.typeName ||
                          details.label}
                      </h3>

                      <p>
                        🗼{" "}
                        {transaction.towerName ||
                          getTowerName(
                            transaction.towerId
                          )}
                        {" • "}
                        {formatDate(transaction.date)}
                      </p>

                      {transaction.notes && (
                        <p>{transaction.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="fund-transaction-details">
                    <div>
                      الاتجاه:{" "}

                      <strong
                        className={
                          isIncoming
                            ? "fund-green"
                            : "fund-red"
                        }
                      >
                        {isIncoming
                          ? "دخول إلى الصندوق"
                          : "خروج من الصندوق"}
                      </strong>
                    </div>

                    {transaction.partnerName && (
                      <div>
                        الشريك:{" "}

                        <strong>
                          {transaction.partnerName}
                        </strong>
                      </div>
                    )}

                    <div>
                      طريقة الدفع:{" "}

                      <strong>
                        {transaction.paymentMethod ||
                          "غير محددة"}
                      </strong>
                    </div>

                    {transaction.referenceNumber && (
                      <div>
                        رقم المرجع:{" "}

                        <strong>
                          {transaction.referenceNumber}
                        </strong>
                      </div>
                    )}

                    {Number(
                      transaction.exchangeRateValue || 0
                    ) > 0 && (
                      <div>
                        سعر الصرف:{" "}

                        <strong>
                          {formatNumber(
                            transaction.exchangeRateValue,
                            6
                          )}{" "}
                          SYP
                        </strong>
                      </div>
                    )}
                  </div>

                  <div
                    className={`fund-transaction-amount ${
                      isIncoming
                        ? "fund-green"
                        : "fund-red"
                    }`}
                  >
                    {isIncoming ? "+" : "-"}
                    {formatNumber(transaction.amount)}{" "}
                    {transaction.currency}
                  </div>

                  <div className="fund-card-actions">
                    <button
                      type="button"
                      className="fund-edit-button"
                      onClick={() =>
                        editTransaction(transaction)
                      }
                    >
                      ✏️ تعديل
                    </button>

                    <button
                      type="button"
                      className="fund-delete-button"
                      onClick={() =>
                        deleteTransaction(transaction)
                      }
                    >
                      🗑️ حذف
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Fund;