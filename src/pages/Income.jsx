import {
  useEffect,
  useMemo,
  useState,
} from "react";

function Income() {
  const readArray = (key) => {
    try {
      const savedData =
        localStorage.getItem(key);

      return savedData
        ? JSON.parse(savedData)
        : [];
    } catch {
      return [];
    }
  };

  const getToday = () => {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(
      today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const getCurrentMonth = () => {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(
      today.getMonth() + 1
    ).padStart(2, "0");

    return `${year}-${month}`;
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "غير محدد";
    }

    try {
      return new Date(
        `${dateValue}T00:00:00`
      ).toLocaleDateString("ar-SY");
    } catch {
      return dateValue;
    }
  };

  const formatNumber = (
    value,
    digits = 2
  ) => {
    return Number(
      value || 0
    ).toLocaleString(undefined, {
      maximumFractionDigits: digits,
    });
  };

  const towers = readArray("towers");
  const partners = readArray("partners");

  const exchangeRates = readArray(
    "exchangeRates"
  );

  const [incomes, setIncomes] =
    useState(() =>
      readArray("incomes")
    );

  const [formOpen, setFormOpen] =
    useState(false);

  const [
    editingId,
    setEditingId,
  ] = useState(null);

  const [towerId, setTowerId] =
    useState("");

  const [amount, setAmount] =
    useState("");

  const [currency, setCurrency] =
    useState("USD");

  const [date, setDate] =
    useState(getToday());

  const [source, setSource] =
    useState("");

  const [receiverType, setReceiverType] =
    useState("towerFund");

  const [
    receiverPartnerId,
    setReceiverPartnerId,
  ] = useState("");

  const [
    receiverOtherName,
    setReceiverOtherName,
  ] = useState("");

  const [notes, setNotes] =
    useState("");

  const [
    searchTerm,
    setSearchTerm,
  ] = useState("");

  const [
    towerFilter,
    setTowerFilter,
  ] = useState("all");

  const [
    receiverFilter,
    setReceiverFilter,
  ] = useState("all");

  const [
    monthFilter,
    setMonthFilter,
  ] = useState(
    getCurrentMonth()
  );

  const [message, setMessage] =
    useState("");

  useEffect(() => {
    localStorage.setItem(
      "incomes",
      JSON.stringify(incomes)
    );
  }, [incomes]);

  const receiverTypeNames = {
    towerFund:
      "دخل إلى صندوق البرج",

    partner:
      "استلمه أحد الشركاء",

    other:
      "استلمه شخص أو جهة أخرى",

    unassigned:
      "المستلم غير محدد",
  };

  const receiverTypeIcons = {
    towerFund: "💼",
    partner: "👤",
    other: "🏦",
    unassigned: "⚠",
  };

  const partnersForSelectedTower =
    useMemo(() => {
      if (!towerId) return [];

      return partners.filter(
        (partner) =>
          String(partner.towerId) ===
          String(towerId)
      );
    }, [
      partners,
      towerId,
    ]);

  const findExchangeRate = (
    operationDate
  ) => {
    const matchedRate =
      exchangeRates
        .filter((rate) => {
          const value = Number(
            rate.mid ||
              rate.buy ||
              rate.sell ||
              0
          );

          return (
            rate.date &&
            rate.date <=
              operationDate &&
            value > 0
          );
        })
        .sort((a, b) =>
          String(
            b.date
          ).localeCompare(
            String(a.date)
          )
        )[0];

    if (!matchedRate) {
      return {
        value: 0,
        date: "",
        type: "",
      };
    }

    if (
      Number(
        matchedRate.mid || 0
      ) > 0
    ) {
      return {
        value: Number(
          matchedRate.mid
        ),
        date:
          matchedRate.date,
        type: "mid",
      };
    }

    if (
      Number(
        matchedRate.buy || 0
      ) > 0
    ) {
      return {
        value: Number(
          matchedRate.buy
        ),
        date:
          matchedRate.date,
        type: "buy",
      };
    }

    return {
      value: Number(
        matchedRate.sell || 0
      ),
      date:
        matchedRate.date,
      type: "sell",
    };
  };

  const currentRate =
    useMemo(() => {
      return findExchangeRate(
        date
      );
    }, [
      date,
      exchangeRates,
    ]);

  const getRateTypeName = (
    rateType
  ) => {
    const names = {
      mid: "السعر الوسطي",
      buy: "سعر الشراء",
      sell: "سعر البيع",
    };

    return (
      names[rateType] ||
      "غير محدد"
    );
  };

  const getReceiverName = (
    income
  ) => {
    if (income.receiverName) {
      return income.receiverName;
    }

    if (
      income.receiverType ===
      "towerFund"
    ) {
      return "صندوق البرج";
    }

    if (
      income.receiverType ===
      "partner"
    ) {
      const partner =
        partners.find(
          (savedPartner) =>
            String(
              savedPartner.id
            ) ===
            String(
              income.receiverPartnerId
            )
        );

      return (
        partner?.name ||
        income.partnerName ||
        "شريك غير محدد"
      );
    }

    if (
      income.receiverType ===
      "other"
    ) {
      return (
        income.receiverOtherName ||
        "جهة غير محددة"
      );
    }

    return "غير محدد";
  };

  const resetForm = () => {
    setTowerId("");
    setAmount("");
    setCurrency("USD");
    setDate(getToday());
    setSource("");
    setReceiverType(
      "towerFund"
    );
    setReceiverPartnerId("");
    setReceiverOtherName("");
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

  const saveIncome = () => {
    setMessage("");

    if (!towerId) {
      setMessage(
        "⚠️ اختر البرج"
      );

      return;
    }

    if (
      !amount ||
      Number(amount) <= 0
    ) {
      setMessage(
        "⚠️ اكتب مبلغًا صحيحًا أكبر من صفر"
      );

      return;
    }

    if (!date) {
      setMessage(
        "⚠️ اختر تاريخ عملية الإيراد"
      );

      return;
    }

    if (
      receiverType ===
        "partner" &&
      !receiverPartnerId
    ) {
      setMessage(
        "⚠️ اختر الشريك الذي استلم الإيراد"
      );

      return;
    }

    if (
      receiverType ===
        "other" &&
      !receiverOtherName.trim()
    ) {
      setMessage(
        "⚠️ اكتب اسم الشخص أو الجهة التي استلمت الإيراد"
      );

      return;
    }

    const selectedTower =
      towers.find(
        (tower) =>
          String(tower.id) ===
          String(towerId)
      );

    if (!selectedTower) {
      setMessage(
        "⚠️ البرج المحدد غير موجود"
      );

      return;
    }

    const selectedPartner =
      partners.find(
        (partner) =>
          String(partner.id) ===
          String(
            receiverPartnerId
          )
      );

    let receiverName =
      "غير محدد";

    if (
      receiverType ===
      "towerFund"
    ) {
      receiverName =
        "صندوق البرج";
    }

    if (
      receiverType ===
      "partner"
    ) {
      receiverName =
        selectedPartner?.name ||
        "شريك غير محدد";
    }

    if (
      receiverType ===
      "other"
    ) {
      receiverName =
        receiverOtherName.trim();
    }

    const oldIncome =
      incomes.find(
        (income) =>
          String(income.id) ===
          String(editingId)
      );

    let rateSnapshot =
      currentRate;

    if (
      rateSnapshot.value <= 0 &&
      oldIncome &&
      oldIncome.date === date &&
      Number(
        oldIncome.exchangeRateValue ||
          0
      ) > 0
    ) {
      rateSnapshot = {
        value: Number(
          oldIncome.exchangeRateValue
        ),

        date:
          oldIncome.exchangeRateDate ||
          date,

        type:
          oldIncome.exchangeRateType ||
          "mid",
      };
    }

    const savedIncome = {
      ...(oldIncome || {}),

      id:
        editingId ||
        Date.now(),

      towerId:
        selectedTower.id,

      towerName:
        selectedTower.name,

      amount:
        Number(amount),

      currency,

      date,

      source:
        source.trim(),

      receiverType,

      receiverPartnerId:
        receiverType ===
        "partner"
          ? selectedPartner?.id ||
            receiverPartnerId
          : "",

      partnerName:
        receiverType ===
        "partner"
          ? selectedPartner?.name ||
            ""
          : "",

      receiverOtherName:
        receiverType ===
        "other"
          ? receiverOtherName.trim()
          : "",

      receiverName,

      notes:
        notes.trim(),

      exchangeRateValue:
        rateSnapshot.value,

      exchangeRateDate:
        rateSnapshot.date,

      exchangeRateType:
        rateSnapshot.type,

      createdAt:
        oldIncome?.createdAt ||
        new Date().toISOString(),

      updatedAt:
        new Date().toISOString(),
    };

    if (editingId) {
      setIncomes(
        incomes.map((income) =>
          String(income.id) ===
          String(editingId)
            ? savedIncome
            : income
        )
      );

      setMessage(
        "✅ تم تعديل عملية الإيراد بنجاح"
      );
    } else {
      setIncomes([
        savedIncome,
        ...incomes,
      ]);

      setMessage(
        "✅ تم تسجيل الإيراد بنجاح"
      );
    }

    resetForm();
    setFormOpen(false);
  };

  const editIncome = (
    income
  ) => {
    setTowerId(
      String(
        income.towerId || ""
      )
    );

    setAmount(
      String(
        income.amount || ""
      )
    );

    setCurrency(
      income.currency ||
        "USD"
    );

    setDate(
      income.date ||
        getToday()
    );

    setSource(
      income.source ||
        income.incomeSource ||
        ""
    );

    setReceiverType(
      income.receiverType ||
        "unassigned"
    );

    setReceiverPartnerId(
      String(
        income.receiverPartnerId ||
          ""
      )
    );

    setReceiverOtherName(
      income.receiverOtherName ||
        (
          income.receiverType ===
          "other"
            ? income.receiverName ||
              ""
            : ""
        )
    );

    setNotes(
      income.notes || ""
    );

    setEditingId(income.id);
    setFormOpen(true);

    setMessage(
      "✏️ أنت الآن تعدّل عملية إيراد"
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteIncome = (
    income
  ) => {
    const confirmed =
      window.confirm(
        `هل أنت متأكد من حذف إيراد ${formatNumber(
          income.amount
        )} ${
          income.currency
        } من برج ${
          income.towerName
        }؟`
      );

    if (!confirmed) return;

    setIncomes(
      incomes.filter(
        (savedIncome) =>
          String(
            savedIncome.id
          ) !==
          String(income.id)
      )
    );

    if (
      String(editingId) ===
      String(income.id)
    ) {
      closeForm();
    }

    setMessage(
      "✅ تم حذف عملية الإيراد"
    );
  };

  const filteredIncomes =
    useMemo(() => {
      const normalizedSearch =
        searchTerm
          .trim()
          .toLowerCase();

      return incomes
        .filter((income) => {
          const matchesTower =
            towerFilter === "all" ||
            String(
              income.towerId
            ) ===
              String(
                towerFilter
              );

          const incomeReceiverType =
            income.receiverType ||
            "unassigned";

          const matchesReceiver =
            receiverFilter ===
              "all" ||
            incomeReceiverType ===
              receiverFilter;

          const matchesMonth =
            !monthFilter ||
            String(
              income.date || ""
            ).startsWith(
              monthFilter
            );

          const searchableText = [
            income.towerName,
            income.source,
            income.incomeSource,
            getReceiverName(
              income
            ),
            income.notes,
            income.amount,
            income.currency,
            income.date,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          const matchesSearch =
            !normalizedSearch ||
            searchableText.includes(
              normalizedSearch
            );

          return (
            matchesTower &&
            matchesReceiver &&
            matchesMonth &&
            matchesSearch
          );
        })
        .sort((a, b) => {
          if (
            a.date === b.date
          ) {
            return (
              Number(b.id) -
              Number(a.id)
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
      towerFilter,
      receiverFilter,
      monthFilter,
      searchTerm,
      partners,
    ]);

  const filteredUSD =
    filteredIncomes
      .filter(
        (income) =>
          income.currency ===
          "USD"
      )
      .reduce(
        (total, income) =>
          total +
          Number(
            income.amount || 0
          ),
        0
      );

  const filteredSYP =
    filteredIncomes
      .filter(
        (income) =>
          income.currency ===
          "SYP"
      )
      .reduce(
        (total, income) =>
          total +
          Number(
            income.amount || 0
          ),
        0
      );

  const filteredFundCount =
    filteredIncomes.filter(
      (income) =>
        income.receiverType ===
        "towerFund"
    ).length;

  const filteredPartnerCount =
    filteredIncomes.filter(
      (income) =>
        income.receiverType ===
        "partner"
    ).length;

  const filteredUnassignedCount =
    filteredIncomes.filter(
      (income) =>
        !income.receiverType ||
        income.receiverType ===
          "unassigned"
    ).length;

  return (
    <div
      dir="rtl"
      className="income-page"
    >
      <style>
        {`
          .income-page {
            width: 100%;
            max-width: 1500px;
            margin: 0 auto;
          }

          .income-header {
            position: relative;
            overflow: hidden;

            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 18px;
            flex-wrap: wrap;

            padding: 24px;

            border:
              1px solid
              rgba(34, 197, 94, 0.2);

            border-radius:
              var(--radius-large);

            background:
              linear-gradient(
                135deg,
                rgba(15, 58, 65, 0.96),
                rgba(9, 30, 48, 0.98)
              );

            box-shadow:
              var(--shadow-card);
          }

          .income-header::after {
            content: "";
            position: absolute;

            width: 240px;
            height: 240px;

            left: -90px;
            top: -135px;

            border-radius: 50%;

            background:
              rgba(34, 197, 94, 0.13);
          }

          .income-header-content {
            position: relative;
            z-index: 1;
          }

          .income-header h1 {
            margin: 0;
            font-size: 29px;
          }

          .income-header p {
            margin: 8px 0 0;

            color:
              var(--text-secondary);
          }

          .income-add-button {
            position: relative;
            z-index: 1;

            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 9px;

            min-height: 45px;
            padding: 11px 18px;

            border:
              1px solid
              rgba(74, 222, 128, 0.42);

            border-radius: 11px;

            background:
              linear-gradient(
                135deg,
                #16a34a,
                #22c55e
              );

            color: white;
            font-size: 15px;
            font-weight: 800;
            cursor: pointer;

            box-shadow:
              0 10px 25px
              rgba(22, 163, 74, 0.24);
          }

          .income-stats-grid {
            display: grid;

            grid-template-columns:
              repeat(
                5,
                minmax(150px, 1fr)
              );

            gap: 13px;
            margin-top: 18px;
          }

          .income-stat-card {
            padding: 17px;

            border:
              1px solid
              var(--border-main);

            border-radius:
              var(--radius-medium);

            background:
              var(--bg-card);

            box-shadow:
              0 8px 24px
              rgba(0, 0, 0, 0.14);
          }

          .income-stat-top {
            display: flex;
            justify-content:
              space-between;
            align-items: center;
            gap: 10px;
          }

          .income-stat-label {
            color:
              var(--text-secondary);

            font-size: 13px;
          }

          .income-stat-icon {
            width: 39px;
            height: 39px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 11px;

            background:
              var(--income-stat-soft);

            color:
              var(--income-stat-color);
          }

          .income-stat-value {
            margin-top: 13px;

            color:
              var(--income-stat-color);

            font-size: 24px;
            font-weight: 800;
          }

          .income-stat-green {
            --income-stat-color:
              #4ade80;

            --income-stat-soft:
              rgba(34, 197, 94, 0.14);
          }

          .income-stat-blue {
            --income-stat-color:
              #60a5fa;

            --income-stat-soft:
              rgba(59, 130, 246, 0.14);
          }

          .income-stat-purple {
            --income-stat-color:
              #c084fc;

            --income-stat-soft:
              rgba(168, 85, 247, 0.14);
          }

          .income-stat-yellow {
            --income-stat-color:
              #facc15;

            --income-stat-soft:
              rgba(250, 204, 21, 0.14);
          }

          .income-stat-red {
            --income-stat-color:
              #f87171;

            --income-stat-soft:
              rgba(239, 68, 68, 0.14);
          }

          .income-message {
            margin-top: 16px;
            padding: 14px 16px;

            border-radius: 11px;

            border:
              1px solid
              var(--message-border);

            background:
              var(--message-background);

            color:
              var(--message-color);
          }

          .income-message-success {
            --message-border:
              rgba(34, 197, 94, 0.26);

            --message-background:
              rgba(34, 197, 94, 0.1);

            --message-color:
              #86efac;
          }

          .income-message-warning {
            --message-border:
              rgba(245, 158, 11, 0.28);

            --message-background:
              rgba(245, 158, 11, 0.1);

            --message-color:
              #fde68a;
          }

          .income-message-edit {
            --message-border:
              rgba(59, 130, 246, 0.28);

            --message-background:
              rgba(59, 130, 246, 0.1);

            --message-color:
              #bfdbfe;
          }

          .income-form-section {
            margin-top: 18px;
            padding: 21px;

            border:
              1px solid
              rgba(34, 197, 94, 0.2);

            border-radius:
              var(--radius-large);

            background:
              linear-gradient(
                135deg,
                rgba(13, 49, 57, 0.96),
                rgba(8, 25, 42, 0.98)
              );

            box-shadow:
              var(--shadow-card);
          }

          .income-form-header {
            display: flex;
            justify-content:
              space-between;
            align-items: center;
            gap: 15px;

            margin-bottom: 20px;
          }

          .income-form-header h2 {
            margin: 0;
            font-size: 21px;
          }

          .income-form-close {
            width: 38px;
            height: 38px;

            border:
              1px solid
              var(--border-main);

            border-radius: 10px;

            background:
              rgba(148, 163, 184, 0.08);

            color: white;
            cursor: pointer;
          }

          .income-form-grid {
            display: grid;

            grid-template-columns:
              repeat(
                2,
                minmax(220px, 1fr)
              );

            gap: 15px;
          }

          .income-form-field {
            display: flex;
            flex-direction: column;
          }

          .income-form-full {
            grid-column: 1 / -1;
          }

          .income-form-field label {
            margin-bottom: 7px;

            color:
              var(--text-secondary);

            font-size: 14px;
            font-weight: 700;
          }

          .income-form-input {
            width: 100%;
            min-height: 44px;

            padding: 10px 12px;

            border:
              1px solid
              var(--border-strong);

            border-radius: 10px;

            background:
              rgba(7, 22, 37, 0.92);

            color: white;
            font-size: 15px;
          }

          textarea.income-form-input {
            min-height: 100px;
            resize: vertical;
          }

          .receiver-options {
            display: grid;

            grid-template-columns:
              repeat(
                3,
                minmax(160px, 1fr)
              );

            gap: 10px;
          }

          .receiver-option {
            position: relative;

            display: flex;
            align-items: center;
            gap: 10px;

            min-height: 65px;
            padding: 12px;

            border:
              1px solid
              var(--border-main);

            border-radius: 11px;

            background:
              rgba(7, 22, 37, 0.7);

            cursor: pointer;
          }

          .receiver-option.active {
            border-color:
              rgba(34, 197, 94, 0.42);

            background:
              rgba(34, 197, 94, 0.11);

            box-shadow:
              0 0 0 3px
              rgba(34, 197, 94, 0.07);
          }

          .receiver-option input {
            position: absolute;
            opacity: 0;
          }

          .receiver-option-icon {
            width: 38px;
            height: 38px;

            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;

            border-radius: 10px;

            background:
              rgba(148, 163, 184, 0.08);

            font-size: 18px;
          }

          .receiver-option strong {
            display: block;
            font-size: 13px;
          }

          .receiver-option small {
            display: block;
            margin-top: 3px;

            color:
              var(--text-muted);

            font-size: 11px;
          }

          .rate-information {
            padding: 14px;

            border:
              1px solid
              var(--rate-border);

            border-radius: 11px;

            background:
              var(--rate-background);

            color:
              var(--rate-color);
          }

          .rate-found {
            --rate-border:
              rgba(59, 130, 246, 0.25);

            --rate-background:
              rgba(59, 130, 246, 0.09);

            --rate-color:
              #bfdbfe;
          }

          .rate-missing {
            --rate-border:
              rgba(245, 158, 11, 0.27);

            --rate-background:
              rgba(245, 158, 11, 0.09);

            --rate-color:
              #fde68a;
          }

          .income-form-actions {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;

            margin-top: 20px;
          }

          .income-save-button,
          .income-cancel-button {
            min-height: 44px;
            padding: 10px 18px;

            border-radius: 10px;

            color: white;
            font-size: 15px;
            font-weight: 800;
            cursor: pointer;
          }

          .income-save-button {
            border:
              1px solid
              rgba(74, 222, 128, 0.38);

            background:
              linear-gradient(
                135deg,
                #16a34a,
                #22c55e
              );
          }

          .income-cancel-button {
            border:
              1px solid
              var(--border-main);

            background:
              rgba(148, 163, 184, 0.09);
          }

          .income-list-section {
            margin-top: 18px;
            padding: 21px;

            border:
              1px solid
              var(--border-main);

            border-radius:
              var(--radius-large);

            background:
              var(--bg-card);

            box-shadow:
              var(--shadow-card);
          }

          .income-list-header {
            display: flex;
            justify-content:
              space-between;
            align-items: center;
            gap: 15px;
            flex-wrap: wrap;

            margin-bottom: 18px;
          }

          .income-list-title {
            display: flex;
            align-items: center;
            gap: 11px;
          }

          .income-list-icon {
            width: 42px;
            height: 42px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 12px;

            background:
              rgba(34, 197, 94, 0.13);

            font-size: 20px;
          }

          .income-list-title h2 {
            margin: 0;
            font-size: 20px;
          }

          .income-list-title p {
            margin: 4px 0 0;

            color:
              var(--text-muted);

            font-size: 12px;
          }

          .income-filters {
            display: flex;
            align-items: center;
            gap: 9px;
            flex-wrap: wrap;
          }

          .income-filter-input {
            min-height: 42px;
            padding: 9px 12px;

            border:
              1px solid
              var(--border-strong);

            border-radius: 10px;

            background:
              rgba(7, 22, 37, 0.9);

            color: white;
            font-size: 14px;
          }

          .income-search {
            min-width: 220px;
          }

          .all-months-button {
            min-height: 42px;
            padding: 9px 13px;

            border:
              1px solid
              var(--border-main);

            border-radius: 10px;

            background:
              rgba(148, 163, 184, 0.08);

            color:
              var(--text-main);

            cursor: pointer;
          }

          .income-cards-list {
            display: flex;
            flex-direction: column;
            gap: 11px;
          }

          .income-card {
            position: relative;
            overflow: hidden;

            display: grid;

            grid-template-columns:
              minmax(230px, 1.5fr)
              minmax(170px, 1fr)
              minmax(150px, 0.8fr)
              auto;

            align-items: center;
            gap: 15px;

            padding: 16px;

            border:
              1px solid
              var(--border-main);

            border-radius:
              var(--radius-medium);

            background:
              linear-gradient(
                135deg,
                rgba(11, 36, 48, 0.9),
                rgba(7, 22, 38, 0.92)
              );
          }

          .income-card::after {
            content: "";
            position: absolute;

            width: 90px;
            height: 90px;

            left: -40px;
            top: -45px;

            border-radius: 50%;

            background:
              rgba(34, 197, 94, 0.07);
          }

          .income-card-main {
            position: relative;
            z-index: 1;

            display: flex;
            align-items: center;
            gap: 12px;
          }

          .income-card-icon {
            width: 45px;
            height: 45px;

            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;

            border-radius: 13px;

            background:
              rgba(34, 197, 94, 0.13);

            color: #4ade80;
            font-size: 22px;
            font-weight: 800;
          }

          .income-card-main h3 {
            margin: 0;
            font-size: 16px;
          }

          .income-card-main p {
            margin: 5px 0 0;

            color:
              var(--text-muted);

            font-size: 12px;
          }

          .income-card-receiver {
            position: relative;
            z-index: 1;
          }

          .income-card-label {
            display: block;

            color:
              var(--text-muted);

            font-size: 11px;
          }

          .income-card-receiver strong {
            display: block;
            margin-top: 5px;

            font-size: 13px;
          }

          .income-receiver-badge {
            display: inline-flex;
            align-items: center;
            gap: 5px;

            margin-top: 6px;
            padding: 5px 8px;

            border:
              1px solid
              var(--badge-border);

            border-radius: 999px;

            background:
              var(--badge-background);

            color:
              var(--badge-color);

            font-size: 10px;
          }

          .receiver-towerFund {
            --badge-border:
              rgba(34, 197, 94, 0.24);

            --badge-background:
              rgba(34, 197, 94, 0.09);

            --badge-color:
              #86efac;
          }

          .receiver-partner {
            --badge-border:
              rgba(250, 204, 21, 0.24);

            --badge-background:
              rgba(250, 204, 21, 0.09);

            --badge-color:
              #fde68a;
          }

          .receiver-other {
            --badge-border:
              rgba(59, 130, 246, 0.24);

            --badge-background:
              rgba(59, 130, 246, 0.09);

            --badge-color:
              #bfdbfe;
          }

          .receiver-unassigned {
            --badge-border:
              rgba(239, 68, 68, 0.24);

            --badge-background:
              rgba(239, 68, 68, 0.09);

            --badge-color:
              #fca5a5;
          }

          .income-card-amount {
            position: relative;
            z-index: 1;

            text-align: center;
          }

          .income-card-amount strong {
            display: block;

            color: #4ade80;

            font-size: 20px;
          }

          .income-card-amount small {
            display: block;
            margin-top: 5px;

            color:
              var(--text-muted);
          }

          .income-card-actions {
            position: relative;
            z-index: 1;

            display: flex;
            gap: 7px;
          }

          .income-edit-button,
          .income-delete-button {
            min-height: 38px;
            padding: 8px 11px;

            border-radius: 9px;

            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
          }

          .income-edit-button {
            border:
              1px solid
              rgba(250, 204, 21, 0.23);

            background:
              rgba(250, 204, 21, 0.09);

            color: #fde68a;
          }

          .income-delete-button {
            border:
              1px solid
              rgba(239, 68, 68, 0.23);

            background:
              rgba(239, 68, 68, 0.09);

            color: #fca5a5;
          }

          .income-empty {
            padding: 35px 20px;

            border:
              1px dashed
              var(--border-strong);

            border-radius:
              var(--radius-medium);

            background:
              rgba(7, 22, 37, 0.5);

            text-align: center;
            color:
              var(--text-muted);
          }

          .income-empty-icon {
            margin-bottom: 10px;
            font-size: 42px;
          }

          @media (max-width: 1150px) {
            .income-stats-grid {
              grid-template-columns:
                repeat(
                  3,
                  minmax(150px, 1fr)
                );
            }

            .income-card {
              grid-template-columns:
                minmax(220px, 1.4fr)
                minmax(160px, 1fr)
                minmax(140px, 0.8fr);

              grid-template-areas:
                "main receiver amount"
                "actions actions actions";
            }

            .income-card-main {
              grid-area: main;
            }

            .income-card-receiver {
              grid-area: receiver;
            }

            .income-card-amount {
              grid-area: amount;
            }

            .income-card-actions {
              grid-area: actions;
              justify-content: flex-end;
            }
          }

          @media (max-width: 750px) {
            .income-header {
              padding: 18px;
            }

            .income-header h1 {
              font-size: 24px;
            }

            .income-add-button {
              width: 100%;
            }

            .income-stats-grid {
              grid-template-columns:
                repeat(
                  2,
                  minmax(135px, 1fr)
                );

              gap: 10px;
            }

            .income-form-section,
            .income-list-section {
              padding: 15px;
            }

            .income-form-grid {
              grid-template-columns: 1fr;
            }

            .income-form-full {
              grid-column: auto;
            }

            .receiver-options {
              grid-template-columns: 1fr;
            }

            .income-filters {
              width: 100%;
            }

            .income-filter-input,
            .all-months-button {
              width: 100%;
              min-width: 0;
            }

            .income-card {
              display: flex;
              flex-direction: column;
              align-items: stretch;
            }

            .income-card-amount {
              padding: 12px 0;

              border-top:
                1px solid
                var(--border-main);

              border-bottom:
                1px solid
                var(--border-main);

              text-align: right;
            }

            .income-card-actions {
              justify-content: stretch;
            }

            .income-edit-button,
            .income-delete-button {
              flex: 1;
            }
          }

          @media (max-width: 390px) {
            .income-stats-grid {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <section className="income-header">
        <div className="income-header-content">
          <h1>
            💰 إدارة الإيرادات
          </h1>

          <p>
            تسجيل إيرادات الأبراج وتحديد
            الشخص أو الجهة التي استلمتها
          </p>
        </div>

        <button
          type="button"
          className="income-add-button"
          onClick={openNewForm}
        >
          ＋ إضافة إيراد جديد
        </button>
      </section>

      <section className="income-stats-grid">
        <div className="income-stat-card income-stat-green">
          <div className="income-stat-top">
            <span className="income-stat-label">
              إجمالي الدولار
            </span>

            <span className="income-stat-icon">
              $
            </span>
          </div>

          <div className="income-stat-value">
            {formatNumber(
              filteredUSD
            )}{" "}
            USD
          </div>
        </div>

        <div className="income-stat-card income-stat-blue">
          <div className="income-stat-top">
            <span className="income-stat-label">
              إجمالي الليرة
            </span>

            <span className="income-stat-icon">
              SYP
            </span>
          </div>

          <div className="income-stat-value">
            {formatNumber(
              filteredSYP
            )}{" "}
            SYP
          </div>
        </div>

        <div className="income-stat-card income-stat-purple">
          <div className="income-stat-top">
            <span className="income-stat-label">
              دخل إلى الصندوق
            </span>

            <span className="income-stat-icon">
              💼
            </span>
          </div>

          <div className="income-stat-value">
            {filteredFundCount}
          </div>
        </div>

        <div className="income-stat-card income-stat-yellow">
          <div className="income-stat-top">
            <span className="income-stat-label">
              استلمه الشركاء
            </span>

            <span className="income-stat-icon">
              👤
            </span>
          </div>

          <div className="income-stat-value">
            {filteredPartnerCount}
          </div>
        </div>

        <div className="income-stat-card income-stat-red">
          <div className="income-stat-top">
            <span className="income-stat-label">
              مستلم غير محدد
            </span>

            <span className="income-stat-icon">
              !
            </span>
          </div>

          <div className="income-stat-value">
            {
              filteredUnassignedCount
            }
          </div>
        </div>
      </section>

      {message && (
        <div
          className={`income-message ${
            message.includes("⚠️")
              ? "income-message-warning"
              : message.includes("✏️")
              ? "income-message-edit"
              : "income-message-success"
          }`}
        >
          {message}
        </div>
      )}

      {formOpen && (
        <section className="income-form-section">
          <div className="income-form-header">
            <h2>
              {editingId
                ? "✏️ تعديل عملية الإيراد"
                : "➕ تسجيل إيراد جديد"}
            </h2>

            <button
              type="button"
              className="income-form-close"
              onClick={closeForm}
              aria-label="إغلاق"
            >
              ✕
            </button>
          </div>

          <div className="income-form-grid">
            <div className="income-form-field">
              <label>
                البرج *
              </label>

              <select
                value={towerId}
                onChange={(event) => {
                  setTowerId(
                    event.target.value
                  );

                  setReceiverPartnerId(
                    ""
                  );

                  setMessage("");
                }}
                className="income-form-input"
              >
                <option value="">
                  اختر البرج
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
            </div>

            <div className="income-form-field">
              <label>
                تاريخ الإيراد *
              </label>

              <input
                type="date"
                value={date}
                onChange={(event) =>
                  setDate(
                    event.target.value
                  )
                }
                className="income-form-input"
              />
            </div>

            <div className="income-form-field">
              <label>
                المبلغ *
              </label>

              <input
                type="number"
                min="0"
                step="any"
                value={amount}
                onChange={(event) => {
                  setAmount(
                    event.target.value
                  );

                  setMessage("");
                }}
                placeholder="اكتب مبلغ الإيراد"
                className="income-form-input"
              />
            </div>

            <div className="income-form-field">
              <label>
                العملة *
              </label>

              <select
                value={currency}
                onChange={(event) =>
                  setCurrency(
                    event.target.value
                  )
                }
                className="income-form-input"
              >
                <option value="USD">
                  دولار أمريكي USD
                </option>

                <option value="SYP">
                  ليرة سورية SYP
                </option>
              </select>
            </div>

            <div className="income-form-field income-form-full">
              <label>
                مصدر أو بيان الإيراد
              </label>

              <input
                type="text"
                value={source}
                onChange={(event) =>
                  setSource(
                    event.target.value
                  )
                }
                placeholder="مثال: اشتراكات شهرية، أجور خدمة، تسديد فاتورة..."
                className="income-form-input"
              />
            </div>

            <div className="income-form-field income-form-full">
              <label>
                أين أصبح مبلغ الإيراد؟ *
              </label>

              <div className="receiver-options">
                <label
                  className={`receiver-option ${
                    receiverType ===
                    "towerFund"
                      ? "active"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="receiverType"
                    value="towerFund"
                    checked={
                      receiverType ===
                      "towerFund"
                    }
                    onChange={() => {
                      setReceiverType(
                        "towerFund"
                      );

                      setReceiverPartnerId(
                        ""
                      );

                      setReceiverOtherName(
                        ""
                      );
                    }}
                  />

                  <span className="receiver-option-icon">
                    💼
                  </span>

                  <span>
                    <strong>
                      صندوق البرج
                    </strong>

                    <small>
                      دخل المبلغ مباشرة إلى الصندوق
                    </small>
                  </span>
                </label>

                <label
                  className={`receiver-option ${
                    receiverType ===
                    "partner"
                      ? "active"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="receiverType"
                    value="partner"
                    checked={
                      receiverType ===
                      "partner"
                    }
                    onChange={() => {
                      setReceiverType(
                        "partner"
                      );

                      setReceiverOtherName(
                        ""
                      );
                    }}
                  />

                  <span className="receiver-option-icon">
                    👤
                  </span>

                  <span>
                    <strong>
                      أحد الشركاء
                    </strong>

                    <small>
                      المبلغ ما زال بحوزة شريك
                    </small>
                  </span>
                </label>

                <label
                  className={`receiver-option ${
                    receiverType ===
                    "other"
                      ? "active"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="receiverType"
                    value="other"
                    checked={
                      receiverType ===
                      "other"
                    }
                    onChange={() => {
                      setReceiverType(
                        "other"
                      );

                      setReceiverPartnerId(
                        ""
                      );
                    }}
                  />

                  <span className="receiver-option-icon">
                    🏦
                  </span>

                  <span>
                    <strong>
                      شخص أو جهة أخرى
                    </strong>

                    <small>
                      موظف، محصل أو جهة خارجية
                    </small>
                  </span>
                </label>
              </div>
            </div>

            {receiverType ===
              "partner" && (
              <div className="income-form-field income-form-full">
                <label>
                  الشريك الذي استلم الإيراد *
                </label>

                <select
                  value={
                    receiverPartnerId
                  }
                  onChange={(event) =>
                    setReceiverPartnerId(
                      event.target.value
                    )
                  }
                  className="income-form-input"
                >
                  <option value="">
                    اختر الشريك
                  </option>

                  {partnersForSelectedTower.map(
                    (partner) => (
                      <option
                        key={
                          partner.id
                        }
                        value={
                          partner.id
                        }
                      >
                        {partner.name}
                      </option>
                    )
                  )}
                </select>

                {!towerId && (
                  <small
                    style={{
                      color:
                        "var(--text-muted)",
                      marginTop: 7,
                    }}
                  >
                    اختر البرج أولًا حتى تظهر قائمة شركائه.
                  </small>
                )}

                {towerId &&
                  partnersForSelectedTower.length ===
                    0 && (
                    <small
                      style={{
                        color:
                          "#fde68a",
                        marginTop: 7,
                      }}
                    >
                      لا يوجد شركاء مسجلون لهذا البرج.
                    </small>
                  )}
              </div>
            )}

            {receiverType ===
              "other" && (
              <div className="income-form-field income-form-full">
                <label>
                  اسم الشخص أو الجهة *
                </label>

                <input
                  type="text"
                  value={
                    receiverOtherName
                  }
                  onChange={(event) =>
                    setReceiverOtherName(
                      event.target.value
                    )
                  }
                  placeholder="اكتب اسم الشخص أو الجهة المستلمة"
                  className="income-form-input"
                />
              </div>
            )}

            <div className="income-form-field income-form-full">
              <label>
                سعر الصرف المحفوظ
              </label>

              {currentRate.value >
              0 ? (
                <div className="rate-information rate-found">
                  تم العثور على{" "}
                  {getRateTypeName(
                    currentRate.type
                  )}{" "}
                  بتاريخ{" "}
                  {formatDate(
                    currentRate.date
                  )}
                  :{" "}
                  <strong>
                    {formatNumber(
                      currentRate.value,
                      6
                    )}{" "}
                    SYP لكل 1 USD
                  </strong>
                </div>
              ) : (
                <div className="rate-information rate-missing">
                  لا يوجد سعر صرف محفوظ لهذا التاريخ أو قبله. يمكن حفظ العملية، لكن التحويل بين الدولار والليرة في التقارير قد يكون ناقصًا.
                </div>
              )}
            </div>

            <div className="income-form-field income-form-full">
              <label>
                ملاحظات
              </label>

              <textarea
                value={notes}
                onChange={(event) =>
                  setNotes(
                    event.target.value
                  )
                }
                placeholder="تفاصيل أو ملاحظات إضافية"
                className="income-form-input"
              />
            </div>
          </div>

          <div className="income-form-actions">
            <button
              type="button"
              className="income-save-button"
              onClick={saveIncome}
            >
              {editingId
                ? "💾 حفظ التعديلات"
                : "💾 تسجيل الإيراد"}
            </button>

            <button
              type="button"
              className="income-cancel-button"
              onClick={closeForm}
            >
              إلغاء
            </button>
          </div>
        </section>
      )}

      <section className="income-list-section">
        <div className="income-list-header">
          <div className="income-list-title">
            <div className="income-list-icon">
              💰
            </div>

            <div>
              <h2>
                سجل الإيرادات
              </h2>

              <p>
                يظهر{" "}
                {
                  filteredIncomes.length
                }{" "}
                من أصل{" "}
                {incomes.length} عملية
              </p>
            </div>
          </div>

          <div className="income-filters">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="🔍 بحث..."
              className="income-filter-input income-search"
            />

            <select
              value={towerFilter}
              onChange={(event) =>
                setTowerFilter(
                  event.target.value
                )
              }
              className="income-filter-input"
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
              value={
                receiverFilter
              }
              onChange={(event) =>
                setReceiverFilter(
                  event.target.value
                )
              }
              className="income-filter-input"
            >
              <option value="all">
                جميع المستلمين
              </option>

              <option value="towerFund">
                صندوق البرج
              </option>

              <option value="partner">
                الشركاء
              </option>

              <option value="other">
                جهة أخرى
              </option>

              <option value="unassigned">
                غير محدد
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
              className="income-filter-input"
            />

            <button
              type="button"
              className="all-months-button"
              onClick={() =>
                setMonthFilter("")
              }
            >
              كل الشهور
            </button>

            {!monthFilter && (
              <button
                type="button"
                className="all-months-button"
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

        {filteredIncomes.length ===
        0 ? (
          <div className="income-empty">
            <div className="income-empty-icon">
              💰
            </div>

            <h3>
              لا توجد إيرادات مطابقة
            </h3>

            <p>
              أضف إيرادًا جديدًا أو غيّر خيارات البحث والتصفية.
            </p>
          </div>
        ) : (
          <div className="income-cards-list">
            {filteredIncomes.map(
              (income) => {
                const savedReceiverType =
                  income.receiverType ||
                  "unassigned";

                return (
                  <article
                    key={income.id}
                    className="income-card"
                  >
                    <div className="income-card-main">
                      <div className="income-card-icon">
                        ↙
                      </div>

                      <div>
                        <h3>
                          {income.towerName ||
                            "برج غير معروف"}
                        </h3>

                        <p>
                          {formatDate(
                            income.date
                          )}

                          {income.source ||
                          income.incomeSource
                            ? ` • ${
                                income.source ||
                                income.incomeSource
                              }`
                            : ""}
                        </p>

                        {income.notes && (
                          <p>
                            {income.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="income-card-receiver">
                      <span className="income-card-label">
                        مستلم الإيراد
                      </span>

                      <strong>
                        {getReceiverName(
                          income
                        )}
                      </strong>

                      <span
                        className={`income-receiver-badge receiver-${savedReceiverType}`}
                      >
                        {
                          receiverTypeIcons[
                            savedReceiverType
                          ]
                        }{" "}
                        {receiverTypeNames[
                          savedReceiverType
                        ] ||
                          "غير محدد"}
                      </span>
                    </div>

                    <div className="income-card-amount">
                      <strong>
                        {formatNumber(
                          income.amount
                        )}{" "}
                        {income.currency}
                      </strong>

                      {Number(
                        income.exchangeRateValue ||
                          0
                      ) > 0 && (
                        <small>
                          الصرف:{" "}
                          {formatNumber(
                            income.exchangeRateValue,
                            4
                          )}
                        </small>
                      )}
                    </div>

                    <div className="income-card-actions">
                      <button
                        type="button"
                        className="income-edit-button"
                        onClick={() =>
                          editIncome(
                            income
                          )
                        }
                      >
                        ✏️ تعديل
                      </button>

                      <button
                        type="button"
                        className="income-delete-button"
                        onClick={() =>
                          deleteIncome(
                            income
                          )
                        }
                      >
                        🗑️ حذف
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

export default Income;