import { useMemo, useState } from "react";

function Reports() {
  const readArray = (key) => {
    try {
      const savedData = localStorage.getItem(key);
      return savedData ? JSON.parse(savedData) : [];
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

  const getFirstDayOfMonth = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(
      today.getMonth() + 1
    ).padStart(2, "0");

    return `${year}-${month}-01`;
  };

  const towers = readArray("towers");
  const incomes = readArray("incomes");
  const expenses = readArray("expenses");
  const partners = readArray("partners");

  const fundTransactions = readArray(
    "fundTransactions"
  );

  const exchangeRates = readArray(
    "exchangeRates"
  );

  const [startDate, setStartDate] = useState(
    getFirstDayOfMonth()
  );

  const [endDate, setEndDate] = useState(
    getToday()
  );

  const [towerId, setTowerId] =
    useState("all");

  const [reportCurrency, setReportCurrency] =
    useState("USD");

  const formatNumber = (
    value,
    digits = 2
  ) => {
    return Number(value || 0).toLocaleString(
      undefined,
      {
        maximumFractionDigits: digits,
      }
    );
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "غير محدد";

    try {
      return new Date(
        `${dateValue}T00:00:00`
      ).toLocaleDateString("ar-SY");
    } catch {
      return dateValue;
    }
  };

  const matchesTower = (item) => {
    return (
      towerId === "all" ||
      String(item.towerId) === String(towerId)
    );
  };

  const matchesPeriod = (item) => {
    const operationDate = String(
      item.date || ""
    );

    return (
      operationDate >= startDate &&
      operationDate <= endDate
    );
  };

  const matchesUntilEndDate = (item) => {
    const operationDate = String(
      item.date || ""
    );

    return (
      operationDate &&
      operationDate <= endDate
    );
  };

  const findExchangeRate = (item) => {
    const savedRate = Number(
      item.exchangeRateValue || 0
    );

    if (savedRate > 0) {
      return savedRate;
    }

    const operationDate =
      item.date || endDate;

    const matchedRate = exchangeRates
      .filter(
        (rate) =>
          rate.date &&
          rate.date <= operationDate &&
          Number(
            rate.mid ||
              rate.buy ||
              rate.sell
          ) > 0
      )
      .sort((a, b) =>
        b.date.localeCompare(a.date)
      )[0];

    if (!matchedRate) {
      return 0;
    }

    return Number(
      matchedRate.mid ||
        matchedRate.buy ||
        matchedRate.sell ||
        0
    );
  };

  const convertItem = (item) => {
    const amount = Number(item.amount || 0);

    if (
      !item.currency ||
      item.currency === reportCurrency
    ) {
      return amount;
    }

    const exchangeRate =
      findExchangeRate(item);

    if (exchangeRate <= 0) {
      return null;
    }

    if (
      item.currency === "USD" &&
      reportCurrency === "SYP"
    ) {
      return amount * exchangeRate;
    }

    if (
      item.currency === "SYP" &&
      reportCurrency === "USD"
    ) {
      return amount / exchangeRate;
    }

    return amount;
  };

  const sumConverted = (items) => {
    return items.reduce(
      (summary, item) => {
        const convertedValue =
          convertItem(item);

        if (convertedValue === null) {
          summary.missing += 1;
          return summary;
        }

        summary.total += convertedValue;

        return summary;
      },
      {
        total: 0,
        missing: 0,
      }
    );
  };

  const filteredIncomes = useMemo(() => {
    return incomes.filter(
      (income) =>
        matchesTower(income) &&
        matchesPeriod(income)
    );
  }, [
    incomes,
    towerId,
    startDate,
    endDate,
  ]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(
      (expense) =>
        matchesTower(expense) &&
        matchesPeriod(expense)
    );
  }, [
    expenses,
    towerId,
    startDate,
    endDate,
  ]);

  const filteredFundTransactions =
    useMemo(() => {
      return fundTransactions.filter(
        (transaction) =>
          matchesTower(transaction) &&
          matchesPeriod(transaction)
      );
    }, [
      fundTransactions,
      towerId,
      startDate,
      endDate,
    ]);

  const incomeSummary =
    sumConverted(filteredIncomes);

  const expenseSummary =
    sumConverted(filteredExpenses);

  const netProfit =
    incomeSummary.total -
    expenseSummary.total;

  const directFundIncomeSummary =
    sumConverted(
      filteredIncomes.filter(
        (income) =>
          income.receiverType ===
          "towerFund"
      )
    );

  const partnerReceivedIncomeSummary =
    sumConverted(
      filteredIncomes.filter(
        (income) =>
          income.receiverType ===
          "partner"
      )
    );

  const otherReceivedIncomeSummary =
    sumConverted(
      filteredIncomes.filter(
        (income) =>
          income.receiverType === "other"
      )
    );

  const unassignedIncomeSummary =
    sumConverted(
      filteredIncomes.filter(
        (income) =>
          !income.receiverType ||
          income.receiverType ===
            "unassigned"
      )
    );

  const fundInSummary = sumConverted(
    filteredFundTransactions.filter(
      (transaction) =>
        transaction.direction === "in"
    )
  );

  const fundOutSummary = sumConverted(
    filteredFundTransactions.filter(
      (transaction) =>
        transaction.direction === "out"
    )
  );

  const expensesPaidFromFundSummary =
    sumConverted(
      filteredExpenses.filter(
        (expense) =>
          expense.payerType ===
          "towerFund"
      )
    );

  const periodFundMovement =
    directFundIncomeSummary.total +
    fundInSummary.total -
    fundOutSummary.total -
    expensesPaidFromFundSummary.total;

  const endingFundBalance = useMemo(() => {
    const directFundIncomes = incomes.filter(
      (income) =>
        matchesTower(income) &&
        matchesUntilEndDate(income) &&
        income.receiverType ===
          "towerFund"
    );

    const transactionsUntilEnd =
      fundTransactions.filter(
        (transaction) =>
          matchesTower(transaction) &&
          matchesUntilEndDate(transaction)
      );

    const expensesFromFundUntilEnd =
      expenses.filter(
        (expense) =>
          matchesTower(expense) &&
          matchesUntilEndDate(expense) &&
          expense.payerType ===
            "towerFund"
      );

    const directIncomeTotal =
      sumConverted(directFundIncomes).total;

    const transactionInTotal =
      sumConverted(
        transactionsUntilEnd.filter(
          (transaction) =>
            transaction.direction === "in"
        )
      ).total;

    const transactionOutTotal =
      sumConverted(
        transactionsUntilEnd.filter(
          (transaction) =>
            transaction.direction === "out"
        )
      ).total;

    const fundExpenseTotal =
      sumConverted(
        expensesFromFundUntilEnd
      ).total;

    return (
      directIncomeTotal +
      transactionInTotal -
      transactionOutTotal -
      fundExpenseTotal
    );
  }, [
    incomes,
    expenses,
    fundTransactions,
    towerId,
    endDate,
    reportCurrency,
    exchangeRates,
  ]);

  const getPartnerOwnershipRatio = (
    partner
  ) => {
    const numerator = Number(
      partner.fractionNumerator ||
        partner.shareNumerator ||
        partner.numerator ||
        0
    );

    const denominator = Number(
      partner.fractionDenominator ||
        partner.shareDenominator ||
        partner.denominator ||
        0
    );

    if (
      numerator > 0 &&
      denominator > 0
    ) {
      return numerator / denominator;
    }

    const rawPercentage = Number(
      partner.ownershipPercentage ??
        partner.percentage ??
        partner.sharePercentage ??
        partner.ownershipValue ??
        partner.ownership ??
        partner.share ??
        0
    );

    if (rawPercentage > 1) {
      return rawPercentage / 100;
    }

    if (
      rawPercentage >= 0 &&
      rawPercentage <= 1
    ) {
      return rawPercentage;
    }

    return 0;
  };

  const getPartnerSettlement =
    (partner) => {
      const partnerTowerId =
        partner.towerId;

      const partnerTowerIncomes =
        filteredIncomes.filter(
          (income) =>
            String(income.towerId) ===
            String(partnerTowerId)
        );

      const partnerTowerExpenses =
        filteredExpenses.filter(
          (expense) =>
            String(expense.towerId) ===
            String(partnerTowerId)
        );

      const towerIncome =
        sumConverted(
          partnerTowerIncomes
        ).total;

      const towerExpense =
        sumConverted(
          partnerTowerExpenses
        ).total;

      const towerNet =
        towerIncome - towerExpense;

      const ownershipRatio =
        getPartnerOwnershipRatio(partner);

      const profitShare =
        towerNet * ownershipRatio;

      const partnerTransactionsUntilEnd =
        fundTransactions.filter(
          (transaction) =>
            String(
              transaction.partnerId
            ) === String(partner.id) &&
            matchesUntilEndDate(
              transaction
            ) &&
            (
              towerId === "all" ||
              String(
                transaction.towerId
              ) === String(towerId)
            )
        );

      const partnerExpensesUntilEnd =
        expenses.filter(
          (expense) =>
            expense.payerType ===
              "partner" &&
            String(
              expense.payerPartnerId
            ) === String(partner.id) &&
            matchesUntilEndDate(expense) &&
            (
              towerId === "all" ||
              String(expense.towerId) ===
                String(towerId)
            )
        );

      const partnerIncomesUntilEnd =
        incomes.filter(
          (income) =>
            income.receiverType ===
              "partner" &&
            String(
              income.receiverPartnerId
            ) === String(partner.id) &&
            matchesUntilEndDate(income) &&
            (
              towerId === "all" ||
              String(income.towerId) ===
                String(towerId)
            )
        );

      const deposits = sumConverted(
        partnerTransactionsUntilEnd.filter(
          (transaction) =>
            transaction.type ===
            "partnerDeposit"
        )
      ).total;

      const reimbursements =
        sumConverted(
          partnerTransactionsUntilEnd.filter(
            (transaction) =>
              transaction.type ===
              "reimbursement"
          )
        ).total;

      const reimbursableExpenses =
        sumConverted(
          partnerExpensesUntilEnd.filter(
            (expense) =>
              expense.paymentTreatment ===
              "reimbursable"
          )
        ).total;

      const advances = sumConverted(
        partnerTransactionsUntilEnd.filter(
          (transaction) =>
            transaction.type === "advance"
        )
      ).total;

      const repaidAdvances =
        sumConverted(
          partnerTransactionsUntilEnd.filter(
            (transaction) =>
              transaction.type ===
              "repayAdvance"
          )
        ).total;

      const profitAdvances =
        sumConverted(
          partnerTransactionsUntilEnd.filter(
            (transaction) =>
              transaction.type ===
              "profitAdvance"
          )
        ).total;

      const deductedExpenses =
        sumConverted(
          partnerExpensesUntilEnd.filter(
            (expense) =>
              expense.paymentTreatment ===
              "deductProfit"
          )
        ).total;

      const receivedIncome =
        sumConverted(
          partnerIncomesUntilEnd
        ).total;

      const remittedIncome =
        sumConverted(
          partnerTransactionsUntilEnd.filter(
            (transaction) =>
              transaction.type ===
              "incomeRemittance"
          )
        ).total;

      const dueToPartner =
        deposits +
        reimbursableExpenses -
        reimbursements;

      const advanceBalance =
        advances - repaidAdvances;

      const heldIncome =
        receivedIncome - remittedIncome;

      const finalSettlement =
        profitShare +
        dueToPartner -
        profitAdvances -
        advanceBalance -
        deductedExpenses -
        heldIncome;

      return {
        ownershipRatio,
        towerNet,
        profitShare,
        dueToPartner,
        advanceBalance,
        profitAdvances,
        deductedExpenses,
        receivedIncome,
        remittedIncome,
        heldIncome,
        finalSettlement,
      };
    };

  const reportPartners = partners.filter(
    (partner) =>
      towerId === "all" ||
      String(partner.towerId) ===
        String(towerId)
  );

  const partnerSettlements =
    reportPartners.map((partner) => ({
      partner,
      settlement:
        getPartnerSettlement(partner),
    }));

  const allItemsUntilEnd = [
    ...incomes.filter(
      (income) =>
        matchesTower(income) &&
        matchesUntilEndDate(income)
    ),

    ...expenses.filter(
      (expense) =>
        matchesTower(expense) &&
        matchesUntilEndDate(expense)
    ),

    ...fundTransactions.filter(
      (transaction) =>
        matchesTower(transaction) &&
        matchesUntilEndDate(transaction)
    ),
  ];

  const missingRateCount =
    allItemsUntilEnd.filter(
      (item) =>
        item.currency !== reportCurrency &&
        findExchangeRate(item) <= 0
    ).length;

  const selectedTowerName =
    towerId === "all"
      ? "جميع الأبراج"
      : towers.find(
          (tower) =>
            String(tower.id) ===
            String(towerId)
        )?.name || "برج غير معروف";

  const printReport = () => {
    window.print();
  };

  const inputStyle = {
    width: "100%",
    padding: 10,
    marginTop: 6,
    marginBottom: 15,
    boxSizing: "border-box",
    fontSize: 16,
    borderRadius: 7,
    border: "1px solid #64748b",
  };

  const cardStyle = {
    background: "#334155",
    padding: 18,
    borderRadius: 9,
    minWidth: 210,
    flex: "1 1 210px",
  };

  const tableHeaderStyle = {
    padding: 11,
    border: "1px solid #64748b",
    background: "#334155",
    whiteSpace: "nowrap",
  };

  const tableCellStyle = {
    padding: 10,
    border: "1px solid #64748b",
    whiteSpace: "nowrap",
  };

  return (
    <div dir="rtl">
      <style>
        {`
          @media print {
            body {
              background: white !important;
            }

            aside,
            .no-print {
              display: none !important;
            }

            main {
              padding: 0 !important;
              background: white !important;
              color: black !important;
            }

            .report-print {
              background: white !important;
              color: black !important;
              padding: 20px !important;
            }

            .report-print * {
              color: black !important;
              border-color: #555 !important;
            }

            .report-card {
              background: white !important;
              border: 1px solid #555 !important;
              break-inside: avoid;
            }

            table {
              font-size: 11px !important;
            }
          }
        `}
      </style>

      <div className="no-print">
        <h1>📊 التقارير المالية</h1>

        <div
          style={{
            background: "#1e293b",
            padding: 20,
            borderRadius: 10,
            maxWidth: 800,
            marginTop: 20,
          }}
        >
          <h2>🔍 إعداد التقرير</h2>

          <label>من تاريخ</label>

          <input
            type="date"
            value={startDate}
            onChange={(event) =>
              setStartDate(
                event.target.value
              )
            }
            style={inputStyle}
          />

          <label>إلى تاريخ</label>

          <input
            type="date"
            value={endDate}
            onChange={(event) =>
              setEndDate(
                event.target.value
              )
            }
            style={inputStyle}
          />

          <label>البرج</label>

          <select
            value={towerId}
            onChange={(event) =>
              setTowerId(
                event.target.value
              )
            }
            style={inputStyle}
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

          <label>عملة التقرير</label>

          <select
            value={reportCurrency}
            onChange={(event) =>
              setReportCurrency(
                event.target.value
              )
            }
            style={inputStyle}
          >
            <option value="USD">
              دولار أمريكي USD
            </option>

            <option value="SYP">
              ليرة سورية SYP
            </option>
          </select>

          <button
            onClick={printReport}
            style={{
              padding: "12px 25px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: 7,
              cursor: "pointer",
              fontSize: 16,
            }}
          >
            🖨️ طباعة التقرير
          </button>
        </div>
      </div>

      <div
        className="report-print"
        style={{
          marginTop: 25,
        }}
      >
        <div
          style={{
            textAlign: "center",
            background: "#1e293b",
            padding: 20,
            borderRadius: 10,
          }}
          className="report-card"
        >
          <h1>🏢 TowerManager</h1>

          <h2>التقرير المالي الشامل</h2>

          <p>
            البرج:{" "}
            <strong>
              {selectedTowerName}
            </strong>
          </p>

          <p>
            الفترة:{" "}
            <strong>
              {formatDate(startDate)}
            </strong>{" "}
            إلى{" "}
            <strong>
              {formatDate(endDate)}
            </strong>
          </p>

          <p>
            عملة التقرير:{" "}
            <strong>
              {reportCurrency}
            </strong>
          </p>
        </div>

        {startDate > endDate && (
          <div
            style={{
              background: "#7f1d1d",
              padding: 15,
              borderRadius: 8,
              marginTop: 20,
            }}
          >
            ⚠️ تاريخ البداية أكبر من تاريخ
            النهاية.
          </div>
        )}

        {missingRateCount > 0 && (
          <div
            style={{
              background: "#78350f",
              padding: 15,
              borderRadius: 8,
              marginTop: 20,
            }}
          >
            <strong>
              ⚠️ يوجد {missingRateCount} عملية
              لا يمكن تحويلها إلى{" "}
              {reportCurrency} بسبب عدم وجود
              سعر صرف محفوظ.
            </strong>

            <p>
              أضف أسعار الصرف القديمة من صفحة
              الإعدادات حتى تصبح الحسابات كاملة.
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
          className="report-card"
        >
          <h2>📈 نتيجة النشاط خلال الفترة</h2>

          <div
            style={{
              display: "flex",
              gap: 15,
              flexWrap: "wrap",
            }}
          >
            <div style={cardStyle}>
              <h3>إجمالي الإيرادات</h3>

              <h2 style={{ color: "#86efac" }}>
                {formatNumber(
                  incomeSummary.total
                )}{" "}
                {reportCurrency}
              </h2>
            </div>

            <div style={cardStyle}>
              <h3>إجمالي المصروفات</h3>

              <h2 style={{ color: "#fca5a5" }}>
                {formatNumber(
                  expenseSummary.total
                )}{" "}
                {reportCurrency}
              </h2>
            </div>

            <div style={cardStyle}>
              <h3>صافي الربح أو الخسارة</h3>

              <h2
                style={{
                  color:
                    netProfit >= 0
                      ? "#86efac"
                      : "#fca5a5",
                }}
              >
                {formatNumber(netProfit)}{" "}
                {reportCurrency}
              </h2>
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
          className="report-card"
        >
          <h2>📥 مكان الإيرادات خلال الفترة</h2>

          <div
            style={{
              display: "flex",
              gap: 15,
              flexWrap: "wrap",
            }}
          >
            <div style={cardStyle}>
              <h3>💼 دخل إلى الصندوق</h3>

              <h2>
                {formatNumber(
                  directFundIncomeSummary.total
                )}{" "}
                {reportCurrency}
              </h2>
            </div>

            <div style={cardStyle}>
              <h3>👤 استلمه الشركاء</h3>

              <h2>
                {formatNumber(
                  partnerReceivedIncomeSummary.total
                )}{" "}
                {reportCurrency}
              </h2>
            </div>

            <div style={cardStyle}>
              <h3>🏦 استلمته جهة أخرى</h3>

              <h2>
                {formatNumber(
                  otherReceivedIncomeSummary.total
                )}{" "}
                {reportCurrency}
              </h2>
            </div>

            <div style={cardStyle}>
              <h3>⚠️ مستلم غير محدد</h3>

              <h2>
                {formatNumber(
                  unassignedIncomeSummary.total
                )}{" "}
                {reportCurrency}
              </h2>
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
          className="report-card"
        >
          <h2>💼 تقرير صندوق البرج</h2>

          <div
            style={{
              display: "flex",
              gap: 15,
              flexWrap: "wrap",
            }}
          >
            <div style={cardStyle}>
              <h3>
                الإيرادات المباشرة للصندوق
              </h3>

              <h2>
                {formatNumber(
                  directFundIncomeSummary.total
                )}{" "}
                {reportCurrency}
              </h2>
            </div>

            <div style={cardStyle}>
              <h3>
                حركات داخلة للصندوق
              </h3>

              <h2 style={{ color: "#86efac" }}>
                {formatNumber(
                  fundInSummary.total
                )}{" "}
                {reportCurrency}
              </h2>
            </div>

            <div style={cardStyle}>
              <h3>
                حركات خارجة من الصندوق
              </h3>

              <h2 style={{ color: "#fca5a5" }}>
                {formatNumber(
                  fundOutSummary.total
                )}{" "}
                {reportCurrency}
              </h2>
            </div>

            <div style={cardStyle}>
              <h3>
                مصروفات دفعها الصندوق
              </h3>

              <h2 style={{ color: "#fca5a5" }}>
                {formatNumber(
                  expensesPaidFromFundSummary.total
                )}{" "}
                {reportCurrency}
              </h2>
            </div>

            <div style={cardStyle}>
              <h3>
                حركة الصندوق خلال الفترة
              </h3>

              <h2
                style={{
                  color:
                    periodFundMovement >= 0
                      ? "#86efac"
                      : "#fca5a5",
                }}
              >
                {formatNumber(
                  periodFundMovement
                )}{" "}
                {reportCurrency}
              </h2>
            </div>

            <div style={cardStyle}>
              <h3>
                رصيد الصندوق حتى نهاية التقرير
              </h3>

              <h2
                style={{
                  color:
                    endingFundBalance >= 0
                      ? "#86efac"
                      : "#fca5a5",
                }}
              >
                {formatNumber(
                  endingFundBalance
                )}{" "}
                {reportCurrency}
              </h2>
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
          className="report-card"
        >
          <h2>👥 تسوية حسابات الشركاء</h2>

          <p style={{ color: "#cbd5e1" }}>
            التسوية النهائية تشمل حصة الربح،
            والمستحقات، والسلف، والأرباح المسحوبة
            مقدمًا، والمصروفات المخصومة من الربح،
            والإيرادات المتبقية بحوزة الشريك.
          </p>

          {partnerSettlements.length === 0 ? (
            <p>
              لا يوجد شركاء ضمن التقرير.
            </p>
          ) : (
            <div
              style={{
                overflowX: "auto",
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  marginTop: 15,
                }}
              >
                <thead>
                  <tr>
                    <th style={tableHeaderStyle}>
                      الشريك
                    </th>

                    <th style={tableHeaderStyle}>
                      الملكية
                    </th>

                    <th style={tableHeaderStyle}>
                      حصة الربح
                    </th>

                    <th style={tableHeaderStyle}>
                      مستحق له
                    </th>

                    <th style={tableHeaderStyle}>
                      سلفة بذمته
                    </th>

                    <th style={tableHeaderStyle}>
                      أرباح مقدمًا
                    </th>

                    <th style={tableHeaderStyle}>
                      خصم من الأرباح
                    </th>

                    <th style={tableHeaderStyle}>
                      إيرادات بحوزته
                    </th>

                    <th style={tableHeaderStyle}>
                      التسوية النهائية
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {partnerSettlements.map(
                    ({
                      partner,
                      settlement,
                    }) => (
                      <tr key={partner.id}>
                        <td style={tableCellStyle}>
                          {partner.name}
                        </td>

                        <td style={tableCellStyle}>
                          {formatNumber(
                            settlement.ownershipRatio *
                              100,
                            4
                          )}
                          %
                        </td>

                        <td style={tableCellStyle}>
                          {formatNumber(
                            settlement.profitShare
                          )}
                        </td>

                        <td style={tableCellStyle}>
                          {formatNumber(
                            settlement.dueToPartner
                          )}
                        </td>

                        <td style={tableCellStyle}>
                          {formatNumber(
                            settlement.advanceBalance
                          )}
                        </td>

                        <td style={tableCellStyle}>
                          {formatNumber(
                            settlement.profitAdvances
                          )}
                        </td>

                        <td style={tableCellStyle}>
                          {formatNumber(
                            settlement.deductedExpenses
                          )}
                        </td>

                        <td style={tableCellStyle}>
                          {formatNumber(
                            settlement.heldIncome
                          )}
                        </td>

                        <td
                          style={{
                            ...tableCellStyle,
                            fontWeight: "bold",
                            color:
                              settlement.finalSettlement >=
                              0
                                ? "#86efac"
                                : "#fca5a5",
                          }}
                        >
                          {formatNumber(
                            settlement.finalSettlement
                          )}{" "}
                          {reportCurrency}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}

          <p
            style={{
              marginTop: 15,
              color: "#cbd5e1",
            }}
          >
            المبلغ الموجب يعني أن للشريك مبلغًا
            مستحقًا، والمبلغ السالب يعني أن عليه
            مبلغًا للشركة أو للصندوق.
          </p>
        </div>

        <div
          style={{
            background: "#1e293b",
            padding: 20,
            borderRadius: 10,
            marginTop: 25,
          }}
          className="report-card"
        >
          <h2>📋 عدد العمليات خلال الفترة</h2>

          <div
            style={{
              display: "flex",
              gap: 15,
              flexWrap: "wrap",
            }}
          >
            <div style={cardStyle}>
              <h3>عمليات الإيراد</h3>
              <h2>{filteredIncomes.length}</h2>
            </div>

            <div style={cardStyle}>
              <h3>عمليات المصروف</h3>
              <h2>{filteredExpenses.length}</h2>
            </div>

            <div style={cardStyle}>
              <h3>حركات الصندوق</h3>

              <h2>
                {
                  filteredFundTransactions.length
                }
              </h2>
            </div>
          </div>
        </div>

        <div
          style={{
            textAlign: "center",
            marginTop: 35,
            padding: 15,
            color: "#cbd5e1",
          }}
        >
          تم إنشاء التقرير بتاريخ{" "}
          {formatDate(getToday())} بواسطة برنامج
          TowerManager
        </div>
      </div>
    </div>
  );
}

export default Reports;