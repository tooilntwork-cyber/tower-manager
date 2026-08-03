import {
  useMemo,
  useState,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

function TowerDetails() {
  const { towerId } = useParams();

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

  const getCurrentMonth = () => {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(
      today.getMonth() + 1
    ).padStart(2, "0");

    return `${year}-${month}`;
  };

  const formatMonthName = (
    monthValue
  ) => {
    if (!monthValue) return "";

    const [year, month] = monthValue
      .split("-")
      .map(Number);

    return new Intl.DateTimeFormat(
      "ar-SY",
      {
        month: "long",
        year: "numeric",
      }
    ).format(
      new Date(year, month - 1, 1)
    );
  };

  const formatDate = (
    dateValue
  ) => {
    if (!dateValue) {
      return "غير محدد";
    }

    try {
      return new Date(
        `${String(dateValue).slice(
          0,
          10
        )}T00:00:00`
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

  const normalizePartnerName = (
    partnerName
  ) => {
    return String(partnerName || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[ًٌٍَُِّْـ]/g, "");
  };

  const normalizeStatus = (
    statusValue
  ) => {
    const value = String(
      statusValue || ""
    )
      .trim()
      .toLowerCase();

    if (
      [
        "working",
        "يعمل",
        "شغال",
        "عامل",
      ].includes(value)
    ) {
      return "working";
    }

    if (
      [
        "maintenance",
        "صيانة",
        "قيد الصيانة",
      ].includes(value)
    ) {
      return "maintenance";
    }

    if (
      [
        "stopped",
        "متوقف",
        "لا يعمل",
      ].includes(value)
    ) {
      return "stopped";
    }

    return "unknown";
  };

  const towers = readArray("towers");
  const incomes = readArray("incomes");
  const expenses = readArray("expenses");
  const partners = readArray("partners");

  const fundTransactions = readArray(
    "fundTransactions"
  );

  const [selectedMonth, setSelectedMonth] =
    useState(getCurrentMonth());

  const tower = towers.find(
    (savedTower) =>
      String(savedTower.id) ===
      String(towerId)
  );

  const towerIncomes = useMemo(() => {
    return incomes.filter(
      (income) =>
        String(income.towerId) ===
        String(towerId)
    );
  }, [incomes, towerId]);

  const towerExpenses = useMemo(() => {
    return expenses.filter(
      (expense) =>
        String(expense.towerId) ===
        String(towerId)
    );
  }, [expenses, towerId]);

  const towerPartners = useMemo(() => {
    return partners.filter(
      (partner) =>
        String(partner.towerId) ===
        String(towerId)
    );
  }, [partners, towerId]);

  const towerTransactions =
    useMemo(() => {
      return fundTransactions.filter(
        (transaction) =>
          String(
            transaction.towerId
          ) === String(towerId)
      );
    }, [
      fundTransactions,
      towerId,
    ]);

  const uniqueTowerPartners =
    useMemo(() => {
      const partnerMap = new Map();

      towerPartners.forEach(
        (partner) => {
          const normalizedName =
            normalizePartnerName(
              partner.name
            );

          const key =
            normalizedName ||
            String(partner.id);

          if (!partnerMap.has(key)) {
            partnerMap.set(
              key,
              partner
            );
          }
        }
      );

      return Array.from(
        partnerMap.values()
      );
    }, [towerPartners]);

  const monthIncomes =
    towerIncomes.filter((income) =>
      String(
        income.date || ""
      ).startsWith(selectedMonth)
    );

  const monthExpenses =
    towerExpenses.filter((expense) =>
      String(
        expense.date || ""
      ).startsWith(selectedMonth)
    );

  const monthTransactions =
    towerTransactions.filter(
      (transaction) =>
        String(
          transaction.date || ""
        ).startsWith(selectedMonth)
    );

  const sumCurrency = (
    items,
    currency
  ) => {
    return items
      .filter(
        (item) =>
          item.currency === currency
      )
      .reduce(
        (total, item) =>
          total +
          Number(item.amount || 0),
        0
      );
  };

  const monthIncomeUSD =
    sumCurrency(
      monthIncomes,
      "USD"
    );

  const monthIncomeSYP =
    sumCurrency(
      monthIncomes,
      "SYP"
    );

  const monthExpenseUSD =
    sumCurrency(
      monthExpenses,
      "USD"
    );

  const monthExpenseSYP =
    sumCurrency(
      monthExpenses,
      "SYP"
    );

  const monthNetUSD =
    monthIncomeUSD -
    monthExpenseUSD;

  const monthNetSYP =
    monthIncomeSYP -
    monthExpenseSYP;

  const calculateFundBalance = (
    currency
  ) => {
    const directFundIncome =
      towerIncomes
        .filter(
          (income) =>
            income.receiverType ===
              "towerFund" &&
            income.currency ===
              currency
        )
        .reduce(
          (total, income) =>
            total +
            Number(
              income.amount || 0
            ),
          0
        );

    const transactionBalance =
      towerTransactions.reduce(
        (
          total,
          transaction
        ) => {
          if (
            transaction.currency !==
            currency
          ) {
            return total;
          }

          const amount = Number(
            transaction.amount || 0
          );

          return transaction.direction ===
            "in"
            ? total + amount
            : total - amount;
        },
        0
      );

    const fundExpenses =
      towerExpenses
        .filter(
          (expense) =>
            expense.payerType ===
              "towerFund" &&
            expense.currency ===
              currency
        )
        .reduce(
          (total, expense) =>
            total +
            Number(
              expense.amount || 0
            ),
          0
        );

    return (
      directFundIncome +
      transactionBalance -
      fundExpenses
    );
  };

  const fundBalanceUSD =
    calculateFundBalance("USD");

  const fundBalanceSYP =
    calculateFundBalance("SYP");

  const partnerHeldIncome = (
    partnerId,
    currency
  ) => {
    const received =
      towerIncomes
        .filter(
          (income) =>
            income.receiverType ===
              "partner" &&
            String(
              income.receiverPartnerId
            ) ===
              String(partnerId) &&
            income.currency ===
              currency
        )
        .reduce(
          (total, income) =>
            total +
            Number(
              income.amount || 0
            ),
          0
        );

    const remitted =
      towerTransactions
        .filter(
          (transaction) =>
            transaction.type ===
              "incomeRemittance" &&
            String(
              transaction.partnerId
            ) ===
              String(partnerId) &&
            transaction.currency ===
              currency
        )
        .reduce(
          (
            total,
            transaction
          ) =>
            total +
            Number(
              transaction.amount || 0
            ),
          0
        );

    return received - remitted;
  };

  const latestActivities =
    useMemo(() => {
      const incomeActivities =
        towerIncomes.map(
          (income) => ({
            id:
              `income-${income.id}`,

            originalId:
              income.id,

            type: "income",

            title: "إيراد",

            date: income.date,

            amount: Number(
              income.amount || 0
            ),

            currency:
              income.currency ||
              "USD",

            description:
              income.receiverName
                ? `استلمه: ${income.receiverName}`
                : income.notes ||
                  "إيراد للبرج",
          })
        );

      const expenseActivities =
        towerExpenses.map(
          (expense) => ({
            id:
              `expense-${expense.id}`,

            originalId:
              expense.id,

            type: "expense",

            title:
              expense.category ||
              "مصروف",

            date: expense.date,

            amount: Number(
              expense.amount || 0
            ),

            currency:
              expense.currency ||
              "USD",

            description:
              expense.paidByName
                ? `دفعه: ${expense.paidByName}`
                : expense.notes ||
                  "مصروف للبرج",
          })
        );

      const transactionActivities =
        towerTransactions.map(
          (transaction) => ({
            id:
              `fund-${transaction.id}`,

            originalId:
              transaction.id,

            type:
              transaction.direction ===
              "in"
                ? "fundIn"
                : "fundOut",

            title:
              transaction.typeName ||
              "حركة صندوق",

            date:
              transaction.date,

            amount: Number(
              transaction.amount || 0
            ),

            currency:
              transaction.currency ||
              "USD",

            description:
              transaction.partnerName
                ? `الشريك: ${transaction.partnerName}`
                : transaction.notes ||
                  "حركة صندوق",
          })
        );

      return [
        ...incomeActivities,
        ...expenseActivities,
        ...transactionActivities,
      ]
        .sort((a, b) => {
          if (a.date === b.date) {
            return (
              Number(
                b.originalId
              ) -
              Number(
                a.originalId
              )
            );
          }

          return String(
            b.date || ""
          ).localeCompare(
            String(a.date || "")
          );
        })
        .slice(0, 10);
    }, [
      towerIncomes,
      towerExpenses,
      towerTransactions,
    ]);

  const statusDetails = {
    working: {
      label: "يعمل",
      icon: "✓",
      className:
        "details-status-working",
    },

    maintenance: {
      label: "قيد الصيانة",
      icon: "🔧",
      className:
        "details-status-maintenance",
    },

    stopped: {
      label: "متوقف",
      icon: "!",
      className:
        "details-status-stopped",
    },

    unknown: {
      label: "غير محدد",
      icon: "?",
      className:
        "details-status-unknown",
    },
  };

  const getActivityDetails = (
    type
  ) => {
    if (type === "income") {
      return {
        icon: "↙",
        className:
          "details-activity-income",
      };
    }

    if (type === "expense") {
      return {
        icon: "↗",
        className:
          "details-activity-expense",
      };
    }

    if (type === "fundIn") {
      return {
        icon: "+",
        className:
          "details-activity-fund-in",
      };
    }

    return {
      icon: "−",
      className:
        "details-activity-fund-out",
    };
  };

  if (!tower) {
    return (
      <div
        dir="rtl"
        style={{
          maxWidth: 900,
          margin: "40px auto",
          padding: 30,
          borderRadius: 16,
          background:
            "var(--bg-card)",
          border:
            "1px solid var(--border-main)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 50,
          }}
        >
          🗼
        </div>

        <h1>
          البرج غير موجود
        </h1>

        <p
          style={{
            color:
              "var(--text-secondary)",
          }}
        >
          ربما تم حذف البرج أو تغيّر
          رقمه.
        </p>

        <Link
          to="/towers"
          style={{
            display:
              "inline-block",
            marginTop: 15,
            padding:
              "11px 20px",
            borderRadius: 10,
            background: "#2563eb",
            color: "white",
            textDecoration: "none",
          }}
        >
          العودة إلى الأبراج
        </Link>
      </div>
    );
  }

  const normalizedStatus =
    normalizeStatus(tower.status);

  const currentStatus =
    statusDetails[
      normalizedStatus
    ];

  const totalOperations =
    towerIncomes.length +
    towerExpenses.length +
    towerTransactions.length;

  return (
    <div
      dir="rtl"
      className="tower-details-page"
    >
      <style>
        {`
          .tower-details-page {
            width: 100%;
            max-width: 1500px;
            margin: 0 auto;
          }

          .details-header {
            position: relative;
            overflow: hidden;
            padding: 24px;
            border: 1px solid rgba(59, 130, 246, 0.2);
            border-radius: var(--radius-large);
            background:
              linear-gradient(
                135deg,
                rgba(22, 45, 76, 0.98),
                rgba(9, 26, 47, 0.98)
              );
            box-shadow: var(--shadow-card);
          }

          .details-header::after {
            content: "";
            position: absolute;
            width: 260px;
            height: 260px;
            left: -100px;
            top: -145px;
            border-radius: 50%;
            background: rgba(59, 130, 246, 0.14);
          }

          .details-header-top {
            position: relative;
            z-index: 1;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 20px;
            flex-wrap: wrap;
          }

          .details-title-section {
            display: flex;
            align-items: center;
            gap: 15px;
          }

          .details-tower-icon {
            width: 58px;
            height: 58px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            border-radius: 17px;
            background:
              linear-gradient(
                135deg,
                #2563eb,
                #38bdf8
              );
            font-size: 28px;
            box-shadow:
              0 12px 28px
              rgba(37, 99, 235, 0.28);
          }

          .details-title-section h1 {
            margin: 0;
            font-size: 28px;
          }

          .details-title-section p {
            margin: 6px 0 0;
            color: var(--text-secondary);
          }

          .details-header-actions {
            display: flex;
            gap: 9px;
            flex-wrap: wrap;
          }

          .details-header-link {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 42px;
            padding: 9px 14px;
            border: 1px solid var(--border-main);
            border-radius: 10px;
            background: rgba(148, 163, 184, 0.08);
            color: white;
            text-decoration: none;
            font-size: 14px;
            font-weight: 700;
          }

          .details-header-link-primary {
            border-color: rgba(59, 130, 246, 0.3);
            background: rgba(59, 130, 246, 0.14);
            color: #bfdbfe;
          }

          .details-info-grid {
            position: relative;
            z-index: 1;
            display: grid;
            grid-template-columns:
              repeat(
                4,
                minmax(170px, 1fr)
              );
            gap: 12px;
            margin-top: 22px;
          }

          .details-info-card {
            padding: 14px;
            border: 1px solid var(--border-main);
            border-radius: 12px;
            background: rgba(8, 20, 37, 0.46);
          }

          .details-info-label {
            color: var(--text-muted);
            font-size: 12px;
          }

          .details-info-value {
            margin-top: 7px;
            font-size: 15px;
            font-weight: 700;
          }

          .details-status {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 8px 11px;
            border-radius: 999px;
            border: 1px solid var(--status-border);
            background: var(--status-background);
            color: var(--status-color);
            font-size: 13px;
            font-weight: 800;
          }

          .details-status-working {
            --status-border:
              rgba(34, 197, 94, 0.27);
            --status-background:
              rgba(34, 197, 94, 0.11);
            --status-color: #86efac;
          }

          .details-status-maintenance {
            --status-border:
              rgba(250, 204, 21, 0.27);
            --status-background:
              rgba(250, 204, 21, 0.11);
            --status-color: #fde68a;
          }

          .details-status-stopped {
            --status-border:
              rgba(239, 68, 68, 0.27);
            --status-background:
              rgba(239, 68, 68, 0.11);
            --status-color: #fca5a5;
          }

          .details-status-unknown {
            --status-border:
              rgba(168, 85, 247, 0.27);
            --status-background:
              rgba(168, 85, 247, 0.11);
            --status-color: #d8b4fe;
          }

          .details-stats-grid {
            display: grid;
            grid-template-columns:
              repeat(
                4,
                minmax(170px, 1fr)
              );
            gap: 13px;
            margin-top: 18px;
          }

          .details-stat-card {
            padding: 17px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-medium);
            background: var(--bg-card);
            box-shadow:
              0 8px 24px
              rgba(0, 0, 0, 0.14);
          }

          .details-stat-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
          }

          .details-stat-label {
            color: var(--text-secondary);
            font-size: 13px;
          }

          .details-stat-icon {
            width: 39px;
            height: 39px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 11px;
            background: var(--stat-soft);
            color: var(--stat-color);
          }

          .details-stat-value {
            margin-top: 13px;
            color: var(--stat-color);
            font-size: 25px;
            font-weight: 800;
          }

          .details-stat-blue {
            --stat-color: #60a5fa;
            --stat-soft:
              rgba(59, 130, 246, 0.14);
          }

          .details-stat-green {
            --stat-color: #4ade80;
            --stat-soft:
              rgba(34, 197, 94, 0.14);
          }

          .details-stat-red {
            --stat-color: #f87171;
            --stat-soft:
              rgba(239, 68, 68, 0.14);
          }

          .details-stat-purple {
            --stat-color: #c084fc;
            --stat-soft:
              rgba(168, 85, 247, 0.14);
          }

          .details-section {
            margin-top: 18px;
            padding: 21px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-large);
            background: var(--bg-card);
            box-shadow: var(--shadow-card);
          }

          .details-section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            flex-wrap: wrap;
            margin-bottom: 18px;
          }

          .details-section-title {
            display: flex;
            align-items: center;
            gap: 11px;
          }

          .details-section-icon {
            width: 42px;
            height: 42px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            background: var(--primary-soft);
            font-size: 20px;
          }

          .details-section-title h2 {
            margin: 0;
            font-size: 20px;
          }

          .details-section-title p {
            margin: 4px 0 0;
            color: var(--text-muted);
            font-size: 12px;
          }

          .details-month-input {
            min-height: 42px;
            padding: 9px 12px;
            border: 1px solid var(--border-strong);
            border-radius: 10px;
            background: rgba(8, 22, 39, 0.9);
            color: white;
            font-size: 14px;
          }

          .details-money-grid {
            display: grid;
            grid-template-columns:
              repeat(
                3,
                minmax(190px, 1fr)
              );
            gap: 13px;
          }

          .details-money-card {
            padding: 17px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-medium);
            background: rgba(8, 23, 41, 0.72);
          }

          .details-money-card span {
            color: var(--text-secondary);
            font-size: 13px;
          }

          .details-money-value {
            margin-top: 13px;
            font-size: 22px;
            font-weight: 800;
          }

          .details-success {
            color: #4ade80;
          }

          .details-danger {
            color: #f87171;
          }

          .details-warning {
            color: #facc15;
          }

          .details-info {
            color: #60a5fa;
          }

          .details-fund-grid {
            display: grid;
            grid-template-columns:
              repeat(
                2,
                minmax(230px, 1fr)
              );
            gap: 13px;
          }

          .details-fund-card {
            position: relative;
            overflow: hidden;
            padding: 20px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-medium);
            background:
              linear-gradient(
                135deg,
                rgba(16, 38, 65, 0.94),
                rgba(8, 23, 41, 0.94)
              );
          }

          .details-fund-card h3 {
            margin: 0;
            color: var(--text-secondary);
            font-size: 15px;
          }

          .details-fund-value {
            margin-top: 15px;
            font-size: 28px;
            font-weight: 800;
          }

          .details-partners-grid {
            display: grid;
            grid-template-columns:
              repeat(
                auto-fit,
                minmax(270px, 1fr)
              );
            gap: 13px;
          }

          .details-partner-card {
            padding: 17px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-medium);
            background: rgba(8, 23, 41, 0.72);
          }

          .details-partner-header {
            display: flex;
            align-items: center;
            gap: 11px;
          }

          .details-partner-avatar {
            width: 43px;
            height: 43px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 13px;
            background: rgba(168, 85, 247, 0.14);
            font-size: 20px;
          }

          .details-partner-header h3 {
            margin: 0;
          }

          .details-partner-header p {
            margin: 4px 0 0;
            color: var(--text-muted);
            font-size: 12px;
          }

          .details-partner-line {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            padding: 11px 0;
            border-top: 1px solid var(--border-main);
            color: var(--text-secondary);
          }

          .details-partner-first-line {
            margin-top: 14px;
          }

          .details-partner-line strong {
            text-align: left;
          }

          .details-activities {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .details-activity-card {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            padding: 14px;
            border: 1px solid var(--border-main);
            border-radius: 12px;
            background: rgba(8, 23, 41, 0.7);
          }

          .details-activity-main {
            display: flex;
            align-items: center;
            gap: 12px;
          }

          .details-activity-icon {
            width: 43px;
            height: 43px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            border-radius: 12px;
            font-size: 20px;
            font-weight: 800;
          }

          .details-activity-income
          .details-activity-icon {
            color: #4ade80;
            background:
              rgba(34, 197, 94, 0.14);
          }

          .details-activity-expense
          .details-activity-icon {
            color: #f87171;
            background:
              rgba(239, 68, 68, 0.14);
          }

          .details-activity-fund-in
          .details-activity-icon {
            color: #60a5fa;
            background:
              rgba(59, 130, 246, 0.14);
          }

          .details-activity-fund-out
          .details-activity-icon {
            color: #facc15;
            background:
              rgba(250, 204, 21, 0.14);
          }

          .details-activity-text h3 {
            margin: 0;
            font-size: 15px;
          }

          .details-activity-text p {
            margin: 4px 0 0;
            color: var(--text-muted);
            font-size: 12px;
          }

          .details-activity-amount {
            flex-shrink: 0;
            font-size: 17px;
            font-weight: 800;
          }

          .details-activity-income
          .details-activity-amount {
            color: #4ade80;
          }

          .details-activity-expense
          .details-activity-amount {
            color: #f87171;
          }

          .details-activity-fund-in
          .details-activity-amount {
            color: #60a5fa;
          }

          .details-activity-fund-out
          .details-activity-amount {
            color: #facc15;
          }

          .details-empty {
            padding: 28px;
            border: 1px dashed var(--border-strong);
            border-radius: var(--radius-medium);
            background: rgba(8, 22, 39, 0.46);
            color: var(--text-muted);
            text-align: center;
          }

          .details-notes {
            padding: 17px;
            border: 1px solid var(--border-main);
            border-radius: 12px;
            background: rgba(8, 23, 41, 0.7);
            color: var(--text-secondary);
          }

          @media (max-width: 1100px) {
            .details-info-grid,
            .details-stats-grid {
              grid-template-columns:
                repeat(
                  2,
                  minmax(180px, 1fr)
                );
            }
          }

          @media (max-width: 850px) {
            .details-money-grid {
              grid-template-columns:
                repeat(
                  2,
                  minmax(180px, 1fr)
                );
            }
          }

          @media (max-width: 650px) {
            .details-header,
            .details-section {
              padding: 16px;
            }

            .details-title-section {
              align-items: flex-start;
            }

            .details-title-section h1 {
              font-size: 23px;
            }

            .details-header-actions {
              width: 100%;
            }

            .details-header-link {
              flex: 1;
            }

            .details-info-grid,
            .details-stats-grid,
            .details-money-grid,
            .details-fund-grid {
              grid-template-columns: 1fr;
            }

            .details-month-input {
              width: 100%;
            }

            .details-activity-card {
              align-items: flex-start;
            }

            .details-activity-main {
              align-items: flex-start;
            }

            .details-activity-amount {
              font-size: 14px;
            }
          }
        `}
      </style>

      <section className="details-header">
        <div className="details-header-top">
          <div className="details-title-section">
            <div className="details-tower-icon">
              🗼
            </div>

            <div>
              <h1>{tower.name}</h1>

              <p>
                {tower.code
                  ? `رمز البرج: ${tower.code}`
                  : "لا يوجد رمز مسجل للبرج"}
              </p>
            </div>
          </div>

          <div className="details-header-actions">
            <Link
              to="/towers"
              className="details-header-link"
            >
              ← العودة إلى الأبراج
            </Link>

            <Link
              to="/income"
              className="details-header-link details-header-link-primary"
            >
              إضافة إيراد
            </Link>

            <Link
              to="/expenses"
              className="details-header-link details-header-link-primary"
            >
              إضافة مصروف
            </Link>
          </div>
        </div>

        <div className="details-info-grid">
          <div className="details-info-card">
            <div className="details-info-label">
              حالة البرج
            </div>

            <div className="details-info-value">
              <span
                className={`details-status ${currentStatus.className}`}
              >
                {currentStatus.icon}{" "}
                {currentStatus.label}
              </span>
            </div>
          </div>

          <div className="details-info-card">
            <div className="details-info-label">
              الموقع
            </div>

            <div className="details-info-value">
              {tower.location ||
                tower.address ||
                "غير محدد"}
            </div>
          </div>

          <div className="details-info-card">
            <div className="details-info-label">
              المسؤول
            </div>

            <div className="details-info-value">
              {tower.managerName ||
                tower.manager ||
                "غير محدد"}
            </div>
          </div>

          <div className="details-info-card">
            <div className="details-info-label">
              رقم الهاتف
            </div>

            <div
              className="details-info-value"
              dir="ltr"
            >
              {tower.phone ||
                "غير محدد"}
            </div>
          </div>
        </div>
      </section>

      <section className="details-stats-grid">
        <div className="details-stat-card details-stat-blue">
          <div className="details-stat-header">
            <span className="details-stat-label">
              إجمالي الحركات
            </span>

            <span className="details-stat-icon">
              📊
            </span>
          </div>

          <div className="details-stat-value">
            {totalOperations}
          </div>
        </div>

        <div className="details-stat-card details-stat-green">
          <div className="details-stat-header">
            <span className="details-stat-label">
              عمليات الإيراد
            </span>

            <span className="details-stat-icon">
              ↙
            </span>
          </div>

          <div className="details-stat-value">
            {towerIncomes.length}
          </div>
        </div>

        <div className="details-stat-card details-stat-red">
          <div className="details-stat-header">
            <span className="details-stat-label">
              عمليات المصروف
            </span>

            <span className="details-stat-icon">
              ↗
            </span>
          </div>

          <div className="details-stat-value">
            {towerExpenses.length}
          </div>
        </div>

        <div className="details-stat-card details-stat-purple">
          <div className="details-stat-header">
            <span className="details-stat-label">
              عدد الشركاء
            </span>

            <span className="details-stat-icon">
              👥
            </span>
          </div>

          <div className="details-stat-value">
            {uniqueTowerPartners.length}
          </div>
        </div>
      </section>

      <section className="details-section">
        <div className="details-section-header">
          <div className="details-section-title">
            <div className="details-section-icon">
              📅
            </div>

            <div>
              <h2>
                ملخص{" "}
                {formatMonthName(
                  selectedMonth
                )}
              </h2>

              <p>
                الإيرادات والمصروفات الخاصة
                بهذا البرج
              </p>
            </div>
          </div>

          <input
            type="month"
            value={selectedMonth}
            onChange={(event) => {
              if (event.target.value) {
                setSelectedMonth(
                  event.target.value
                );
              }
            }}
            className="details-month-input"
          />
        </div>

        <div className="details-money-grid">
          <div className="details-money-card">
            <span>
              إيرادات الدولار
            </span>

            <div className="details-money-value details-success">
              {formatNumber(
                monthIncomeUSD
              )}{" "}
              USD
            </div>
          </div>

          <div className="details-money-card">
            <span>
              مصروفات الدولار
            </span>

            <div className="details-money-value details-danger">
              {formatNumber(
                monthExpenseUSD
              )}{" "}
              USD
            </div>
          </div>

          <div className="details-money-card">
            <span>
              صافي الدولار
            </span>

            <div
              className={`details-money-value ${
                monthNetUSD >= 0
                  ? "details-success"
                  : "details-danger"
              }`}
            >
              {formatNumber(
                monthNetUSD
              )}{" "}
              USD
            </div>
          </div>

          <div className="details-money-card">
            <span>
              إيرادات الليرة
            </span>

            <div className="details-money-value details-success">
              {formatNumber(
                monthIncomeSYP
              )}{" "}
              SYP
            </div>
          </div>

          <div className="details-money-card">
            <span>
              مصروفات الليرة
            </span>

            <div className="details-money-value details-danger">
              {formatNumber(
                monthExpenseSYP
              )}{" "}
              SYP
            </div>
          </div>

          <div className="details-money-card">
            <span>
              صافي الليرة
            </span>

            <div
              className={`details-money-value ${
                monthNetSYP >= 0
                  ? "details-success"
                  : "details-danger"
              }`}
            >
              {formatNumber(
                monthNetSYP
              )}{" "}
              SYP
            </div>
          </div>
        </div>
      </section>

      <section className="details-section">
        <div className="details-section-header">
          <div className="details-section-title">
            <div className="details-section-icon">
              🏦
            </div>

            <div>
              <h2>
                رصيد صندوق البرج
              </h2>

              <p>
                الرصيد التراكمي حتى الآن
              </p>
            </div>
          </div>
        </div>

        <div className="details-fund-grid">
          <div className="details-fund-card">
            <h3>
              رصيد الدولار
            </h3>

            <div
              className={`details-fund-value ${
                fundBalanceUSD >= 0
                  ? "details-success"
                  : "details-danger"
              }`}
            >
              {formatNumber(
                fundBalanceUSD
              )}{" "}
              USD
            </div>
          </div>

          <div className="details-fund-card">
            <h3>
              رصيد الليرة السورية
            </h3>

            <div
              className={`details-fund-value ${
                fundBalanceSYP >= 0
                  ? "details-success"
                  : "details-danger"
              }`}
            >
              {formatNumber(
                fundBalanceSYP
              )}{" "}
              SYP
            </div>
          </div>
        </div>
      </section>

      <section className="details-section">
        <div className="details-section-header">
          <div className="details-section-title">
            <div className="details-section-icon">
              👥
            </div>

            <div>
              <h2>
                شركاء البرج
              </h2>

              <p>
                الشركاء وحصصهم والإيرادات
                الموجودة بحوزتهم
              </p>
            </div>
          </div>

          <Link
            to="/partners"
            className="details-header-link"
          >
            إدارة الشركاء
          </Link>
        </div>

        {uniqueTowerPartners.length ===
        0 ? (
          <div className="details-empty">
            لا يوجد شركاء مسجلون لهذا البرج.
          </div>
        ) : (
          <div className="details-partners-grid">
            {uniqueTowerPartners.map(
              (partner) => {
                const ownership =
                  partner.ownershipPercentage ??
                  partner.percentage ??
                  partner.sharePercentage ??
                  partner.ownership ??
                  partner.share ??
                  0;

                const heldUSD =
                  partnerHeldIncome(
                    partner.id,
                    "USD"
                  );

                const heldSYP =
                  partnerHeldIncome(
                    partner.id,
                    "SYP"
                  );

                return (
                  <div
                    key={partner.id}
                    className="details-partner-card"
                  >
                    <div className="details-partner-header">
                      <div className="details-partner-avatar">
                        👤
                      </div>

                      <div>
                        <h3>
                          {partner.name}
                        </h3>

                        <p>
                          {partner.phone ||
                            "لا يوجد رقم هاتف"}
                        </p>
                      </div>
                    </div>

                    <div className="details-partner-line details-partner-first-line">
                      <span>
                        نسبة الملكية
                      </span>

                      <strong>
                        {Number(
                          ownership || 0
                        ) > 1
                          ? `${formatNumber(
                              ownership,
                              4
                            )}%`
                          : `${formatNumber(
                              Number(
                                ownership ||
                                  0
                              ) * 100,
                              4
                            )}%`}
                      </strong>
                    </div>

                    <div className="details-partner-line">
                      <span>
                        إيرادات بحوزته
                      </span>

                      <strong className="details-warning">
                        {formatNumber(
                          heldUSD
                        )}{" "}
                        USD
                        <br />
                        {formatNumber(
                          heldSYP
                        )}{" "}
                        SYP
                      </strong>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
      </section>

      {tower.notes && (
        <section className="details-section">
          <div className="details-section-header">
            <div className="details-section-title">
              <div className="details-section-icon">
                📝
              </div>

              <div>
                <h2>
                  ملاحظات البرج
                </h2>

                <p>
                  المعلومات الإضافية المسجلة
                </p>
              </div>
            </div>
          </div>

          <div className="details-notes">
            {tower.notes}
          </div>
        </section>
      )}

      <section className="details-section">
        <div className="details-section-header">
          <div className="details-section-title">
            <div className="details-section-icon">
              🕒
            </div>

            <div>
              <h2>
                آخر الحركات المالية
              </h2>

              <p>
                أحدث عمليات البرج
              </p>
            </div>
          </div>
        </div>

        {latestActivities.length ===
        0 ? (
          <div className="details-empty">
            لا يوجد حركات مالية مسجلة لهذا
            البرج.
          </div>
        ) : (
          <div className="details-activities">
            {latestActivities.map(
              (activity) => {
                const activityDetails =
                  getActivityDetails(
                    activity.type
                  );

                return (
                  <div
                    key={activity.id}
                    className={`details-activity-card ${activityDetails.className}`}
                  >
                    <div className="details-activity-main">
                      <div className="details-activity-icon">
                        {activityDetails.icon}
                      </div>

                      <div className="details-activity-text">
                        <h3>
                          {activity.title}
                        </h3>

                        <p>
                          {formatDate(
                            activity.date
                          )}
                        </p>

                        <p>
                          {
                            activity.description
                          }
                        </p>
                      </div>
                    </div>

                    <div className="details-activity-amount">
                      {formatNumber(
                        activity.amount
                      )}{" "}
                      {activity.currency}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default TowerDetails;