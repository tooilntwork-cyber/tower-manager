import { useState } from "react";

function Dashboard() {
  const readArray = (key) => {
    try {
      const savedData = localStorage.getItem(key);

      return savedData
        ? JSON.parse(savedData)
        : [];
    } catch {
      return [];
    }
  };

  const towers = readArray("towers");
  const incomes = readArray("incomes");
  const expenses = readArray("expenses");
  const partners = readArray("partners");

  const fundTransactions = readArray(
    "fundTransactions"
  );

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

  const [selectedMonth, setSelectedMonth] =
    useState(getCurrentMonth());

  const [selectedTowerId, setSelectedTowerId] =
    useState("all");

  const formatMonthName = (monthValue) => {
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

  const changeMonth = (monthDifference) => {
    const [year, month] = selectedMonth
      .split("-")
      .map(Number);

    const changedDate = new Date(
      year,
      month - 1 + monthDifference,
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

  const isCurrentMonth =
    selectedMonth === getCurrentMonth();

  const selectedTowerName =
    selectedTowerId === "all"
      ? "جميع الأبراج"
      : towers.find(
          (tower) =>
            String(tower.id) ===
            String(selectedTowerId)
        )?.name || "برج غير معروف";

  const matchesSelectedTower = (item) => {
    return (
      selectedTowerId === "all" ||
      String(item.towerId) ===
        String(selectedTowerId)
    );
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

  const sumItems = (
    items,
    selectedCurrency
  ) => {
    return items
      .filter(
        (item) =>
          item.currency ===
          selectedCurrency
      )
      .reduce(
        (total, item) =>
          total +
          Number(item.amount || 0),
        0
      );
  };

  const isWorking = (tower) => {
    const status = String(
      tower.status || ""
    ).toLowerCase();

    return [
      "working",
      "يعمل",
      "شغال",
    ].includes(status);
  };

  const isStopped = (tower) => {
    const status = String(
      tower.status || ""
    ).toLowerCase();

    return [
      "stopped",
      "متوقف",
    ].includes(status);
  };

  const isMaintenance = (tower) => {
    const status = String(
      tower.status || ""
    ).toLowerCase();

    return [
      "maintenance",
      "صيانة",
      "قيد الصيانة",
    ].includes(status);
  };

  const workingTowers =
    towers.filter(isWorking).length;

  const stoppedTowers =
    towers.filter(isStopped).length;

  const maintenanceTowers =
    towers.filter(isMaintenance).length;

  const selectedMonthIncomes =
    incomes.filter(
      (income) =>
        String(
          income.date || ""
        ).startsWith(selectedMonth) &&
        matchesSelectedTower(income)
    );

  const selectedMonthExpenses =
    expenses.filter(
      (expense) =>
        String(
          expense.date || ""
        ).startsWith(selectedMonth) &&
        matchesSelectedTower(expense)
    );

  const selectedMonthTransactions =
    fundTransactions.filter(
      (transaction) =>
        String(
          transaction.date || ""
        ).startsWith(selectedMonth) &&
        matchesSelectedTower(transaction)
    );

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

  const selectedMonthFundIncomeUSD =
    sumItems(
      selectedMonthIncomes.filter(
        (income) =>
          income.receiverType ===
          "towerFund"
      ),
      "USD"
    );

  const selectedMonthFundIncomeSYP =
    sumItems(
      selectedMonthIncomes.filter(
        (income) =>
          income.receiverType ===
          "towerFund"
      ),
      "SYP"
    );

  const selectedMonthPartnerIncomeUSD =
    sumItems(
      selectedMonthIncomes.filter(
        (income) =>
          income.receiverType ===
          "partner"
      ),
      "USD"
    );

  const selectedMonthPartnerIncomeSYP =
    sumItems(
      selectedMonthIncomes.filter(
        (income) =>
          income.receiverType ===
          "partner"
      ),
      "SYP"
    );

  const selectedMonthOtherIncomeUSD =
    sumItems(
      selectedMonthIncomes.filter(
        (income) =>
          income.receiverType ===
          "other"
      ),
      "USD"
    );

  const selectedMonthOtherIncomeSYP =
    sumItems(
      selectedMonthIncomes.filter(
        (income) =>
          income.receiverType ===
          "other"
      ),
      "SYP"
    );

  const selectedMonthUnassignedUSD =
    sumItems(
      selectedMonthIncomes.filter(
        (income) =>
          !income.receiverType ||
          income.receiverType ===
            "unassigned"
      ),
      "USD"
    );

  const selectedMonthUnassignedSYP =
    sumItems(
      selectedMonthIncomes.filter(
        (income) =>
          !income.receiverType ||
          income.receiverType ===
            "unassigned"
      ),
      "SYP"
    );

  const selectedMonthFundInUSD =
    sumItems(
      selectedMonthTransactions.filter(
        (transaction) =>
          transaction.direction === "in"
      ),
      "USD"
    );

  const selectedMonthFundInSYP =
    sumItems(
      selectedMonthTransactions.filter(
        (transaction) =>
          transaction.direction === "in"
      ),
      "SYP"
    );

  const selectedMonthFundOutUSD =
    sumItems(
      selectedMonthTransactions.filter(
        (transaction) =>
          transaction.direction === "out"
      ),
      "USD"
    );

  const selectedMonthFundOutSYP =
    sumItems(
      selectedMonthTransactions.filter(
        (transaction) =>
          transaction.direction === "out"
      ),
      "SYP"
    );

  const selectedMonthFundExpensesUSD =
    sumItems(
      selectedMonthExpenses.filter(
        (expense) =>
          expense.payerType ===
          "towerFund"
      ),
      "USD"
    );

  const selectedMonthFundExpensesSYP =
    sumItems(
      selectedMonthExpenses.filter(
        (expense) =>
          expense.payerType ===
          "towerFund"
      ),
      "SYP"
    );

  const selectedMonthFundMovementUSD =
    selectedMonthFundIncomeUSD +
    selectedMonthFundInUSD -
    selectedMonthFundOutUSD -
    selectedMonthFundExpensesUSD;

  const selectedMonthFundMovementSYP =
    selectedMonthFundIncomeSYP +
    selectedMonthFundInSYP -
    selectedMonthFundOutSYP -
    selectedMonthFundExpensesSYP;

  const oldUnassignedIncomes =
    incomes.filter(
      (income) =>
        !income.receiverType ||
        income.receiverType ===
          "unassigned"
    );

  const getTowerFundBalance = (
    towerId,
    selectedCurrency
  ) => {
    const directFundIncome = incomes
      .filter(
        (income) =>
          String(income.towerId) ===
            String(towerId) &&
          income.receiverType ===
            "towerFund" &&
          income.currency ===
            selectedCurrency
      )
      .reduce(
        (total, income) =>
          total +
          Number(income.amount || 0),
        0
      );

    const transactionsBalance =
      fundTransactions
        .filter(
          (transaction) =>
            String(
              transaction.towerId
            ) === String(towerId) &&
            transaction.currency ===
              selectedCurrency
        )
        .reduce(
          (total, transaction) => {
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

    const expensesPaidFromFund =
      expenses
        .filter(
          (expense) =>
            String(
              expense.towerId
            ) === String(towerId) &&
            expense.currency ===
              selectedCurrency &&
            expense.payerType ===
              "towerFund"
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
      transactionsBalance -
      expensesPaidFromFund
    );
  };

  const towerBalances = towers.map(
    (tower) => ({
      ...tower,

      balanceUSD:
        getTowerFundBalance(
          tower.id,
          "USD"
        ),

      balanceSYP:
        getTowerFundBalance(
          tower.id,
          "SYP"
        ),
    })
  );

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
    selectedCurrency
  ) => {
    const paidExpenses = expenses
      .filter(
        (expense) =>
          expense.payerType ===
            "partner" &&
          String(
            expense.payerPartnerId
          ) === String(partner.id) &&
          expense.paymentTreatment ===
            "reimbursable" &&
          expense.currency ===
            selectedCurrency
      )
      .reduce(
        (total, expense) =>
          total +
          Number(expense.amount || 0),
        0
      );

    const partnerDeposits =
      fundTransactions
        .filter(
          (transaction) =>
            String(
              transaction.partnerId
            ) ===
              String(partner.id) &&
            transaction.type ===
              "partnerDeposit" &&
            transaction.currency ===
              selectedCurrency
        )
        .reduce(
          (total, transaction) =>
            total +
            Number(
              transaction.amount || 0
            ),
          0
        );

    const reimbursements =
      fundTransactions
        .filter(
          (transaction) =>
            String(
              transaction.partnerId
            ) ===
              String(partner.id) &&
            transaction.type ===
              "reimbursement" &&
            transaction.currency ===
              selectedCurrency
        )
        .reduce(
          (total, transaction) =>
            total +
            Number(
              transaction.amount || 0
            ),
          0
        );

    const receivedIncome = incomes
      .filter(
        (income) =>
          income.receiverType ===
            "partner" &&
          String(
            income.receiverPartnerId
          ) === String(partner.id) &&
          income.currency ===
            selectedCurrency
      )
      .reduce(
        (total, income) =>
          total +
          Number(income.amount || 0),
        0
      );

    const remittedIncome =
      fundTransactions
        .filter(
          (transaction) =>
            String(
              transaction.partnerId
            ) ===
              String(partner.id) &&
            transaction.type ===
              "incomeRemittance" &&
            transaction.currency ===
              selectedCurrency
        )
        .reduce(
          (total, transaction) =>
            total +
            Number(
              transaction.amount || 0
            ),
          0
        );

    const advances =
      fundTransactions
        .filter(
          (transaction) =>
            String(
              transaction.partnerId
            ) ===
              String(partner.id) &&
            transaction.type ===
              "advance" &&
            transaction.currency ===
              selectedCurrency
        )
        .reduce(
          (total, transaction) =>
            total +
            Number(
              transaction.amount || 0
            ),
          0
        );

    const repaidAdvances =
      fundTransactions
        .filter(
          (transaction) =>
            String(
              transaction.partnerId
            ) ===
              String(partner.id) &&
            transaction.type ===
              "repayAdvance" &&
            transaction.currency ===
              selectedCurrency
        )
        .reduce(
          (total, transaction) =>
            total +
            Number(
              transaction.amount || 0
            ),
          0
        );

    const profitAdvances =
      fundTransactions
        .filter(
          (transaction) =>
            String(
              transaction.partnerId
            ) ===
              String(partner.id) &&
            transaction.type ===
              "profitAdvance" &&
            transaction.currency ===
              selectedCurrency
        )
        .reduce(
          (total, transaction) =>
            total +
            Number(
              transaction.amount || 0
            ),
          0
        );

    return {
      dueToPartner:
        paidExpenses +
        partnerDeposits -
        reimbursements,

      heldIncome:
        receivedIncome -
        remittedIncome,

      advanceBalance:
        advances -
        repaidAdvances,

      profitAdvances,
    };
  };

  const partnerAccounts =
    partners
      .filter(
        (partner) =>
          selectedTowerId === "all" ||
          String(partner.towerId) ===
            String(selectedTowerId)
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
            usdAccount.dueToPartner,

          dueSYP:
            sypAccount.dueToPartner,

          heldIncomeUSD:
            usdAccount.heldIncome,

          heldIncomeSYP:
            sypAccount.heldIncome,

          advanceUSD:
            usdAccount.advanceBalance,

          advanceSYP:
            sypAccount.advanceBalance,

          profitAdvanceUSD:
            usdAccount.profitAdvances,

          profitAdvanceSYP:
            sypAccount.profitAdvances,
        };
      })
      .filter(
        (partner) =>
          partner.dueUSD !== 0 ||
          partner.dueSYP !== 0 ||
          partner.heldIncomeUSD !== 0 ||
          partner.heldIncomeSYP !== 0 ||
          partner.advanceUSD !== 0 ||
          partner.advanceSYP !== 0 ||
          partner.profitAdvanceUSD !== 0 ||
          partner.profitAdvanceSYP !== 0
      );

  const latestActivities = [
    ...incomes.map((income) => ({
      id: `income-${income.id}`,

      originalId: income.id,

      towerId: income.towerId,

      type: "income",

      title: "إيراد",

      towerName:
        income.towerName ||
        "برج غير معروف",

      amount: income.amount,

      currency: income.currency,

      date: income.date,

      details:
        income.receiverName
          ? `استلمه: ${income.receiverName}`
          : income.notes || "",
    })),

    ...expenses.map((expense) => ({
      id: `expense-${expense.id}`,

      originalId: expense.id,

      towerId: expense.towerId,

      type: "expense",

      title:
        expense.category ||
        "مصروف",

      towerName:
        expense.towerName ||
        "برج غير معروف",

      amount: expense.amount,

      currency: expense.currency,

      date: expense.date,

      details:
        expense.paidByName
          ? `دفعه: ${expense.paidByName}`
          : expense.notes || "",
    })),

    ...fundTransactions.map(
      (transaction) => ({
        id: `fund-${transaction.id}`,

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

        amount:
          transaction.amount,

        currency:
          transaction.currency,

        date:
          transaction.date,

        details:
          transaction.partnerName
            ? `الشريك: ${transaction.partnerName}`
            : transaction.notes || "",
      })
    ),
  ]
    .filter(
      (activity) =>
        selectedTowerId === "all" ||
        String(activity.towerId) ===
          String(selectedTowerId)
    )
    .sort((a, b) => {
      if (a.date === b.date) {
        return (
          Number(b.originalId) -
          Number(a.originalId)
        );
      }

      return String(
        b.date
      ).localeCompare(
        String(a.date)
      );
    })
    .slice(0, 10);

  const getActivityIcon = (type) => {
    if (type === "income") {
      return "💰";
    }

    if (type === "expense") {
      return "💸";
    }

    if (type === "fundIn") {
      return "➕";
    }

    return "➖";
  };

  const getActivityColor = (type) => {
    if (
      type === "income" ||
      type === "fundIn"
    ) {
      return "#86efac";
    }

    return "#fca5a5";
  };

  const cardStyle = {
    background: "#1e293b",
    padding: 20,
    borderRadius: 10,
    minWidth: 190,
    flex: "1 1 190px",
  };

  const monthCardStyle = {
    background: "#334155",
    padding: 18,
    borderRadius: 9,
    minWidth: 190,
    flex: "1 1 190px",
  };

  const monthButtonStyle = {
    padding: "10px 15px",
    cursor: "pointer",
    background: "#475569",
    color: "white",
    border: "none",
    borderRadius: 7,
    fontSize: 15,
  };

  const filterInputStyle = {
    padding: 10,
    borderRadius: 7,
    border: "1px solid #64748b",
    fontSize: 16,
    minWidth: 170,
  };

  return (
    <div dir="rtl">
      <h1>🏠 لوحة التحكم</h1>

      <p style={{ color: "#cbd5e1" }}>
        تاريخ اليوم: {getToday()}
      </p>

      <div
        style={{
          display: "flex",
          gap: 15,
          flexWrap: "wrap",
          marginTop: 25,
        }}
      >
        <div style={cardStyle}>
          <h3>🗼 عدد الأبراج</h3>

          <h2>{towers.length}</h2>
        </div>

        <div style={cardStyle}>
          <h3>✅ الأبراج العاملة</h3>

          <h2
            style={{
              color: "#86efac",
            }}
          >
            {workingTowers}
          </h2>
        </div>

        <div style={cardStyle}>
          <h3>🔧 قيد الصيانة</h3>

          <h2
            style={{
              color: "#fcd34d",
            }}
          >
            {maintenanceTowers}
          </h2>
        </div>

        <div style={cardStyle}>
          <h3>⛔ الأبراج المتوقفة</h3>

          <h2
            style={{
              color: "#fca5a5",
            }}
          >
            {stoppedTowers}
          </h2>
        </div>

        <div style={cardStyle}>
          <h3>👥 عدد الشركاء</h3>

          <h2>{partners.length}</h2>
        </div>
      </div>

      {oldUnassignedIncomes.length >
        0 && (
        <div
          style={{
            background: "#78350f",
            padding: 18,
            borderRadius: 10,
            marginTop: 25,
          }}
        >
          <h2>
            ⚠️ إيرادات قديمة تحتاج تحديد
            المستلم
          </h2>

          <p>
            يوجد{" "}
            {oldUnassignedIncomes.length}{" "}
            عملية إيراد قديمة لم يتم تحديد
            هل دخلت إلى الصندوق أو استلمها
            شريك.
          </p>

          <p>
            افتح صفحة الإيرادات واضغط تعديل
            على كل عملية وحدد المستلم.
          </p>
        </div>
      )}

      <div
        style={{
          background: "#1e293b",
          padding: 20,
          borderRadius: 10,
          marginTop: 25,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent:
              "space-between",
            alignItems: "center",
            gap: 15,
            flexWrap: "wrap",
            marginBottom: 22,
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
              }}
            >
              📅 ملخص شهر{" "}
              {formatMonthName(
                selectedMonth
              )}
            </h2>

            <p
              style={{
                color: "#cbd5e1",
                marginBottom: 0,
              }}
            >
              البرج:{" "}
              <strong>
                {selectedTowerName}
              </strong>
            </p>
          </div>

          <div
            className="no-print"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <select
              value={selectedTowerId}
              onChange={(event) =>
                setSelectedTowerId(
                  event.target.value
                )
              }
              style={filterInputStyle}
            >
              <option value="all">
                🗼 جميع الأبراج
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
              style={monthButtonStyle}
            >
              ◀ الشهر السابق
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
              style={filterInputStyle}
            />

            <button
              type="button"
              onClick={() =>
                changeMonth(1)
              }
              style={monthButtonStyle}
            >
              الشهر التالي ▶
            </button>

            <button
              type="button"
              onClick={() =>
                setSelectedMonth(
                  getCurrentMonth()
                )
              }
              disabled={isCurrentMonth}
              style={{
                ...monthButtonStyle,

                background:
                  isCurrentMonth
                    ? "#64748b"
                    : "#2563eb",

                cursor:
                  isCurrentMonth
                    ? "not-allowed"
                    : "pointer",

                opacity:
                  isCurrentMonth
                    ? 0.7
                    : 1,
              }}
            >
              📍 الشهر الحالي
            </button>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 15,
            flexWrap: "wrap",
          }}
        >
          <div style={monthCardStyle}>
            <h3>إيرادات الدولار</h3>

            <h2
              style={{
                color: "#86efac",
              }}
            >
              {formatNumber(incomeUSD)} USD
            </h2>
          </div>

          <div style={monthCardStyle}>
            <h3>مصروفات الدولار</h3>

            <h2
              style={{
                color: "#fca5a5",
              }}
            >
              {formatNumber(
                expenseUSD
              )}{" "}
              USD
            </h2>
          </div>

          <div style={monthCardStyle}>
            <h3>صافي الدولار</h3>

            <h2
              style={{
                color:
                  netUSD >= 0
                    ? "#86efac"
                    : "#fca5a5",
              }}
            >
              {formatNumber(netUSD)} USD
            </h2>
          </div>

          <div style={monthCardStyle}>
            <h3>إيرادات الليرة</h3>

            <h2
              style={{
                color: "#86efac",
              }}
            >
              {formatNumber(incomeSYP)} SYP
            </h2>
          </div>

          <div style={monthCardStyle}>
            <h3>مصروفات الليرة</h3>

            <h2
              style={{
                color: "#fca5a5",
              }}
            >
              {formatNumber(
                expenseSYP
              )}{" "}
              SYP
            </h2>
          </div>

          <div style={monthCardStyle}>
            <h3>صافي الليرة</h3>

            <h2
              style={{
                color:
                  netSYP >= 0
                    ? "#86efac"
                    : "#fca5a5",
              }}
            >
              {formatNumber(netSYP)} SYP
            </h2>
          </div>
        </div>

        {selectedMonthIncomes.length ===
          0 &&
          selectedMonthExpenses.length ===
            0 && (
            <div
              style={{
                background: "#334155",
                padding: 15,
                borderRadius: 8,
                marginTop: 18,
                color: "#fcd34d",
              }}
            >
              لا توجد إيرادات أو مصروفات
              مسجلة لبرج{" "}
              <strong>
                {selectedTowerName}
              </strong>{" "}
              خلال شهر{" "}
              {formatMonthName(
                selectedMonth
              )}
              .
            </div>
          )}
      </div>

      <div
        style={{
          background: "#1e293b",
          padding: 20,
          borderRadius: 10,
          marginTop: 25,
        }}
      >
        <h2>
          📥 مكان إيرادات شهر{" "}
          {formatMonthName(selectedMonth)}
        </h2>

        <p style={{ color: "#cbd5e1" }}>
          البرج: {selectedTowerName}
        </p>

        <div
          style={{
            display: "flex",
            gap: 15,
            flexWrap: "wrap",
          }}
        >
          <div style={monthCardStyle}>
            <h3>💼 دخل إلى الصندوق</h3>

            <p>
              <strong>
                {formatNumber(
                  selectedMonthFundIncomeUSD
                )}{" "}
                USD
              </strong>
            </p>

            <p>
              <strong>
                {formatNumber(
                  selectedMonthFundIncomeSYP
                )}{" "}
                SYP
              </strong>
            </p>
          </div>

          <div style={monthCardStyle}>
            <h3>👤 استلمه الشركاء</h3>

            <p>
              <strong>
                {formatNumber(
                  selectedMonthPartnerIncomeUSD
                )}{" "}
                USD
              </strong>
            </p>

            <p>
              <strong>
                {formatNumber(
                  selectedMonthPartnerIncomeSYP
                )}{" "}
                SYP
              </strong>
            </p>
          </div>

          <div style={monthCardStyle}>
            <h3>
              🏦 استلمته جهة أخرى
            </h3>

            <p>
              <strong>
                {formatNumber(
                  selectedMonthOtherIncomeUSD
                )}{" "}
                USD
              </strong>
            </p>

            <p>
              <strong>
                {formatNumber(
                  selectedMonthOtherIncomeSYP
                )}{" "}
                SYP
              </strong>
            </p>
          </div>

          <div style={monthCardStyle}>
            <h3>⚠️ مستلم غير محدد</h3>

            <p>
              <strong>
                {formatNumber(
                  selectedMonthUnassignedUSD
                )}{" "}
                USD
              </strong>
            </p>

            <p>
              <strong>
                {formatNumber(
                  selectedMonthUnassignedSYP
                )}{" "}
                SYP
              </strong>
            </p>
          </div>
        </div>
      </div>

      <div
        style={{
          background: "#1e293b",
          padding: 20,
          borderRadius: 10,
          marginTop: 25,
        }}
      >
        <h2>
          💼 حركة الصندوق خلال شهر{" "}
          {formatMonthName(selectedMonth)}
        </h2>

        <p style={{ color: "#cbd5e1" }}>
          البرج: {selectedTowerName}
        </p>

        <div
          style={{
            display: "flex",
            gap: 15,
            flexWrap: "wrap",
          }}
        >
          <div style={monthCardStyle}>
            <h3>
              ➕ حركات داخلة للصندوق
            </h3>

            <p>
              <strong
                style={{
                  color: "#86efac",
                }}
              >
                {formatNumber(
                  selectedMonthFundInUSD
                )}{" "}
                USD
              </strong>
            </p>

            <p>
              <strong
                style={{
                  color: "#86efac",
                }}
              >
                {formatNumber(
                  selectedMonthFundInSYP
                )}{" "}
                SYP
              </strong>
            </p>
          </div>

          <div style={monthCardStyle}>
            <h3>
              ➖ حركات خارجة من الصندوق
            </h3>

            <p>
              <strong
                style={{
                  color: "#fca5a5",
                }}
              >
                {formatNumber(
                  selectedMonthFundOutUSD
                )}{" "}
                USD
              </strong>
            </p>

            <p>
              <strong
                style={{
                  color: "#fca5a5",
                }}
              >
                {formatNumber(
                  selectedMonthFundOutSYP
                )}{" "}
                SYP
              </strong>
            </p>
          </div>

          <div style={monthCardStyle}>
            <h3>
              💸 مصروفات دفعها الصندوق
            </h3>

            <p>
              <strong
                style={{
                  color: "#fca5a5",
                }}
              >
                {formatNumber(
                  selectedMonthFundExpensesUSD
                )}{" "}
                USD
              </strong>
            </p>

            <p>
              <strong
                style={{
                  color: "#fca5a5",
                }}
              >
                {formatNumber(
                  selectedMonthFundExpensesSYP
                )}{" "}
                SYP
              </strong>
            </p>
          </div>

          <div style={monthCardStyle}>
            <h3>
              📊 صافي حركة الصندوق
            </h3>

            <p>
              <strong
                style={{
                  color:
                    selectedMonthFundMovementUSD >=
                    0
                      ? "#86efac"
                      : "#fca5a5",
                }}
              >
                {formatNumber(
                  selectedMonthFundMovementUSD
                )}{" "}
                USD
              </strong>
            </p>

            <p>
              <strong
                style={{
                  color:
                    selectedMonthFundMovementSYP >=
                    0
                      ? "#86efac"
                      : "#fca5a5",
                }}
              >
                {formatNumber(
                  selectedMonthFundMovementSYP
                )}{" "}
                SYP
              </strong>
            </p>
          </div>
        </div>
      </div>

      {negativeBalanceTowers.length >
        0 && (
        <div
          style={{
            background: "#7f1d1d",
            padding: 20,
            borderRadius: 10,
            marginTop: 25,
          }}
        >
          <h2>⚠️ تنبيهات الصندوق</h2>

          {negativeBalanceTowers.map(
            (tower) => (
              <div
                key={tower.id}
                style={{
                  background: "#991b1b",
                  padding: 12,
                  borderRadius: 8,
                  marginBottom: 8,
                }}
              >
                <strong>
                  🗼 {tower.name}
                </strong>

                <p>
                  رصيد الدولار:{" "}
                  {formatNumber(
                    tower.balanceUSD
                  )}{" "}
                  USD
                </p>

                <p>
                  رصيد الليرة:{" "}
                  {formatNumber(
                    tower.balanceSYP
                  )}{" "}
                  SYP
                </p>
              </div>
            )
          )}
        </div>
      )}

      <div
        style={{
          background: "#1e293b",
          padding: 20,
          borderRadius: 10,
          marginTop: 25,
        }}
      >
        <h2>💼 أرصدة صناديق الأبراج</h2>

        <p style={{ color: "#cbd5e1" }}>
          الأرصدة الحالية حتى تاريخ اليوم.
        </p>

        {visibleTowerBalances.length === 0 ? (
          <p>لا يوجد أبراج مسجلة.</p>
        ) : (
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            {visibleTowerBalances.map(
              (tower) => (
                <div
                  key={tower.id}
                  style={{
                    background:
                      "#334155",
                    padding: 15,
                    borderRadius: 8,
                    minWidth: 230,
                    flex: "1 1 230px",
                  }}
                >
                  <h3>
                    🗼 {tower.name}
                  </h3>

                  <p>
                    الدولار:{" "}
                    <strong
                      style={{
                        color:
                          tower.balanceUSD >=
                          0
                            ? "#86efac"
                            : "#fca5a5",
                      }}
                    >
                      {formatNumber(
                        tower.balanceUSD
                      )}{" "}
                      USD
                    </strong>
                  </p>

                  <p>
                    الليرة:{" "}
                    <strong
                      style={{
                        color:
                          tower.balanceSYP >=
                          0
                            ? "#86efac"
                            : "#fca5a5",
                      }}
                    >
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
        )}
      </div>

      <div
        style={{
          background: "#1e293b",
          padding: 20,
          borderRadius: 10,
          marginTop: 25,
        }}
      >
        <h2>👥 حسابات الشركاء الحالية</h2>

        <p style={{ color: "#cbd5e1" }}>
          البرج: {selectedTowerName}
        </p>

        {partnerAccounts.length === 0 ? (
          <p>
            لا توجد مستحقات أو سلف أو
            إيرادات بحوزة الشركاء.
          </p>
        ) : (
          partnerAccounts.map(
            (partner) => (
              <div
                key={partner.id}
                style={{
                  background: "#334155",
                  padding: 15,
                  borderRadius: 8,
                  marginBottom: 10,
                }}
              >
                <h3>
                  👤 {partner.name}
                </h3>

                <p>
                  مستحق له:{" "}
                  <strong>
                    {formatNumber(
                      partner.dueUSD
                    )}{" "}
                    USD
                  </strong>

                  {" — "}

                  <strong>
                    {formatNumber(
                      partner.dueSYP
                    )}{" "}
                    SYP
                  </strong>
                </p>

                <p>
                  إيرادات بحوزته:{" "}
                  <strong
                    style={{
                      color:
                        partner.heldIncomeUSD >
                          0 ||
                        partner.heldIncomeSYP >
                          0
                          ? "#fcd34d"
                          : "#86efac",
                    }}
                  >
                    {formatNumber(
                      partner.heldIncomeUSD
                    )}{" "}
                    USD
                  </strong>

                  {" — "}

                  <strong
                    style={{
                      color:
                        partner.heldIncomeUSD >
                          0 ||
                        partner.heldIncomeSYP >
                          0
                          ? "#fcd34d"
                          : "#86efac",
                    }}
                  >
                    {formatNumber(
                      partner.heldIncomeSYP
                    )}{" "}
                    SYP
                  </strong>
                </p>

                <p>
                  سلفة بذمته:{" "}
                  <strong>
                    {formatNumber(
                      partner.advanceUSD
                    )}{" "}
                    USD
                  </strong>

                  {" — "}

                  <strong>
                    {formatNumber(
                      partner.advanceSYP
                    )}{" "}
                    SYP
                  </strong>
                </p>

                <p>
                  أرباح مسحوبة مقدمًا:{" "}
                  <strong>
                    {formatNumber(
                      partner.profitAdvanceUSD
                    )}{" "}
                    USD
                  </strong>

                  {" — "}

                  <strong>
                    {formatNumber(
                      partner.profitAdvanceSYP
                    )}{" "}
                    SYP
                  </strong>
                </p>
              </div>
            )
          )
        )}
      </div>

      <div
        style={{
          background: "#1e293b",
          padding: 20,
          borderRadius: 10,
          marginTop: 25,
        }}
      >
        <h2>🕒 آخر الحركات المالية</h2>

        <p style={{ color: "#cbd5e1" }}>
          البرج: {selectedTowerName}
        </p>

        {latestActivities.length ===
        0 ? (
          <p>
            لا يوجد حركات مالية حتى الآن.
          </p>
        ) : (
          latestActivities.map(
            (activity) => (
              <div
                key={activity.id}
                style={{
                  background: "#334155",
                  padding: 15,
                  borderRadius: 8,
                  marginBottom: 10,
                  display: "flex",
                  justifyContent:
                    "space-between",
                  alignItems: "center",
                  gap: 15,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <strong>
                    {getActivityIcon(
                      activity.type
                    )}{" "}
                    {activity.title}
                  </strong>

                  <p>
                    🗼{" "}
                    {activity.towerName}
                  </p>

                  <p>
                    التاريخ:{" "}
                    {activity.date}
                  </p>

                  {activity.details && (
                    <p>
                      التفاصيل:{" "}
                      {activity.details}
                    </p>
                  )}
                </div>

                <h3
                  style={{
                    color:
                      getActivityColor(
                        activity.type
                      ),
                  }}
                >
                  {formatNumber(
                    activity.amount
                  )}{" "}
                  {activity.currency}
                </h3>
              </div>
            )
          )
        )}
      </div>
    </div>
  );
}

export default Dashboard;