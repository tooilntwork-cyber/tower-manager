import { useMemo, useState } from "react";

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

  const month = String(
    now.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    now.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getMonthStart = () => {
  return `${getToday().slice(0, 7)}-01`;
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

const formatDate = (value) => {
  if (!value) {
    return "غير محدد";
  }

  try {
    const cleanDate = String(
      value
    ).slice(0, 10);

    return new Date(
      `${cleanDate}T00:00:00`
    ).toLocaleDateString("ar-SY");
  } catch {
    return value;
  }
};

const getRecordDate = (record) => {
  return String(
    record.date ||
      record.createdAt ||
      ""
  ).slice(0, 10);
};

const getOwnershipPercentage = (
  partner
) => {
  if (
    partner.ownershipPercentage !==
    undefined
  ) {
    return Number(
      partner.ownershipPercentage ||
        0
    );
  }

  if (
    partner.sharePercentage !==
    undefined
  ) {
    const value = Number(
      partner.sharePercentage || 0
    );

    return value <= 1
      ? value * 100
      : value;
  }

  if (
    partner.percentage !== undefined
  ) {
    const value = Number(
      partner.percentage || 0
    );

    return value <= 1
      ? value * 100
      : value;
  }

  if (
    partner.ownership !== undefined
  ) {
    const value = Number(
      partner.ownership || 0
    );

    return value <= 1
      ? value * 100
      : value;
  }

  if (partner.share !== undefined) {
    const value = Number(
      partner.share || 0
    );

    return value <= 1
      ? value * 100
      : value;
  }

  if (
    Number(
      partner.shareNumerator
    ) > 0 &&
    Number(
      partner.shareDenominator
    ) > 0
  ) {
    return (
      Number(
        partner.shareNumerator
      ) /
      Number(
        partner.shareDenominator
      )
    ) * 100;
  }

  return 0;
};

const transactionDirections = {
  fundDeposit: "in",
  partnerDeposit: "in",
  incomeRemittance: "in",
  contribution: "in",
  repayAdvance: "in",

  reimbursement: "out",
  advance: "out",
  profitAdvance: "out",
  fundWithdrawal: "out",
};

const transactionNames = {
  fundDeposit:
    "إيداع مباشر في الصندوق",

  partnerDeposit:
    "إيداع شريك في الصندوق",

  incomeRemittance:
    "تسليم إيرادات من شريك",

  contribution:
    "مساهمة إضافية من شريك",

  repayAdvance:
    "تسديد سلفة من شريك",

  reimbursement:
    "إرجاع مصروف إلى شريك",

  advance:
    "سلفة لشريك",

  profitAdvance:
    "دفعة أرباح مقدمًا",

  fundWithdrawal:
    "سحب أو تسوية من الصندوق",
};

function Reports() {
  const towers = readArray("towers");
  const partners = readArray("partners");
  const incomes = readArray("incomes");
  const expenses = readArray("expenses");

  const fundTransactions = readArray(
    "fundTransactions"
  );

  const exchangeRates = readArray(
    "exchangeRates"
  );

  const [
    towerFilter,
    setTowerFilter,
  ] = useState("all");

  const [
    dateFrom,
    setDateFrom,
  ] = useState(getMonthStart());

  const [
    dateTo,
    setDateTo,
  ] = useState(getToday());

  const [
    reportCurrency,
    setReportCurrency,
  ] = useState("USD");

  const [
    detailType,
    setDetailType,
  ] = useState("all");

  const [
    searchTerm,
    setSearchTerm,
  ] = useState("");

  const getTowerName = (
    towerId
  ) => {
    return (
      towers.find(
        (tower) =>
          String(tower.id) ===
          String(towerId)
      )?.name ||
      "برج غير معروف"
    );
  };

  const getRateValue = (rate) => {
    return Number(
      rate.mid ||
        rate.rate ||
        rate.value ||
        rate.usdToSyp ||
        rate.usdRate ||
        rate.buy ||
        rate.sell ||
        0
    );
  };

  const findHistoricalRate = (
    operationDate
  ) => {
    const matchingRate =
      exchangeRates
        .filter((rate) => {
          return (
            rate.date &&
            rate.date <=
              operationDate &&
            getRateValue(rate) > 0
          );
        })
        .sort((a, b) =>
          String(
            b.date
          ).localeCompare(
            String(a.date)
          )
        )[0];

    return matchingRate
      ? getRateValue(matchingRate)
      : 0;
  };

  const getRecordRate = (
    record
  ) => {
    const snapshot = Number(
      record.exchangeRateValue ||
        record.exchangeRate ||
        record.rateSnapshot ||
        record.usdRate ||
        0
    );

    if (snapshot > 0) {
      return snapshot;
    }

    return findHistoricalRate(
      getRecordDate(record)
    );
  };

  const convertRecordAmount = (
    record
  ) => {
    const amount = Number(
      record.amount || 0
    );

    const sourceCurrency =
      record.currency || "USD";

    if (
      sourceCurrency ===
      reportCurrency
    ) {
      return amount;
    }

    const rate =
      getRecordRate(record);

    if (rate <= 0) {
      return 0;
    }

    if (
      sourceCurrency === "USD" &&
      reportCurrency === "SYP"
    ) {
      return amount * rate;
    }

    if (
      sourceCurrency === "SYP" &&
      reportCurrency === "USD"
    ) {
      return amount / rate;
    }

    return amount;
  };

  const isInsidePeriod = (
    record
  ) => {
    const recordDate =
      getRecordDate(record);

    if (!recordDate) {
      return false;
    }

    const afterStart =
      !dateFrom ||
      recordDate >= dateFrom;

    const beforeEnd =
      !dateTo ||
      recordDate <= dateTo;

    return (
      afterStart &&
      beforeEnd
    );
  };

  const matchesSelectedTower = (
    record
  ) => {
    return (
      towerFilter === "all" ||
      String(record.towerId) ===
        String(towerFilter)
    );
  };

  const filteredIncomes =
    useMemo(() => {
      return incomes.filter(
        (income) =>
          matchesSelectedTower(
            income
          ) &&
          isInsidePeriod(income)
      );
    }, [
      incomes,
      towerFilter,
      dateFrom,
      dateTo,
    ]);

  const filteredExpenses =
    useMemo(() => {
      return expenses.filter(
        (expense) =>
          matchesSelectedTower(
            expense
          ) &&
          isInsidePeriod(expense)
      );
    }, [
      expenses,
      towerFilter,
      dateFrom,
      dateTo,
    ]);

  const filteredFundTransactions =
    useMemo(() => {
      return fundTransactions.filter(
        (transaction) =>
          matchesSelectedTower(
            transaction
          ) &&
          isInsidePeriod(
            transaction
          )
      );
    }, [
      fundTransactions,
      towerFilter,
      dateFrom,
      dateTo,
    ]);

  const totalIncome =
    filteredIncomes.reduce(
      (total, income) =>
        total +
        convertRecordAmount(
          income
        ),
      0
    );

  const totalExpenses =
    filteredExpenses.reduce(
      (total, expense) =>
        total +
        convertRecordAmount(
          expense
        ),
      0
    );

  const totalFundIncoming =
    filteredFundTransactions
      .filter(
        (transaction) => {
          const direction =
            transaction.direction ||
            transactionDirections[
              transaction.type
            ] ||
            "in";

          return (
            direction === "in"
          );
        }
      )
      .reduce(
        (total, transaction) =>
          total +
          convertRecordAmount(
            transaction
          ),
        0
      );

  const totalFundOutgoing =
    filteredFundTransactions
      .filter(
        (transaction) => {
          const direction =
            transaction.direction ||
            transactionDirections[
              transaction.type
            ] ||
            "in";

          return (
            direction === "out"
          );
        }
      )
      .reduce(
        (total, transaction) =>
          total +
          convertRecordAmount(
            transaction
          ),
        0
      );

  const netProfit =
    totalIncome -
    totalExpenses;

  const netFundMovement =
    totalFundIncoming -
    totalFundOutgoing;

  const missingRateCount =
    [
      ...filteredIncomes,
      ...filteredExpenses,
      ...filteredFundTransactions,
    ].filter((record) => {
      const sourceCurrency =
        record.currency || "USD";

      return (
        sourceCurrency !==
          reportCurrency &&
        getRecordRate(record) <= 0
      );
    }).length;

  const visibleTowers =
    towerFilter === "all"
      ? towers
      : towers.filter(
          (tower) =>
            String(tower.id) ===
            String(towerFilter)
        );

  const towerSummary =
    useMemo(() => {
      return visibleTowers.map(
        (tower) => {
          const towerIncomes =
            filteredIncomes.filter(
              (income) =>
                String(
                  income.towerId
                ) ===
                String(tower.id)
            );

          const towerExpenses =
            filteredExpenses.filter(
              (expense) =>
                String(
                  expense.towerId
                ) ===
                String(tower.id)
            );

          const incomeTotal =
            towerIncomes.reduce(
              (total, income) =>
                total +
                convertRecordAmount(
                  income
                ),
              0
            );

          const expenseTotal =
            towerExpenses.reduce(
              (total, expense) =>
                total +
                convertRecordAmount(
                  expense
                ),
              0
            );

          return {
            ...tower,

            incomeTotal,
            expenseTotal,

            profit:
              incomeTotal -
              expenseTotal,

            recordsCount:
              towerIncomes.length +
              towerExpenses.length,
          };
        }
      );
    }, [
      visibleTowers,
      filteredIncomes,
      filteredExpenses,
      reportCurrency,
      exchangeRates,
    ]);

  const getPartnerTransactionTotal = (
    partner,
    types
  ) => {
    return filteredFundTransactions
      .filter(
        (transaction) =>
          String(
            transaction.partnerId
          ) ===
            String(partner.id) &&
          String(
            transaction.towerId
          ) ===
            String(
              partner.towerId
            ) &&
          types.includes(
            transaction.type
          )
      )
      .reduce(
        (
          total,
          transaction
        ) =>
          total +
          convertRecordAmount(
            transaction
          ),
        0
      );
  };

  const partnerSettlementRows =
    useMemo(() => {
      const visiblePartners =
        partners.filter(
          (partner) =>
            towerFilter ===
              "all" ||
            String(
              partner.towerId
            ) ===
              String(
                towerFilter
              )
        );

      return visiblePartners.map(
        (partner) => {
          const towerData =
            towerSummary.find(
              (tower) =>
                String(
                  tower.id
                ) ===
                String(
                  partner.towerId
                )
            );

          const ownership =
            getOwnershipPercentage(
              partner
            );

          const towerProfit =
            Number(
              towerData?.profit || 0
            );

          const profitShare =
            towerProfit *
            (ownership / 100);

          const reimbursableExpenses =
            filteredExpenses
              .filter(
                (expense) =>
                  String(
                    expense.towerId
                  ) ===
                    String(
                      partner.towerId
                    ) &&
                  String(
                    expense.payerPartnerId
                  ) ===
                    String(
                      partner.id
                    ) &&
                  expense.payerType ===
                    "partner" &&
                  expense.paymentTreatment ===
                    "reimbursable"
              )
              .reduce(
                (
                  total,
                  expense
                ) =>
                  total +
                  convertRecordAmount(
                    expense
                  ),
                0
              );

          const incomeReceived =
            filteredIncomes
              .filter(
                (income) =>
                  String(
                    income.towerId
                  ) ===
                    String(
                      partner.towerId
                    ) &&
                  String(
                    income.receiverPartnerId
                  ) ===
                    String(
                      partner.id
                    ) &&
                  income.receiverType ===
                    "partner"
              )
              .reduce(
                (
                  total,
                  income
                ) =>
                  total +
                  convertRecordAmount(
                    income
                  ),
                0
              );

          const partnerDeposits =
            getPartnerTransactionTotal(
              partner,
              ["partnerDeposit"]
            );

          const reimbursements =
            getPartnerTransactionTotal(
              partner,
              ["reimbursement"]
            );

          const remittedIncome =
            getPartnerTransactionTotal(
              partner,
              ["incomeRemittance"]
            );

          const advances =
            getPartnerTransactionTotal(
              partner,
              ["advance"]
            );

          const repaidAdvances =
            getPartnerTransactionTotal(
              partner,
              ["repayAdvance"]
            );

          const profitAdvances =
            getPartnerTransactionTotal(
              partner,
              ["profitAdvance"]
            );

          const dueToPartner =
            reimbursableExpenses +
            partnerDeposits -
            reimbursements;

          const heldIncome =
            incomeReceived -
            remittedIncome;

          const activeAdvance =
            advances -
            repaidAdvances;

          const finalSettlement =
            profitShare +
            dueToPartner -
            heldIncome -
            activeAdvance -
            profitAdvances;

          return {
            ...partner,
            ownership,
            towerName:
              partner.towerName ||
              getTowerName(
                partner.towerId
              ),
            towerProfit,
            profitShare,
            dueToPartner,
            heldIncome,
            activeAdvance,
            profitAdvances,
            finalSettlement,
          };
        }
      );
    }, [
      partners,
      towerFilter,
      towerSummary,
      filteredIncomes,
      filteredExpenses,
      filteredFundTransactions,
      reportCurrency,
    ]);

  const detailedRecords =
    useMemo(() => {
      const incomeRecords =
        filteredIncomes.map(
          (income) => ({
            id:
              income.id ||
              `income-${Math.random()}`,

            recordType: "income",
            recordTypeName: "إيراد",
            icon: "💰",
            direction: "in",

            towerId:
              income.towerId,

            towerName:
              income.towerName ||
              getTowerName(
                income.towerId
              ),

            date:
              getRecordDate(
                income
              ),

            title:
              income.sourceName ||
              income.category ||
              income.incomeType ||
              "إيراد",

            details:
              income.description ||
              income.notes ||
              "",

            partnerName:
              income.receiverPartnerName ||
              "",

            originalAmount:
              Number(
                income.amount || 0
              ),

            originalCurrency:
              income.currency ||
              "USD",

            convertedAmount:
              convertRecordAmount(
                income
              ),
          })
        );

      const expenseRecords =
        filteredExpenses.map(
          (expense) => ({
            id:
              expense.id ||
              `expense-${Math.random()}`,

            recordType:
              "expense",

            recordTypeName:
              "مصروف",

            icon: "🛠️",
            direction: "out",

            towerId:
              expense.towerId,

            towerName:
              expense.towerName ||
              getTowerName(
                expense.towerId
              ),

            date:
              getRecordDate(
                expense
              ),

            title:
              expense.itemName ||
              expense.mainCategory ||
              expense.category ||
              "مصروف",

            details:
              expense.description ||
              expense.notes ||
              "",

            partnerName:
              expense.payerPartnerName ||
              "",

            originalAmount:
              Number(
                expense.amount || 0
              ),

            originalCurrency:
              expense.currency ||
              "USD",

            convertedAmount:
              convertRecordAmount(
                expense
              ),
          })
        );

      const fundRecords =
        filteredFundTransactions.map(
          (transaction) => {
            const direction =
              transaction.direction ||
              transactionDirections[
                transaction.type
              ] ||
              "in";

            return {
              id:
                transaction.id ||
                `fund-${Math.random()}`,

              recordType: "fund",
              recordTypeName:
                "حركة صندوق",

              icon:
                direction === "out"
                  ? "📤"
                  : "📥",

              direction,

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
                transactionNames[
                  transaction.type
                ] ||
                "حركة صندوق",

              details:
                transaction.notes ||
                transaction.referenceNumber ||
                "",

              partnerName:
                transaction.partnerName ||
                "",

              originalAmount:
                Number(
                  transaction.amount ||
                    0
                ),

              originalCurrency:
                transaction.currency ||
                "USD",

              convertedAmount:
                convertRecordAmount(
                  transaction
                ),
            };
          }
        );

      return [
        ...incomeRecords,
        ...expenseRecords,
        ...fundRecords,
      ].sort((a, b) =>
        String(
          b.date || ""
        ).localeCompare(
          String(a.date || "")
        )
      );
    }, [
      filteredIncomes,
      filteredExpenses,
      filteredFundTransactions,
      reportCurrency,
    ]);

  const visibleDetailedRecords =
    useMemo(() => {
      const normalizedSearch =
        searchTerm
          .trim()
          .toLowerCase();

      return detailedRecords.filter(
        (record) => {
          const matchesType =
            detailType === "all" ||
            record.recordType ===
              detailType;

          const text = [
            record.recordTypeName,
            record.towerName,
            record.title,
            record.details,
            record.partnerName,
            record.originalAmount,
            record.originalCurrency,
            record.date,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          const matchesSearch =
            !normalizedSearch ||
            text.includes(
              normalizedSearch
            );

          return (
            matchesType &&
            matchesSearch
          );
        }
      );
    }, [
      detailedRecords,
      detailType,
      searchTerm,
    ]);

  const exportCsv = () => {
    const csvCell = (value) => {
      return `"${String(
        value ?? ""
      ).replace(/"/g, '""')}"`;
    };

    const rows = [
      [
        "النوع",
        "البرج",
        "التاريخ",
        "البيان",
        "الشريك",
        "المبلغ الأصلي",
        "العملة الأصلية",
        `المبلغ ${reportCurrency}`,
      ],

      ...visibleDetailedRecords.map(
        (record) => [
          record.recordTypeName,
          record.towerName,
          record.date,
          record.title,
          record.partnerName,
          record.originalAmount,
          record.originalCurrency,
          record.convertedAmount,
        ]
      ),
    ];

    const csv =
      "\uFEFF" +
      rows
        .map((row) =>
          row
            .map(csvCell)
            .join(",")
        )
        .join("\n");

    const blob = new Blob(
      [csv],
      {
        type:
          "text/csv;charset=utf-8",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      `TowerManager-Report-${getToday()}.csv`;

    document.body.appendChild(
      link
    );

    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const totalRecordsCount =
    filteredIncomes.length +
    filteredExpenses.length +
    filteredFundTransactions.length;

  return (
    <div
      className="reports-page"
      dir="rtl"
    >
      <style>{`
        .reports-page {
          width: 100%;
          max-width: 1550px;
          margin: 0 auto;
        }

        .reports-header,
        .reports-section,
        .reports-filters {
          border: 1px solid var(--border-main);
          border-radius: var(--radius-large);
          background: var(--bg-card);
          box-shadow: var(--shadow-card);
        }

        .reports-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          flex-wrap: wrap;
          padding: 24px;
          border-color: rgba(34, 197, 94, 0.23);
          background: linear-gradient(
            135deg,
            rgba(18, 78, 68, 0.95),
            rgba(10, 28, 48, 0.98)
          );
        }

        .reports-header h1 {
          margin: 0;
          font-size: 29px;
        }

        .reports-header p {
          margin: 8px 0 0;
          color: var(--text-secondary);
        }

        .reports-header-actions {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
        }

        .report-primary-button,
        .report-secondary-button {
          min-height: 43px;
          padding: 9px 15px;
          border-radius: 10px;
          color: white;
          font-weight: 800;
          cursor: pointer;
        }

        .report-primary-button {
          border: 1px solid rgba(74, 222, 128, 0.38);
          background: linear-gradient(
            135deg,
            #15803d,
            #22c55e
          );
        }

        .report-secondary-button {
          border: 1px solid var(--border-main);
          background: rgba(148, 163, 184, 0.09);
        }

        .reports-filters,
        .reports-section {
          margin-top: 18px;
          padding: 20px;
        }

        .reports-filter-grid {
          display: grid;
          grid-template-columns: repeat(
            5,
            minmax(165px, 1fr)
          );
          gap: 13px;
        }

        .reports-field {
          display: flex;
          flex-direction: column;
        }

        .reports-field label {
          margin-bottom: 7px;
          color: var(--text-secondary);
          font-size: 13px;
          font-weight: 700;
        }

        .reports-input {
          width: 100%;
          min-height: 43px;
          padding: 9px 11px;
          border: 1px solid var(--border-strong);
          border-radius: 10px;
          background: rgba(9, 23, 41, 0.94);
          color: white;
          font-size: 14px;
        }

        .report-filter-actions {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
          margin-top: 14px;
        }

        .reports-warning {
          margin-top: 14px;
          padding: 13px 15px;
          border: 1px solid rgba(245, 158, 11, 0.3);
          border-radius: 11px;
          background: rgba(245, 158, 11, 0.1);
          color: #fde68a;
        }

        .reports-stats {
          display: grid;
          grid-template-columns: repeat(
            6,
            minmax(145px, 1fr)
          );
          gap: 13px;
          margin-top: 18px;
        }

        .report-stat {
          padding: 17px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: var(--bg-card);
        }

        .report-stat span {
          color: var(--text-secondary);
          font-size: 12px;
        }

        .report-stat strong {
          display: block;
          margin-top: 11px;
          font-size: 20px;
        }

        .report-green {
          color: #4ade80;
        }

        .report-red {
          color: #f87171;
        }

        .report-blue {
          color: #60a5fa;
        }

        .report-yellow {
          color: #facc15;
        }

        .report-section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }

        .report-section-header h2 {
          margin: 0;
          font-size: 21px;
        }

        .report-section-header p {
          margin: 5px 0 0;
          color: var(--text-muted);
          font-size: 12px;
        }

        .tower-report-grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(260px, 1fr)
          );
          gap: 13px;
        }

        .tower-report-card {
          padding: 17px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: linear-gradient(
            135deg,
            rgba(17, 49, 69, 0.94),
            rgba(9, 24, 42, 0.96)
          );
        }

        .tower-report-card h3 {
          margin: 0 0 14px;
        }

        .tower-report-line {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 9px 0;
          border-top: 1px solid var(--border-main);
          font-size: 13px;
        }

        .report-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .report-table {
          width: 100%;
          min-width: 1050px;
          border-collapse: collapse;
        }

        .report-table th,
        .report-table td {
          padding: 11px 10px;
          border-bottom: 1px solid var(--border-main);
          text-align: right;
          white-space: nowrap;
          font-size: 12px;
        }

        .report-table th {
          background: rgba(15, 37, 60, 0.92);
          color: #bfdbfe;
        }

        .report-table tbody tr:hover {
          background: rgba(59, 130, 246, 0.06);
        }

        .settlement-positive {
          color: #4ade80;
          font-weight: 800;
        }

        .settlement-negative {
          color: #f87171;
          font-weight: 800;
        }

        .details-controls {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
        }

        .details-controls .reports-input {
          width: auto;
          min-width: 210px;
        }

        .report-records-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .report-record-card {
          display: grid;
          grid-template-columns:
            minmax(240px, 1.4fr)
            minmax(180px, 0.9fr)
            minmax(170px, 0.8fr);
          align-items: center;
          gap: 14px;
          padding: 15px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: rgba(9, 24, 42, 0.7);
        }

        .report-record-main {
          display: flex;
          align-items: flex-start;
          gap: 11px;
        }

        .report-record-icon {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 12px;
          background: rgba(59, 130, 246, 0.12);
          font-size: 19px;
        }

        .report-record-main h3 {
          margin: 0;
          font-size: 15px;
        }

        .report-record-main p {
          margin: 5px 0 0;
          color: var(--text-muted);
          font-size: 11px;
          line-height: 1.5;
        }

        .report-record-details {
          color: var(--text-secondary);
          font-size: 12px;
          line-height: 1.8;
        }

        .report-record-amount {
          text-align: center;
          font-size: 18px;
          font-weight: 800;
        }

        .reports-empty {
          padding: 32px;
          border: 1px dashed var(--border-strong);
          border-radius: var(--radius-medium);
          text-align: center;
          color: var(--text-muted);
        }

        @media (max-width: 1250px) {
          .reports-filter-grid {
            grid-template-columns: repeat(
              3,
              minmax(170px, 1fr)
            );
          }

          .reports-stats {
            grid-template-columns: repeat(
              3,
              minmax(145px, 1fr)
            );
          }
        }

        @media (max-width: 760px) {
          .reports-header {
            padding: 18px;
          }

          .reports-header h1 {
            font-size: 24px;
          }

          .reports-header-actions {
            width: 100%;
          }

          .reports-header-actions button {
            flex: 1;
          }

          .reports-filter-grid,
          .reports-stats {
            grid-template-columns: repeat(
              2,
              minmax(135px, 1fr)
            );
          }

          .reports-section,
          .reports-filters {
            padding: 15px;
          }

          .details-controls,
          .details-controls .reports-input {
            width: 100%;
            min-width: 0;
          }

          .report-record-card {
            display: flex;
            flex-direction: column;
            align-items: stretch;
          }

          .report-record-amount {
            padding-top: 10px;
            border-top: 1px solid var(--border-main);
            text-align: right;
          }
        }

        @media (max-width: 430px) {
          .reports-filter-grid,
          .reports-stats {
            grid-template-columns: 1fr;
          }
        }

        @media print {
          body {
            background: white !important;
            color: black !important;
          }

          .sidebar,
          .reports-header-actions,
          .report-filter-actions,
          .details-controls {
            display: none !important;
          }

          .reports-page {
            max-width: 100%;
          }

          .reports-header,
          .reports-section,
          .reports-filters,
          .report-stat,
          .tower-report-card {
            box-shadow: none !important;
            background: white !important;
            color: black !important;
            border-color: #aaa !important;
          }

          .reports-input {
            background: white !important;
            color: black !important;
          }

          .report-table th {
            background: #eee !important;
            color: black !important;
          }
        }
      `}</style>

      <section className="reports-header">
        <div>
          <h1>📊 التقارير المالية</h1>

          <p>
            تقرير الإيرادات والمصروفات والأرباح وحسابات الشركاء
          </p>
        </div>

        <div className="reports-header-actions">
          <button
            type="button"
            className="report-secondary-button"
            onClick={exportCsv}
          >
            📥 تصدير CSV
          </button>

          <button
            type="button"
            className="report-primary-button"
            onClick={() =>
              window.print()
            }
          >
            🖨️ طباعة التقرير
          </button>
        </div>
      </section>

      <section className="reports-filters">
        <div className="reports-filter-grid">
          <div className="reports-field">
            <label>البرج</label>

            <select
              className="reports-input"
              value={towerFilter}
              onChange={(event) =>
                setTowerFilter(
                  event.target.value
                )
              }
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
          </div>

          <div className="reports-field">
            <label>من تاريخ</label>

            <input
              className="reports-input"
              type="date"
              value={dateFrom}
              onChange={(event) =>
                setDateFrom(
                  event.target.value
                )
              }
            />
          </div>

          <div className="reports-field">
            <label>إلى تاريخ</label>

            <input
              className="reports-input"
              type="date"
              value={dateTo}
              onChange={(event) =>
                setDateTo(
                  event.target.value
                )
              }
            />
          </div>

          <div className="reports-field">
            <label>عملة التقرير</label>

            <select
              className="reports-input"
              value={reportCurrency}
              onChange={(event) =>
                setReportCurrency(
                  event.target.value
                )
              }
            >
              <option value="USD">
                دولار أمريكي USD
              </option>

              <option value="SYP">
                ليرة سورية SYP
              </option>
            </select>
          </div>

          <div className="reports-field">
            <label>عدد السجلات</label>

            <div className="reports-input">
              {totalRecordsCount} سجل
            </div>
          </div>
        </div>

        <div className="report-filter-actions">
          <button
            type="button"
            className="report-secondary-button"
            onClick={() => {
              setDateFrom(
                getMonthStart()
              );

              setDateTo(
                getToday()
              );
            }}
          >
            الشهر الحالي
          </button>

          <button
            type="button"
            className="report-secondary-button"
            onClick={() => {
              setDateFrom("");
              setDateTo("");
            }}
          >
            كل الفترات
          </button>
        </div>

        {missingRateCount > 0 && (
          <div className="reports-warning">
            ⚠ يوجد {missingRateCount} سجل بعملة مختلفة لا يملك سعر صرف محفوظًا، لذلك لم يدخل في المجموع المحول.
          </div>
        )}
      </section>

      <section className="reports-stats">
        <div className="report-stat">
          <span>إجمالي الإيرادات</span>

          <strong className="report-green">
            {formatNumber(
              totalIncome
            )}{" "}
            {reportCurrency}
          </strong>
        </div>

        <div className="report-stat">
          <span>إجمالي المصروفات</span>

          <strong className="report-red">
            {formatNumber(
              totalExpenses
            )}{" "}
            {reportCurrency}
          </strong>
        </div>

        <div className="report-stat">
          <span>صافي الربح</span>

          <strong
            className={
              netProfit >= 0
                ? "report-green"
                : "report-red"
            }
          >
            {formatNumber(
              netProfit
            )}{" "}
            {reportCurrency}
          </strong>
        </div>

        <div className="report-stat">
          <span>داخل الصندوق</span>

          <strong className="report-blue">
            {formatNumber(
              totalFundIncoming
            )}{" "}
            {reportCurrency}
          </strong>
        </div>

        <div className="report-stat">
          <span>خارج الصندوق</span>

          <strong className="report-yellow">
            {formatNumber(
              totalFundOutgoing
            )}{" "}
            {reportCurrency}
          </strong>
        </div>

        <div className="report-stat">
          <span>صافي حركة الصندوق</span>

          <strong
            className={
              netFundMovement >= 0
                ? "report-blue"
                : "report-red"
            }
          >
            {formatNumber(
              netFundMovement
            )}{" "}
            {reportCurrency}
          </strong>
        </div>
      </section>

      <section className="reports-section">
        <div className="report-section-header">
          <div>
            <h2>🗼 ملخص الأبراج</h2>

            <p>
              الإيرادات والمصروفات وصافي الربح لكل برج
            </p>
          </div>
        </div>

        {towerSummary.length === 0 ? (
          <div className="reports-empty">
            لا توجد أبراج مسجلة.
          </div>
        ) : (
          <div className="tower-report-grid">
            {towerSummary.map(
              (tower) => (
                <article
                  key={tower.id}
                  className="tower-report-card"
                >
                  <h3>
                    🗼 {tower.name}
                  </h3>

                  <div className="tower-report-line">
                    <span>
                      الإيرادات
                    </span>

                    <strong className="report-green">
                      {formatNumber(
                        tower.incomeTotal
                      )}{" "}
                      {reportCurrency}
                    </strong>
                  </div>

                  <div className="tower-report-line">
                    <span>
                      المصروفات
                    </span>

                    <strong className="report-red">
                      {formatNumber(
                        tower.expenseTotal
                      )}{" "}
                      {reportCurrency}
                    </strong>
                  </div>

                  <div className="tower-report-line">
                    <span>
                      صافي الربح
                    </span>

                    <strong
                      className={
                        tower.profit >= 0
                          ? "report-green"
                          : "report-red"
                      }
                    >
                      {formatNumber(
                        tower.profit
                      )}{" "}
                      {reportCurrency}
                    </strong>
                  </div>

                  <div className="tower-report-line">
                    <span>
                      عدد السجلات
                    </span>

                    <strong>
                      {
                        tower.recordsCount
                      }
                    </strong>
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </section>

      <section className="reports-section">
        <div className="report-section-header">
          <div>
            <h2>👥 تسوية حسابات الشركاء</h2>

            <p>
              حصة الربح والمصاريف والإيرادات والسلف لكل شريك
            </p>
          </div>
        </div>

        {partnerSettlementRows.length ===
        0 ? (
          <div className="reports-empty">
            لا يوجد شركاء مسجلون ضمن التقرير.
          </div>
        ) : (
          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>الشريك</th>
                  <th>البرج</th>
                  <th>الملكية</th>
                  <th>حصة الربح</th>
                  <th>مستحقات ومصاريف</th>
                  <th>إيرادات بحوزته</th>
                  <th>سلفة بذمته</th>
                  <th>أرباح مقدمًا</th>
                  <th>التسوية النهائية</th>
                </tr>
              </thead>

              <tbody>
                {partnerSettlementRows.map(
                  (partner) => (
                    <tr
                      key={
                        partner.id
                      }
                    >
                      <td>
                        {
                          partner.name
                        }
                      </td>

                      <td>
                        {
                          partner.towerName
                        }
                      </td>

                      <td>
                        {formatNumber(
                          partner.ownership,
                          4
                        )}
                        %
                      </td>

                      <td>
                        {formatNumber(
                          partner.profitShare
                        )}{" "}
                        {
                          reportCurrency
                        }
                      </td>

                      <td>
                        {formatNumber(
                          partner.dueToPartner
                        )}{" "}
                        {
                          reportCurrency
                        }
                      </td>

                      <td>
                        {formatNumber(
                          partner.heldIncome
                        )}{" "}
                        {
                          reportCurrency
                        }
                      </td>

                      <td>
                        {formatNumber(
                          partner.activeAdvance
                        )}{" "}
                        {
                          reportCurrency
                        }
                      </td>

                      <td>
                        {formatNumber(
                          partner.profitAdvances
                        )}{" "}
                        {
                          reportCurrency
                        }
                      </td>

                      <td>
                        <strong
                          className={
                            partner.finalSettlement >=
                            0
                              ? "settlement-positive"
                              : "settlement-negative"
                          }
                        >
                          {formatNumber(
                            partner.finalSettlement
                          )}{" "}
                          {
                            reportCurrency
                          }
                        </strong>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="reports-section">
        <div className="report-section-header">
          <div>
            <h2>📋 تفاصيل الحركات</h2>

            <p>
              يظهر {visibleDetailedRecords.length} سجل
            </p>
          </div>

          <div className="details-controls">
            <input
              className="reports-input"
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="🔍 بحث في التقرير..."
            />

            <select
              className="reports-input"
              value={detailType}
              onChange={(event) =>
                setDetailType(
                  event.target.value
                )
              }
            >
              <option value="all">
                جميع الحركات
              </option>

              <option value="income">
                الإيرادات فقط
              </option>

              <option value="expense">
                المصروفات فقط
              </option>

              <option value="fund">
                حركات الصندوق فقط
              </option>
            </select>
          </div>
        </div>

        {visibleDetailedRecords.length ===
        0 ? (
          <div className="reports-empty">
            لا توجد سجلات مطابقة للفلاتر المحددة.
          </div>
        ) : (
          <div className="report-records-list">
            {visibleDetailedRecords.map(
              (record) => (
                <article
                  key={`${record.recordType}-${record.id}`}
                  className="report-record-card"
                >
                  <div className="report-record-main">
                    <div className="report-record-icon">
                      {record.icon}
                    </div>

                    <div>
                      <h3>
                        {record.title}
                      </h3>

                      <p>
                        {record.recordTypeName}
                        {" • "}
                        {record.towerName}
                        {" • "}
                        {formatDate(
                          record.date
                        )}
                      </p>

                      {record.details && (
                        <p>
                          {
                            record.details
                          }
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="report-record-details">
                    <div>
                      المبلغ الأصلي:{" "}

                      <strong>
                        {formatNumber(
                          record.originalAmount
                        )}{" "}
                        {
                          record.originalCurrency
                        }
                      </strong>
                    </div>

                    {record.partnerName && (
                      <div>
                        الشريك:{" "}

                        <strong>
                          {
                            record.partnerName
                          }
                        </strong>
                      </div>
                    )}
                  </div>

                  <div
                    className={`report-record-amount ${
                      record.direction ===
                      "out"
                        ? "report-red"
                        : "report-green"
                    }`}
                  >
                    {record.direction ===
                    "out"
                      ? "-"
                      : "+"}

                    {formatNumber(
                      record.convertedAmount
                    )}{" "}
                    {reportCurrency}
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default Reports;