import {
  useMemo,
  useState,
} from "react";

function Dashboard() {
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

  const formatDisplayDate = (
    dateValue
  ) => {
    if (!dateValue) return "غير محدد";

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
  const incomes = readArray("incomes");
  const expenses = readArray("expenses");
  const partners = readArray("partners");

  const fundTransactions = readArray(
    "fundTransactions"
  );

  /*
    توحيد أسماء الشركاء:
    محمد حسن، محمد   حسن، مُحمد حسن...
    يُحسبون كشخص واحد إذا كان الاسم نفسه.
  */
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

  const uniquePartnersCount =
    useMemo(() => {
      const uniqueNames = new Set(
        partners
          .map((partner) =>
            normalizePartnerName(
              partner.name
            )
          )
          .filter(Boolean)
      );

      return uniqueNames.size;
    }, [partners]);

  const [selectedMonth, setSelectedMonth] =
    useState(getCurrentMonth());

  const [
    selectedTowerId,
    setSelectedTowerId,
  ] = useState("all");

  const selectedTowerName =
    selectedTowerId === "all"
      ? "جميع الأبراج"
      : towers.find(
          (tower) =>
            String(tower.id) ===
            String(selectedTowerId)
        )?.name || "برج غير معروف";

  const isCurrentMonth =
    selectedMonth === getCurrentMonth();

  const matchesSelectedTower = (
    item
  ) => {
    return (
      selectedTowerId === "all" ||
      String(item.towerId) ===
        String(selectedTowerId)
    );
  };

  const changeMonth = (
    difference
  ) => {
    const [year, month] =
      selectedMonth
        .split("-")
        .map(Number);

    const changedDate = new Date(
      year,
      month - 1 + difference,
      1
    );

    const changedYear =
      changedDate.getFullYear();

    const changedMonth = String(
      changedDate.getMonth() + 1
    ).padStart(2, "0");

    setSelectedMonth(
      `${changedYear}-${changedMonth}`
    );
  };

  const sumItems = (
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

  const getTowerStatus = (tower) => {
    return String(
      tower.status || ""
    )
      .trim()
      .toLowerCase();
  };

  const workingTowers =
    towers.filter((tower) =>
      [
        "working",
        "يعمل",
        "شغال",
        "عامل",
      ].includes(
        getTowerStatus(tower)
      )
    ).length;

  const maintenanceTowers =
    towers.filter((tower) =>
      [
        "maintenance",
        "صيانة",
        "قيد الصيانة",
      ].includes(
        getTowerStatus(tower)
      )
    ).length;

  const stoppedTowers =
    towers.filter((tower) =>
      [
        "stopped",
        "متوقف",
        "لا يعمل",
      ].includes(
        getTowerStatus(tower)
      )
    ).length;

  const selectedMonthIncomes =
    useMemo(() => {
      return incomes.filter(
        (income) =>
          String(
            income.date || ""
          ).startsWith(
            selectedMonth
          ) &&
          matchesSelectedTower(
            income
          )
      );
    }, [
      incomes,
      selectedMonth,
      selectedTowerId,
    ]);

  const selectedMonthExpenses =
    useMemo(() => {
      return expenses.filter(
        (expense) =>
          String(
            expense.date || ""
          ).startsWith(
            selectedMonth
          ) &&
          matchesSelectedTower(
            expense
          )
      );
    }, [
      expenses,
      selectedMonth,
      selectedTowerId,
    ]);

  const selectedMonthTransactions =
    useMemo(() => {
      return fundTransactions.filter(
        (transaction) =>
          String(
            transaction.date || ""
          ).startsWith(
            selectedMonth
          ) &&
          matchesSelectedTower(
            transaction
          )
      );
    }, [
      fundTransactions,
      selectedMonth,
      selectedTowerId,
    ]);

  const incomeUSD = sumItems(
    selectedMonthIncomes,
    "USD"
  );

  const incomeSYP = sumItems(
    selectedMonthIncomes,
    "SYP"
  );

  const expenseUSD = sumItems(
    selectedMonthExpenses,
    "USD"
  );

  const expenseSYP = sumItems(
    selectedMonthExpenses,
    "SYP"
  );

  const netUSD =
    incomeUSD - expenseUSD;

  const netSYP =
    incomeSYP - expenseSYP;

  const directFundIncomes =
    selectedMonthIncomes.filter(
      (income) =>
        income.receiverType ===
        "towerFund"
    );

  const partnerReceivedIncomes =
    selectedMonthIncomes.filter(
      (income) =>
        income.receiverType ===
        "partner"
    );

  const otherReceivedIncomes =
    selectedMonthIncomes.filter(
      (income) =>
        income.receiverType ===
        "other"
    );

  const unassignedIncomes =
    selectedMonthIncomes.filter(
      (income) =>
        !income.receiverType ||
        income.receiverType ===
          "unassigned"
    );

  const directFundIncomeUSD =
    sumItems(
      directFundIncomes,
      "USD"
    );

  const directFundIncomeSYP =
    sumItems(
      directFundIncomes,
      "SYP"
    );

  const partnerIncomeUSD =
    sumItems(
      partnerReceivedIncomes,
      "USD"
    );

  const partnerIncomeSYP =
    sumItems(
      partnerReceivedIncomes,
      "SYP"
    );

  const otherIncomeUSD =
    sumItems(
      otherReceivedIncomes,
      "USD"
    );

  const otherIncomeSYP =
    sumItems(
      otherReceivedIncomes,
      "SYP"
    );

  const unassignedIncomeUSD =
    sumItems(
      unassignedIncomes,
      "USD"
    );

  const unassignedIncomeSYP =
    sumItems(
      unassignedIncomes,
      "SYP"
    );

  const monthFundIn =
    selectedMonthTransactions.filter(
      (transaction) =>
        transaction.direction ===
        "in"
    );

  const monthFundOut =
    selectedMonthTransactions.filter(
      (transaction) =>
        transaction.direction ===
        "out"
    );

  const monthFundInUSD =
    sumItems(monthFundIn, "USD");

  const monthFundInSYP =
    sumItems(monthFundIn, "SYP");

  const monthFundOutUSD =
    sumItems(monthFundOut, "USD");

  const monthFundOutSYP =
    sumItems(monthFundOut, "SYP");

  const fundPaidExpenses =
    selectedMonthExpenses.filter(
      (expense) =>
        expense.payerType ===
        "towerFund"
    );

  const fundExpenseUSD =
    sumItems(
      fundPaidExpenses,
      "USD"
    );

  const fundExpenseSYP =
    sumItems(
      fundPaidExpenses,
      "SYP"
    );

  const fundMovementUSD =
    directFundIncomeUSD +
    monthFundInUSD -
    monthFundOutUSD -
    fundExpenseUSD;

  const fundMovementSYP =
    directFundIncomeSYP +
    monthFundInSYP -
    monthFundOutSYP -
    fundExpenseSYP;

  const allOldUnassignedIncomes =
    incomes.filter(
      (income) =>
        !income.receiverType ||
        income.receiverType ===
          "unassigned"
    );

  const calculateTowerFundBalance = (
    towerId,
    currency
  ) => {
    const towerDirectIncome =
      incomes
        .filter(
          (income) =>
            String(
              income.towerId
            ) ===
              String(towerId) &&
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

    const towerTransactions =
      fundTransactions
        .filter(
          (transaction) =>
            String(
              transaction.towerId
            ) ===
              String(towerId) &&
            transaction.currency ===
              currency
        )
        .reduce(
          (
            total,
            transaction
          ) => {
            const transactionAmount =
              Number(
                transaction.amount || 0
              );

            return transaction.direction ===
              "in"
              ? total +
                  transactionAmount
              : total -
                  transactionAmount;
          },
          0
        );

    const towerFundExpenses =
      expenses
        .filter(
          (expense) =>
            String(
              expense.towerId
            ) ===
              String(towerId) &&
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
      towerDirectIncome +
      towerTransactions -
      towerFundExpenses
    );
  };

  const towerBalances =
    towers.map((tower) => ({
      ...tower,

      balanceUSD:
        calculateTowerFundBalance(
          tower.id,
          "USD"
        ),

      balanceSYP:
        calculateTowerFundBalance(
          tower.id,
          "SYP"
        ),
    }));

  const visibleTowerBalances =
    selectedTowerId === "all"
      ? towerBalances
      : towerBalances.filter(
          (tower) =>
            String(tower.id) ===
            String(selectedTowerId)
        );

  const negativeBalanceTowers =
    towerBalances.filter(
      (tower) =>
        tower.balanceUSD < 0 ||
        tower.balanceSYP < 0
    );

  const getPartnerAccount = (
    partner,
    currency
  ) => {
    const partnerTowerId =
      String(partner.towerId);

    const reimbursableExpenses =
      expenses
        .filter(
          (expense) =>
            String(
              expense.towerId
            ) ===
              partnerTowerId &&
            expense.payerType ===
              "partner" &&
            String(
              expense.payerPartnerId
            ) ===
              String(partner.id) &&
            expense.paymentTreatment ===
              "reimbursable" &&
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

    const partnerTransactions =
      fundTransactions.filter(
        (transaction) =>
          String(
            transaction.towerId
          ) ===
            partnerTowerId &&
          String(
            transaction.partnerId
          ) ===
            String(partner.id) &&
          transaction.currency ===
            currency
      );

    const sumTransactionType = (
      type
    ) => {
      return partnerTransactions
        .filter(
          (transaction) =>
            transaction.type === type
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
    };

    const receivedIncome =
      incomes
        .filter(
          (income) =>
            String(
              income.towerId
            ) ===
              partnerTowerId &&
            income.receiverType ===
              "partner" &&
            String(
              income.receiverPartnerId
            ) ===
              String(partner.id) &&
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

    const partnerDeposits =
      sumTransactionType(
        "partnerDeposit"
      );

    const reimbursements =
      sumTransactionType(
        "reimbursement"
      );

    const remittedIncome =
      sumTransactionType(
        "incomeRemittance"
      );

    const advances =
      sumTransactionType(
        "advance"
      );

    const repaidAdvances =
      sumTransactionType(
        "repayAdvance"
      );

    const profitAdvances =
      sumTransactionType(
        "profitAdvance"
      );

    return {
      due:
        reimbursableExpenses +
        partnerDeposits -
        reimbursements,

      heldIncome:
        receivedIncome -
        remittedIncome,

      advance:
        advances -
        repaidAdvances,

      profitAdvance:
        profitAdvances,
    };
  };

  const partnerAccounts =
    partners
      .filter(
        (partner) =>
          selectedTowerId ===
            "all" ||
          String(
            partner.towerId
          ) ===
            String(
              selectedTowerId
            )
      )
      .map((partner) => {
        const usdAccount =
          getPartnerAccount(
            partner,
            "USD"
          );

        const sypAccount =
          getPartnerAccount(
            partner,
            "SYP"
          );

        return {
          ...partner,

          dueUSD:
            usdAccount.due,

          dueSYP:
            sypAccount.due,

          heldIncomeUSD:
            usdAccount.heldIncome,

          heldIncomeSYP:
            sypAccount.heldIncome,

          advanceUSD:
            usdAccount.advance,

          advanceSYP:
            sypAccount.advance,

          profitAdvanceUSD:
            usdAccount.profitAdvance,

          profitAdvanceSYP:
            sypAccount.profitAdvance,
        };
      })
      .filter(
        (partner) =>
          partner.dueUSD !== 0 ||
          partner.dueSYP !== 0 ||
          partner.heldIncomeUSD !==
            0 ||
          partner.heldIncomeSYP !==
            0 ||
          partner.advanceUSD !== 0 ||
          partner.advanceSYP !== 0 ||
          partner.profitAdvanceUSD !==
            0 ||
          partner.profitAdvanceSYP !==
            0
      );

  const latestActivities =
    useMemo(() => {
      const incomeActivities =
        incomes.map((income) => ({
          id: `income-${income.id}`,

          originalId: income.id,

          towerId:
            income.towerId,

          type: "income",

          title: "إيراد",

          towerName:
            income.towerName ||
            "برج غير معروف",

          amount: Number(
            income.amount || 0
          ),

          currency:
            income.currency || "USD",

          date: income.date,

          details:
            income.receiverName
              ? `استلمه: ${income.receiverName}`
              : income.notes || "",
        }));

      const expenseActivities =
        expenses.map((expense) => ({
          id: `expense-${expense.id}`,

          originalId: expense.id,

          towerId:
            expense.towerId,

          type: "expense",

          title:
            expense.category ||
            "مصروف",

          towerName:
            expense.towerName ||
            "برج غير معروف",

          amount: Number(
            expense.amount || 0
          ),

          currency:
            expense.currency ||
            "USD",

          date: expense.date,

          details:
            expense.paidByName
              ? `دفعه: ${expense.paidByName}`
              : expense.notes || "",
        }));

      const fundActivities =
        fundTransactions.map(
          (transaction) => ({
            id:
              `fund-${transaction.id}`,

            originalId:
              transaction.id,

            towerId:
              transaction.towerId,

            type:
              transaction.direction ===
              "in"
                ? "fundIn"
                : "fundOut",

            title:
              transaction.typeName ||
              "حركة صندوق",

            towerName:
              transaction.towerName ||
              "برج غير معروف",

            amount: Number(
              transaction.amount || 0
            ),

            currency:
              transaction.currency ||
              "USD",

            date:
              transaction.date,

            details:
              transaction.partnerName
                ? `الشريك: ${transaction.partnerName}`
                : transaction.notes ||
                  "",
          })
        );

      return [
        ...incomeActivities,
        ...expenseActivities,
        ...fundActivities,
      ]
        .filter(
          (activity) =>
            selectedTowerId ===
              "all" ||
            String(
              activity.towerId
            ) ===
              String(
                selectedTowerId
              )
        )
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
        .slice(0, 8);
    }, [
      incomes,
      expenses,
      fundTransactions,
      selectedTowerId,
    ]);

  const getActivityAppearance = (
    type
  ) => {
    if (type === "income") {
      return {
        icon: "↙",
        label: "إيراد",
        className:
          "activity-success",
      };
    }

    if (type === "expense") {
      return {
        icon: "↗",
        label: "مصروف",
        className:
          "activity-danger",
      };
    }

    if (type === "fundIn") {
      return {
        icon: "+",
        label: "دخول صندوق",
        className:
          "activity-info",
      };
    }

    return {
      icon: "−",
      label: "خروج صندوق",
      className:
        "activity-warning",
    };
  };

  const monthlyOperationCount =
    selectedMonthIncomes.length +
    selectedMonthExpenses.length +
    selectedMonthTransactions.length;

  return (
    <div
      dir="rtl"
      className="dashboard-page"
    >
      <style>
        {`
          .dashboard-page {
            width: 100%;
            max-width: 1500px;
            margin: 0 auto;
          }

          .dashboard-hero {
            position: relative;
            overflow: hidden;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 20px;
            flex-wrap: wrap;
            padding: 25px;
            margin-bottom: 20px;
            border: 1px solid rgba(59, 130, 246, 0.18);
            border-radius: var(--radius-large);
            background:
              linear-gradient(
                135deg,
                rgba(22, 45, 76, 0.96),
                rgba(10, 28, 50, 0.96)
              );
            box-shadow: var(--shadow-card);
          }

          .dashboard-hero::after {
            content: "";
            position: absolute;
            width: 230px;
            height: 230px;
            left: -80px;
            top: -110px;
            border-radius: 50%;
            background: rgba(59, 130, 246, 0.14);
            filter: blur(8px);
          }

          .dashboard-hero-content {
            position: relative;
            z-index: 1;
          }

          .dashboard-hero h1 {
            margin: 0;
            font-size: 29px;
          }

          .dashboard-hero p {
            margin: 8px 0 0;
            color: var(--text-secondary);
          }

          .dashboard-date-box {
            position: relative;
            z-index: 1;
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 16px;
            border: 1px solid var(--border-main);
            border-radius: 13px;
            background: rgba(8, 17, 32, 0.45);
          }

          .dashboard-date-icon {
            width: 42px;
            height: 42px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            background: rgba(59, 130, 246, 0.15);
            font-size: 20px;
          }

          .dashboard-date-box small {
            color: var(--text-muted);
          }

          .dashboard-date-box strong {
            display: block;
            margin-top: 3px;
          }

          .stats-grid {
            display: grid;
            grid-template-columns:
              repeat(
                5,
                minmax(150px, 1fr)
              );
            gap: 14px;
          }

          .stat-card {
            position: relative;
            overflow: hidden;
            min-height: 135px;
            padding: 18px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-medium);
            background: var(--bg-card);
            box-shadow:
              0 8px 24px
              rgba(0, 0, 0, 0.14);
          }

          .stat-card::after {
            content: "";
            position: absolute;
            width: 75px;
            height: 75px;
            left: -22px;
            bottom: -30px;
            border-radius: 50%;
            background: var(--stat-soft);
          }

          .stat-card-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
          }

          .stat-icon {
            width: 43px;
            height: 43px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            background: var(--stat-soft);
            color: var(--stat-color);
            font-size: 20px;
          }

          .stat-label {
            color: var(--text-secondary);
            font-size: 14px;
          }

          .stat-value {
            position: relative;
            z-index: 1;
            margin: 18px 0 0;
            color: var(--stat-color);
            font-size: 28px;
            font-weight: 800;
          }

          .stat-blue {
            --stat-color: #60a5fa;
            --stat-soft:
              rgba(59, 130, 246, 0.14);
          }

          .stat-green {
            --stat-color: #4ade80;
            --stat-soft:
              rgba(34, 197, 94, 0.14);
          }

          .stat-yellow {
            --stat-color: #facc15;
            --stat-soft:
              rgba(250, 204, 21, 0.14);
          }

          .stat-red {
            --stat-color: #f87171;
            --stat-soft:
              rgba(239, 68, 68, 0.14);
          }

          .stat-purple {
            --stat-color: #c084fc;
            --stat-soft:
              rgba(168, 85, 247, 0.14);
          }

          .dashboard-alert {
            display: flex;
            align-items: flex-start;
            gap: 14px;
            margin-top: 20px;
            padding: 17px;
            border: 1px solid rgba(245, 158, 11, 0.3);
            border-radius: var(--radius-medium);
            background:
              linear-gradient(
                135deg,
                rgba(120, 53, 15, 0.42),
                rgba(69, 26, 3, 0.32)
              );
          }

          .dashboard-alert-icon {
            width: 43px;
            height: 43px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            border-radius: 12px;
            background: rgba(245, 158, 11, 0.16);
            color: #fbbf24;
            font-size: 21px;
          }

          .dashboard-alert h3 {
            margin: 0;
            color: #fde68a;
          }

          .dashboard-alert p {
            margin: 6px 0 0;
            color: #e8c991;
            font-size: 14px;
          }

          .dashboard-section {
            margin-top: 20px;
            padding: 21px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-large);
            background: var(--bg-card);
            box-shadow: var(--shadow-card);
          }

          .section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            flex-wrap: wrap;
            margin-bottom: 18px;
          }

          .section-title-row {
            display: flex;
            align-items: center;
            gap: 12px;
          }

          .section-icon {
            width: 43px;
            height: 43px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            background: var(--primary-soft);
            color: #60a5fa;
            font-size: 20px;
          }

          .section-header h2 {
            margin: 0;
            font-size: 20px;
          }

          .section-header p {
            margin: 4px 0 0;
            color: var(--text-muted);
            font-size: 13px;
          }

          .section-count {
            padding: 7px 11px;
            border: 1px solid var(--border-main);
            border-radius: 999px;
            background: rgba(148, 163, 184, 0.07);
            color: var(--text-secondary);
            font-size: 12px;
          }

          .dashboard-filters {
            display: flex;
            align-items: center;
            gap: 9px;
            flex-wrap: wrap;
          }

          .dashboard-filter {
            min-height: 42px;
            padding: 9px 12px;
            border-radius: 10px;
            border: 1px solid var(--border-strong);
            background: rgba(10, 25, 44, 0.92);
            color: white;
            font-size: 14px;
          }

          .month-nav-button {
            min-height: 42px;
            padding: 9px 13px;
            border: 1px solid var(--border-main);
            border-radius: 10px;
            background: rgba(148, 163, 184, 0.08);
            color: var(--text-main);
            cursor: pointer;
          }

          .current-month-button {
            background: var(--primary-soft);
            color: #93c5fd;
            border-color: rgba(59, 130, 246, 0.25);
          }

          .current-month-button:disabled {
            cursor: not-allowed;
          }

          .money-grid {
            display: grid;
            grid-template-columns:
              repeat(
                3,
                minmax(190px, 1fr)
              );
            gap: 13px;
          }

          .money-card {
            padding: 17px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-medium);
            background: rgba(9, 24, 43, 0.74);
          }

          .money-card-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
          }

          .money-card-title {
            color: var(--text-secondary);
            font-size: 14px;
          }

          .money-card-icon {
            width: 35px;
            height: 35px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 10px;
            background: rgba(148, 163, 184, 0.08);
            font-size: 17px;
          }

          .money-card-value {
            margin: 15px 0 0;
            font-size: 22px;
            font-weight: 800;
          }

          .money-card-subtitle {
            margin: 6px 0 0;
            color: var(--text-muted);
            font-size: 12px;
          }

          .value-success {
            color: #4ade80;
          }

          .value-danger {
            color: #f87171;
          }

          .value-warning {
            color: #facc15;
          }

          .value-info {
            color: #60a5fa;
          }

          .dual-money-grid {
            display: grid;
            grid-template-columns:
              repeat(
                4,
                minmax(190px, 1fr)
              );
            gap: 13px;
          }

          .dual-money-card {
            padding: 17px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-medium);
            background: rgba(9, 24, 43, 0.74);
          }

          .dual-money-card h3 {
            margin: 0;
            font-size: 15px;
          }

          .dual-money-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            margin-top: 14px;
            padding-top: 12px;
            border-top: 1px solid var(--border-main);
          }

          .currency-label {
            color: var(--text-muted);
            font-size: 12px;
          }

          .dual-money-row strong {
            font-size: 16px;
          }

          .empty-state {
            padding: 25px;
            border: 1px dashed var(--border-strong);
            border-radius: var(--radius-medium);
            background: rgba(10, 24, 42, 0.45);
            text-align: center;
            color: var(--text-muted);
          }

          .negative-alert {
            margin-top: 20px;
            padding: 20px;
            border: 1px solid rgba(239, 68, 68, 0.26);
            border-radius: var(--radius-large);
            background: rgba(127, 29, 29, 0.25);
          }

          .negative-alert h2 {
            margin-top: 0;
            color: #fecaca;
          }

          .negative-grid {
            display: grid;
            grid-template-columns:
              repeat(
                auto-fit,
                minmax(220px, 1fr)
              );
            gap: 12px;
          }

          .negative-card {
            padding: 14px;
            border: 1px solid rgba(239, 68, 68, 0.23);
            border-radius: 12px;
            background: rgba(127, 29, 29, 0.28);
          }

          .negative-card h3 {
            margin-top: 0;
          }

          .tower-balance-grid {
            display: grid;
            grid-template-columns:
              repeat(
                auto-fit,
                minmax(240px, 1fr)
              );
            gap: 13px;
          }

          .tower-balance-card {
            position: relative;
            overflow: hidden;
            padding: 18px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-medium);
            background:
              linear-gradient(
                135deg,
                rgba(18, 39, 66, 0.92),
                rgba(10, 25, 44, 0.92)
              );
          }

          .tower-balance-card h3 {
            margin: 0 0 17px;
          }

          .tower-balance-line {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            padding: 10px 0;
            border-top: 1px solid var(--border-main);
          }

          .partner-grid {
            display: grid;
            grid-template-columns:
              repeat(
                auto-fit,
                minmax(280px, 1fr)
              );
            gap: 13px;
          }

          .partner-card {
            padding: 18px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-medium);
            background: rgba(9, 24, 43, 0.76);
          }

          .partner-name {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 14px;
          }

          .partner-avatar {
            width: 42px;
            height: 42px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 13px;
            background: rgba(168, 85, 247, 0.14);
            font-size: 20px;
          }

          .partner-name h3 {
            margin: 0;
          }

          .partner-line {
            display: flex;
            justify-content: space-between;
            gap: 14px;
            padding: 11px 0;
            border-top: 1px solid var(--border-main);
            color: var(--text-secondary);
          }

          .partner-line strong {
            color: var(--text-main);
            text-align: left;
          }

          .activities-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .activity-card {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            padding: 14px;
            border: 1px solid var(--border-main);
            border-radius: 12px;
            background: rgba(9, 24, 43, 0.72);
          }

          .activity-main {
            display: flex;
            align-items: center;
            gap: 12px;
          }

          .activity-icon {
            width: 43px;
            height: 43px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            border-radius: 12px;
            font-size: 21px;
            font-weight: 800;
          }

          .activity-success .activity-icon {
            background: rgba(34, 197, 94, 0.14);
            color: #4ade80;
          }

          .activity-danger .activity-icon {
            background: rgba(239, 68, 68, 0.14);
            color: #f87171;
          }

          .activity-info .activity-icon {
            background: rgba(59, 130, 246, 0.14);
            color: #60a5fa;
          }

          .activity-warning .activity-icon {
            background: rgba(245, 158, 11, 0.14);
            color: #fbbf24;
          }

          .activity-text h3 {
            margin: 0;
            font-size: 15px;
          }

          .activity-text p {
            margin: 4px 0 0;
            color: var(--text-muted);
            font-size: 12px;
            line-height: 1.5;
          }

          .activity-amount {
            flex-shrink: 0;
            font-size: 17px;
            font-weight: 800;
          }

          .activity-success .activity-amount {
            color: #4ade80;
          }

          .activity-danger .activity-amount {
            color: #f87171;
          }

          .activity-info .activity-amount {
            color: #60a5fa;
          }

          .activity-warning .activity-amount {
            color: #fbbf24;
          }

          @media (max-width: 1200px) {
            .stats-grid {
              grid-template-columns:
                repeat(
                  3,
                  minmax(160px, 1fr)
                );
            }

            .dual-money-grid {
              grid-template-columns:
                repeat(
                  2,
                  minmax(200px, 1fr)
                );
            }
          }

          @media (max-width: 900px) {
            .money-grid {
              grid-template-columns:
                repeat(
                  2,
                  minmax(180px, 1fr)
                );
            }
          }

          @media (max-width: 650px) {
            .dashboard-hero {
              padding: 18px;
            }

            .dashboard-hero h1 {
              font-size: 23px;
            }

            .dashboard-date-box {
              width: 100%;
            }

            .stats-grid {
              grid-template-columns:
                repeat(
                  2,
                  minmax(135px, 1fr)
                );
              gap: 10px;
            }

            .stat-card {
              min-height: 120px;
              padding: 14px;
            }

            .stat-value {
              font-size: 24px;
            }

            .dashboard-section {
              padding: 15px;
            }

            .dashboard-filters {
              width: 100%;
            }

            .dashboard-filter,
            .month-nav-button {
              flex: 1 1 145px;
              width: 100%;
            }

            .money-grid,
            .dual-money-grid {
              grid-template-columns: 1fr;
            }

            .activity-card {
              align-items: flex-start;
            }

            .activity-main {
              align-items: flex-start;
            }

            .activity-amount {
              font-size: 15px;
            }
          }

          @media (max-width: 390px) {
            .stats-grid {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <section className="dashboard-hero">
        <div className="dashboard-hero-content">
          <h1>
            🏠 لوحة التحكم
          </h1>

          <p>
            نظرة شاملة على الوضع المالي
            والتشغيلي للأبراج
          </p>
        </div>

        <div className="dashboard-date-box">
          <div className="dashboard-date-icon">
            📅
          </div>

          <div>
            <small>تاريخ اليوم</small>

            <strong>
              {formatDisplayDate(
                getToday()
              )}
            </strong>
          </div>
        </div>
      </section>

      <section className="stats-grid">
        <div className="stat-card stat-blue">
          <div className="stat-card-top">
            <span className="stat-label">
              عدد الأبراج
            </span>

            <span className="stat-icon">
              🗼
            </span>
          </div>

          <div className="stat-value">
            {towers.length}
          </div>
        </div>

        <div className="stat-card stat-green">
          <div className="stat-card-top">
            <span className="stat-label">
              الأبراج العاملة
            </span>

            <span className="stat-icon">
              ✓
            </span>
          </div>

          <div className="stat-value">
            {workingTowers}
          </div>
        </div>

        <div className="stat-card stat-yellow">
          <div className="stat-card-top">
            <span className="stat-label">
              قيد الصيانة
            </span>

            <span className="stat-icon">
              🔧
            </span>
          </div>

          <div className="stat-value">
            {maintenanceTowers}
          </div>
        </div>

        <div className="stat-card stat-red">
          <div className="stat-card-top">
            <span className="stat-label">
              الأبراج المتوقفة
            </span>

            <span className="stat-icon">
              !
            </span>
          </div>

          <div className="stat-value">
            {stoppedTowers}
          </div>
        </div>

        <div className="stat-card stat-purple">
          <div className="stat-card-top">
            <span className="stat-label">
              عدد الشركاء
            </span>

            <span className="stat-icon">
              👥
            </span>
          </div>

          <div className="stat-value">
            {uniquePartnersCount}
          </div>
        </div>
      </section>

      {allOldUnassignedIncomes.length >
        0 && (
        <section className="dashboard-alert">
          <div className="dashboard-alert-icon">
            ⚠
          </div>

          <div>
            <h3>
              إيرادات قديمة تحتاج تحديد
              المستلم
            </h3>

            <p>
              يوجد{" "}
              <strong>
                {
                  allOldUnassignedIncomes.length
                }
              </strong>{" "}
              عملية إيراد لم يتم تحديد هل
              دخلت إلى صندوق البرج أو
              استلمها أحد الشركاء.
            </p>

            <p>
              افتح صفحة الإيرادات وعدّل
              العمليات القديمة حتى تصبح
              أرصدة الصندوق دقيقة.
            </p>
          </div>
        </section>
      )}

      <section className="dashboard-section">
        <div className="section-header">
          <div className="section-title-row">
            <div className="section-icon">
              📊
            </div>

            <div>
              <h2>
                ملخص{" "}
                {formatMonthName(
                  selectedMonth
                )}
              </h2>

              <p>
                {selectedTowerName}
              </p>
            </div>
          </div>

          <div className="dashboard-filters">
            <select
              value={selectedTowerId}
              onChange={(event) =>
                setSelectedTowerId(
                  event.target.value
                )
              }
              className="dashboard-filter"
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

            <button
              type="button"
              onClick={() =>
                changeMonth(-1)
              }
              className="month-nav-button"
            >
              الشهر السابق
            </button>

            <input
              type="month"
              value={selectedMonth}
              onChange={(event) => {
                if (
                  event.target.value
                ) {
                  setSelectedMonth(
                    event.target.value
                  );
                }
              }}
              className="dashboard-filter"
            />

            <button
              type="button"
              onClick={() =>
                changeMonth(1)
              }
              className="month-nav-button"
            >
              الشهر التالي
            </button>

            <button
              type="button"
              disabled={isCurrentMonth}
              onClick={() =>
                setSelectedMonth(
                  getCurrentMonth()
                )
              }
              className="month-nav-button current-month-button"
            >
              الشهر الحالي
            </button>
          </div>
        </div>

        <div
          style={{
            marginBottom: 14,
          }}
        >
          <span className="section-count">
            {monthlyOperationCount} حركة
            مالية خلال الشهر
          </span>
        </div>

        <div className="money-grid">
          <div className="money-card">
            <div className="money-card-header">
              <span className="money-card-title">
                إيرادات الدولار
              </span>

              <span className="money-card-icon">
                ↙
              </span>
            </div>

            <div className="money-card-value value-success">
              {formatNumber(incomeUSD)} USD
            </div>

            <p className="money-card-subtitle">
              {
                selectedMonthIncomes.filter(
                  (income) =>
                    income.currency ===
                    "USD"
                ).length
              }{" "}
              عملية إيراد
            </p>
          </div>

          <div className="money-card">
            <div className="money-card-header">
              <span className="money-card-title">
                مصروفات الدولار
              </span>

              <span className="money-card-icon">
                ↗
              </span>
            </div>

            <div className="money-card-value value-danger">
              {formatNumber(
                expenseUSD
              )}{" "}
              USD
            </div>

            <p className="money-card-subtitle">
              {
                selectedMonthExpenses.filter(
                  (expense) =>
                    expense.currency ===
                    "USD"
                ).length
              }{" "}
              عملية مصروف
            </p>
          </div>

          <div className="money-card">
            <div className="money-card-header">
              <span className="money-card-title">
                صافي الدولار
              </span>

              <span className="money-card-icon">
                =
              </span>
            </div>

            <div
              className={`money-card-value ${
                netUSD >= 0
                  ? "value-success"
                  : "value-danger"
              }`}
            >
              {formatNumber(netUSD)} USD
            </div>

            <p className="money-card-subtitle">
              الإيرادات ناقص المصروفات
            </p>
          </div>

          <div className="money-card">
            <div className="money-card-header">
              <span className="money-card-title">
                إيرادات الليرة
              </span>

              <span className="money-card-icon">
                ↙
              </span>
            </div>

            <div className="money-card-value value-success">
              {formatNumber(incomeSYP)} SYP
            </div>

            <p className="money-card-subtitle">
              {
                selectedMonthIncomes.filter(
                  (income) =>
                    income.currency ===
                    "SYP"
                ).length
              }{" "}
              عملية إيراد
            </p>
          </div>

          <div className="money-card">
            <div className="money-card-header">
              <span className="money-card-title">
                مصروفات الليرة
              </span>

              <span className="money-card-icon">
                ↗
              </span>
            </div>

            <div className="money-card-value value-danger">
              {formatNumber(
                expenseSYP
              )}{" "}
              SYP
            </div>

            <p className="money-card-subtitle">
              {
                selectedMonthExpenses.filter(
                  (expense) =>
                    expense.currency ===
                    "SYP"
                ).length
              }{" "}
              عملية مصروف
            </p>
          </div>

          <div className="money-card">
            <div className="money-card-header">
              <span className="money-card-title">
                صافي الليرة
              </span>

              <span className="money-card-icon">
                =
              </span>
            </div>

            <div
              className={`money-card-value ${
                netSYP >= 0
                  ? "value-success"
                  : "value-danger"
              }`}
            >
              {formatNumber(netSYP)} SYP
            </div>

            <p className="money-card-subtitle">
              الإيرادات ناقص المصروفات
            </p>
          </div>
        </div>

        {selectedMonthIncomes.length ===
          0 &&
          selectedMonthExpenses.length ===
            0 &&
          selectedMonthTransactions.length ===
            0 && (
            <div
              className="empty-state"
              style={{
                marginTop: 15,
              }}
            >
              لا توجد حركات مالية مسجلة
              ضمن هذا الشهر والبرج.
            </div>
          )}
      </section>

      <section className="dashboard-section">
        <div className="section-header">
          <div className="section-title-row">
            <div className="section-icon">
              📥
            </div>

            <div>
              <h2>
                مكان إيرادات الشهر
              </h2>

              <p>
                توزيع الإيرادات حسب مكان
                استلامها
              </p>
            </div>
          </div>
        </div>

        <div className="dual-money-grid">
          <div className="dual-money-card">
            <h3>
              💼 دخل إلى الصندوق
            </h3>

            <div className="dual-money-row">
              <span className="currency-label">
                الدولار
              </span>

              <strong className="value-success">
                {formatNumber(
                  directFundIncomeUSD
                )}{" "}
                USD
              </strong>
            </div>

            <div className="dual-money-row">
              <span className="currency-label">
                الليرة
              </span>

              <strong className="value-success">
                {formatNumber(
                  directFundIncomeSYP
                )}{" "}
                SYP
              </strong>
            </div>
          </div>

          <div className="dual-money-card">
            <h3>
              👤 استلمه الشركاء
            </h3>

            <div className="dual-money-row">
              <span className="currency-label">
                الدولار
              </span>

              <strong className="value-warning">
                {formatNumber(
                  partnerIncomeUSD
                )}{" "}
                USD
              </strong>
            </div>

            <div className="dual-money-row">
              <span className="currency-label">
                الليرة
              </span>

              <strong className="value-warning">
                {formatNumber(
                  partnerIncomeSYP
                )}{" "}
                SYP
              </strong>
            </div>
          </div>

          <div className="dual-money-card">
            <h3>
              🏦 استلمته جهة أخرى
            </h3>

            <div className="dual-money-row">
              <span className="currency-label">
                الدولار
              </span>

              <strong className="value-info">
                {formatNumber(
                  otherIncomeUSD
                )}{" "}
                USD
              </strong>
            </div>

            <div className="dual-money-row">
              <span className="currency-label">
                الليرة
              </span>

              <strong className="value-info">
                {formatNumber(
                  otherIncomeSYP
                )}{" "}
                SYP
              </strong>
            </div>
          </div>

          <div className="dual-money-card">
            <h3>
              ⚠ مستلم غير محدد
            </h3>

            <div className="dual-money-row">
              <span className="currency-label">
                الدولار
              </span>

              <strong className="value-danger">
                {formatNumber(
                  unassignedIncomeUSD
                )}{" "}
                USD
              </strong>
            </div>

            <div className="dual-money-row">
              <span className="currency-label">
                الليرة
              </span>

              <strong className="value-danger">
                {formatNumber(
                  unassignedIncomeSYP
                )}{" "}
                SYP
              </strong>
            </div>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-header">
          <div className="section-title-row">
            <div className="section-icon">
              💼
            </div>

            <div>
              <h2>
                حركة الصندوق الشهرية
              </h2>

              <p>
                {formatMonthName(
                  selectedMonth
                )}{" "}
                — {selectedTowerName}
              </p>
            </div>
          </div>
        </div>

        <div className="dual-money-grid">
          <div className="dual-money-card">
            <h3>
              ➕ حركات داخلة
            </h3>

            <div className="dual-money-row">
              <span className="currency-label">
                الدولار
              </span>

              <strong className="value-success">
                {formatNumber(
                  monthFundInUSD
                )}{" "}
                USD
              </strong>
            </div>

            <div className="dual-money-row">
              <span className="currency-label">
                الليرة
              </span>

              <strong className="value-success">
                {formatNumber(
                  monthFundInSYP
                )}{" "}
                SYP
              </strong>
            </div>
          </div>

          <div className="dual-money-card">
            <h3>
              ➖ حركات خارجة
            </h3>

            <div className="dual-money-row">
              <span className="currency-label">
                الدولار
              </span>

              <strong className="value-danger">
                {formatNumber(
                  monthFundOutUSD
                )}{" "}
                USD
              </strong>
            </div>

            <div className="dual-money-row">
              <span className="currency-label">
                الليرة
              </span>

              <strong className="value-danger">
                {formatNumber(
                  monthFundOutSYP
                )}{" "}
                SYP
              </strong>
            </div>
          </div>

          <div className="dual-money-card">
            <h3>
              💸 مصروفات الصندوق
            </h3>

            <div className="dual-money-row">
              <span className="currency-label">
                الدولار
              </span>

              <strong className="value-danger">
                {formatNumber(
                  fundExpenseUSD
                )}{" "}
                USD
              </strong>
            </div>

            <div className="dual-money-row">
              <span className="currency-label">
                الليرة
              </span>

              <strong className="value-danger">
                {formatNumber(
                  fundExpenseSYP
                )}{" "}
                SYP
              </strong>
            </div>
          </div>

          <div className="dual-money-card">
            <h3>
              📊 صافي حركة الصندوق
            </h3>

            <div className="dual-money-row">
              <span className="currency-label">
                الدولار
              </span>

              <strong
                className={
                  fundMovementUSD >= 0
                    ? "value-success"
                    : "value-danger"
                }
              >
                {formatNumber(
                  fundMovementUSD
                )}{" "}
                USD
              </strong>
            </div>

            <div className="dual-money-row">
              <span className="currency-label">
                الليرة
              </span>

              <strong
                className={
                  fundMovementSYP >= 0
                    ? "value-success"
                    : "value-danger"
                }
              >
                {formatNumber(
                  fundMovementSYP
                )}{" "}
                SYP
              </strong>
            </div>
          </div>
        </div>
      </section>

      {negativeBalanceTowers.length >
        0 && (
        <section className="negative-alert">
          <h2>
            ⚠ تنبيهات أرصدة الصندوق
          </h2>

          <div className="negative-grid">
            {negativeBalanceTowers.map(
              (tower) => (
                <div
                  key={tower.id}
                  className="negative-card"
                >
                  <h3>
                    🗼 {tower.name}
                  </h3>

                  <p>
                    الدولار:{" "}
                    <strong>
                      {formatNumber(
                        tower.balanceUSD
                      )}{" "}
                      USD
                    </strong>
                  </p>

                  <p>
                    الليرة:{" "}
                    <strong>
                      {formatNumber(
                        tower.balanceSYP
                      )}{" "}
                      SYP
                    </strong>
                  </p>
                </div>
              )
            )}
          </div>
        </section>
      )}

      <section className="dashboard-section">
        <div className="section-header">
          <div className="section-title-row">
            <div className="section-icon">
              🏦
            </div>

            <div>
              <h2>
                أرصدة صناديق الأبراج
              </h2>

              <p>
                الأرصدة التراكمية الحالية
              </p>
            </div>
          </div>

          <span className="section-count">
            {visibleTowerBalances.length} برج
          </span>
        </div>

        {visibleTowerBalances.length ===
        0 ? (
          <div className="empty-state">
            لا يوجد أبراج مسجلة.
          </div>
        ) : (
          <div className="tower-balance-grid">
            {visibleTowerBalances.map(
              (tower) => (
                <div
                  key={tower.id}
                  className="tower-balance-card"
                >
                  <h3>
                    🗼 {tower.name}
                  </h3>

                  <div className="tower-balance-line">
                    <span>
                      رصيد الدولار
                    </span>

                    <strong
                      className={
                        tower.balanceUSD >=
                        0
                          ? "value-success"
                          : "value-danger"
                      }
                    >
                      {formatNumber(
                        tower.balanceUSD
                      )}{" "}
                      USD
                    </strong>
                  </div>

                  <div className="tower-balance-line">
                    <span>
                      رصيد الليرة
                    </span>

                    <strong
                      className={
                        tower.balanceSYP >=
                        0
                          ? "value-success"
                          : "value-danger"
                      }
                    >
                      {formatNumber(
                        tower.balanceSYP
                      )}{" "}
                      SYP
                    </strong>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <div className="section-header">
          <div className="section-title-row">
            <div className="section-icon">
              👥
            </div>

            <div>
              <h2>
                حسابات الشركاء
              </h2>

              <p>
                {selectedTowerName}
              </p>
            </div>
          </div>

          <span className="section-count">
            {partnerAccounts.length} حساب
            نشط
          </span>
        </div>

        {partnerAccounts.length === 0 ? (
          <div className="empty-state">
            لا توجد مستحقات أو سلف أو
            إيرادات بحوزة الشركاء.
          </div>
        ) : (
          <div className="partner-grid">
            {partnerAccounts.map(
              (partner) => (
                <div
                  key={partner.id}
                  className="partner-card"
                >
                  <div className="partner-name">
                    <div className="partner-avatar">
                      👤
                    </div>

                    <div>
                      <h3>
                        {partner.name}
                      </h3>
                    </div>
                  </div>

                  <div className="partner-line">
                    <span>
                      مستحق له
                    </span>

                    <strong>
                      {formatNumber(
                        partner.dueUSD
                      )}{" "}
                      USD
                      <br />
                      {formatNumber(
                        partner.dueSYP
                      )}{" "}
                      SYP
                    </strong>
                  </div>

                  <div className="partner-line">
                    <span>
                      إيرادات بحوزته
                    </span>

                    <strong className="value-warning">
                      {formatNumber(
                        partner.heldIncomeUSD
                      )}{" "}
                      USD
                      <br />
                      {formatNumber(
                        partner.heldIncomeSYP
                      )}{" "}
                      SYP
                    </strong>
                  </div>

                  <div className="partner-line">
                    <span>
                      سلفة بذمته
                    </span>

                    <strong>
                      {formatNumber(
                        partner.advanceUSD
                      )}{" "}
                      USD
                      <br />
                      {formatNumber(
                        partner.advanceSYP
                      )}{" "}
                      SYP
                    </strong>
                  </div>

                  <div className="partner-line">
                    <span>
                      أرباح مقدمًا
                    </span>

                    <strong>
                      {formatNumber(
                        partner.profitAdvanceUSD
                      )}{" "}
                      USD
                      <br />
                      {formatNumber(
                        partner.profitAdvanceSYP
                      )}{" "}
                      SYP
                    </strong>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <div className="section-header">
          <div className="section-title-row">
            <div className="section-icon">
              🕒
            </div>

            <div>
              <h2>
                آخر الحركات المالية
              </h2>

              <p>
                {selectedTowerName}
              </p>
            </div>
          </div>
        </div>

        {latestActivities.length ===
        0 ? (
          <div className="empty-state">
            لا يوجد حركات مالية مسجلة.
          </div>
        ) : (
          <div className="activities-list">
            {latestActivities.map(
              (activity) => {
                const appearance =
                  getActivityAppearance(
                    activity.type
                  );

                return (
                  <div
                    key={activity.id}
                    className={`activity-card ${appearance.className}`}
                  >
                    <div className="activity-main">
                      <div className="activity-icon">
                        {appearance.icon}
                      </div>

                      <div className="activity-text">
                        <h3>
                          {activity.title}
                        </h3>

                        <p>
                          {appearance.label} •{" "}
                          {activity.towerName}
                        </p>

                        <p>
                          {formatDisplayDate(
                            activity.date
                          )}

                          {activity.details
                            ? ` • ${activity.details}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="activity-amount">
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

export default Dashboard;