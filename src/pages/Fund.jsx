import { useEffect, useMemo, useState } from "react";

function Fund() {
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

  const towers = readArray("towers");
  const partners = readArray("partners");
  const incomes = readArray("incomes");
  const expenses = readArray("expenses");
  const exchangeRates = readArray("exchangeRates");

  const [transactions, setTransactions] = useState(() =>
    readArray("fundTransactions")
  );

  const [towerId, setTowerId] = useState("");
  const [partnerId, setPartnerId] = useState("");

  const [transactionType, setTransactionType] =
    useState("partnerDeposit");

  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [date, setDate] = useState(getToday());
  const [rateType, setRateType] = useState("mid");
  const [notes, setNotes] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(
      "fundTransactions",
      JSON.stringify(transactions)
    );
  }, [transactions]);

  const editingTransaction = useMemo(() => {
    return (
      transactions.find(
        (transaction) =>
          transaction.id === editingId
      ) || null
    );
  }, [transactions, editingId]);

  const towerPartners = useMemo(() => {
    return partners.filter(
      (partner) =>
        String(partner.towerId) ===
        String(towerId)
    );
  }, [partners, towerId]);

  const selectedTower = towers.find(
    (tower) =>
      String(tower.id) === String(towerId)
  );

  const selectedPartner = towerPartners.find(
    (partner) =>
      String(partner.id) === String(partnerId)
  );

  const selectedTowerTransactions = useMemo(() => {
    return transactions.filter(
      (transaction) =>
        String(transaction.towerId) ===
        String(towerId)
    );
  }, [transactions, towerId]);

  const matchedRate = useMemo(() => {
    const availableRates = exchangeRates
      .filter(
        (rate) =>
          rate.date &&
          rate.date <= date &&
          Number(
            rate.mid || rate.buy || rate.sell
          ) > 0
      )
      .sort((a, b) =>
        b.date.localeCompare(a.date)
      );

    return availableRates[0] || null;
  }, [exchangeRates, date]);

  const canReuseSavedRate =
    editingTransaction &&
    editingTransaction.date === date &&
    (
      editingTransaction.exchangeRateType ||
      "mid"
    ) === rateType &&
    Number(
      editingTransaction.exchangeRateValue || 0
    ) > 0;

  const selectedRateValue = canReuseSavedRate
    ? Number(
        editingTransaction.exchangeRateValue
      )
    : matchedRate
    ? Number(matchedRate[rateType])
    : 0;

  const selectedRateDate = canReuseSavedRate
    ? editingTransaction.exchangeRateDate
    : matchedRate?.date || null;

  const selectedRateSource = canReuseSavedRate
    ? editingTransaction.exchangeRateSource
    : matchedRate?.notes ||
      matchedRate?.source ||
      "إدخال يدوي";

  const transactionNames = {
    partnerDeposit:
      "إيداع شريك للمصاريف – مسترد",

    contribution:
      "مساهمة إضافية غير مستردة",

    incomeRemittance:
      "تسليم إيرادات محصّلة إلى الصندوق",

    advance:
      "سحب سلفة من الصندوق",

    profitAdvance:
      "سحب أرباح مقدمًا",

    repayAdvance:
      "إرجاع سلفة إلى الصندوق",

    reimbursement:
      "تسديد مستحق للشريك",
  };

  const transactionDirections = {
    partnerDeposit: "in",
    contribution: "in",
    incomeRemittance: "in",
    advance: "out",
    profitAdvance: "out",
    repayAdvance: "in",
    reimbursement: "out",
  };

  const rateTypeNames = {
    buy: "شراء",
    sell: "بيع",
    mid: "وسطي",
  };

  const formatNumber = (value, digits = 2) => {
    return Number(value || 0).toLocaleString(
      undefined,
      {
        maximumFractionDigits: digits,
      }
    );
  };

  const sumItems = (
    items,
    selectedCurrency
  ) => {
    return items
      .filter(
        (item) =>
          item.currency === selectedCurrency
      )
      .reduce(
        (total, item) =>
          total + Number(item.amount || 0),
        0
      );
  };

  const getPartnerCollectedIncome = (
    selectedPartnerId,
    selectedCurrency,
    selectedTowerId = towerId
  ) => {
    const receivedIncomes = incomes.filter(
      (income) =>
        String(income.towerId) ===
          String(selectedTowerId) &&
        income.receiverType === "partner" &&
        String(income.receiverPartnerId) ===
          String(selectedPartnerId) &&
        income.currency === selectedCurrency
    );

    const remittanceTransactions =
      transactions.filter(
        (transaction) =>
          String(transaction.towerId) ===
            String(selectedTowerId) &&
          String(transaction.partnerId) ===
            String(selectedPartnerId) &&
          transaction.type ===
            "incomeRemittance" &&
          transaction.currency ===
            selectedCurrency
      );

    const received = sumItems(
      receivedIncomes,
      selectedCurrency
    );

    const remitted = sumItems(
      remittanceTransactions,
      selectedCurrency
    );

    return {
      received,
      remitted,
      balance: received - remitted,
    };
  };

  const selectedPartnerIncomeUSD =
    selectedPartner
      ? getPartnerCollectedIncome(
          selectedPartner.id,
          "USD"
        )
      : {
          received: 0,
          remitted: 0,
          balance: 0,
        };

  const selectedPartnerIncomeSYP =
    selectedPartner
      ? getPartnerCollectedIncome(
          selectedPartner.id,
          "SYP"
        )
      : {
          received: 0,
          remitted: 0,
          balance: 0,
        };

  const resetForm = () => {
    setPartnerId("");
    setTransactionType("partnerDeposit");
    setAmount("");
    setCurrency("USD");
    setDate(getToday());
    setRateType("mid");
    setNotes("");
    setEditingId(null);
    setMessage("");
  };

  const saveTransaction = () => {
    setMessage("");

    if (!towerId) {
      setMessage("⚠️ اختر البرج أولًا");
      return;
    }

    if (!partnerId || !selectedPartner) {
      setMessage("⚠️ اختر اسم الشريك");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setMessage("⚠️ اكتب مبلغًا صحيحًا");
      return;
    }

    if (!date) {
      setMessage("⚠️ اختر تاريخ العملية");
      return;
    }

    if (
      currency === "SYP" &&
      selectedRateValue <= 0
    ) {
      setMessage(
        "⚠️ لا يوجد سعر صرف محفوظ لهذا التاريخ أو لتاريخ سابق"
      );

      return;
    }

    if (transactionType === "incomeRemittance") {
      const collectedIncome =
        getPartnerCollectedIncome(
          selectedPartner.id,
          currency,
          towerId
        );

      let availableAmount =
        collectedIncome.balance;

      const editingSameRemittance =
        editingTransaction &&
        editingTransaction.type ===
          "incomeRemittance" &&
        String(editingTransaction.towerId) ===
          String(towerId) &&
        String(editingTransaction.partnerId) ===
          String(selectedPartner.id) &&
        editingTransaction.currency === currency;

      if (editingSameRemittance) {
        availableAmount += Number(
          editingTransaction.amount || 0
        );
      }

      if (
        Number(amount) >
        availableAmount + 0.000001
      ) {
        setMessage(
          `⚠️ المبلغ أكبر من الإيرادات الموجودة بحوزة الشريك. المتاح: ${formatNumber(
            availableAmount
          )} ${currency}`
        );

        return;
      }
    }

    const savedTransaction = {
      id: editingId || Date.now(),

      towerId: String(towerId),

      towerName:
        selectedTower?.name ||
        "برج غير معروف",

      partnerId: String(partnerId),

      partnerName: selectedPartner.name,

      type: transactionType,

      typeName:
        transactionNames[transactionType],

      direction:
        transactionDirections[
          transactionType
        ],

      amount: Number(amount),
      currency,
      date,
      notes: notes.trim(),

      exchangeRateType:
        selectedRateValue > 0
          ? rateType
          : null,

      exchangeRateValue:
        selectedRateValue > 0
          ? selectedRateValue
          : null,

      exchangeRateDate:
        selectedRateValue > 0
          ? selectedRateDate
          : null,

      exchangeRateSource:
        selectedRateValue > 0
          ? selectedRateSource
          : null,

      createdAt:
        editingTransaction?.createdAt ||
        new Date().toISOString(),

      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      setTransactions(
        transactions.map((transaction) =>
          transaction.id === editingId
            ? savedTransaction
            : transaction
        )
      );

      setMessage(
        "✅ تم تعديل حركة الصندوق بنجاح"
      );
    } else {
      setTransactions([
        ...transactions,
        savedTransaction,
      ]);

      setMessage(
        `✅ تم حفظ العملية باسم الشريك: ${selectedPartner.name}`
      );
    }

    setAmount("");
    setNotes("");
    setEditingId(null);
  };

  const editTransaction = (transaction) => {
    setTowerId(
      String(transaction.towerId || "")
    );

    setPartnerId(
      String(transaction.partnerId || "")
    );

    setTransactionType(
      transaction.type || "partnerDeposit"
    );

    setAmount(
      String(transaction.amount || "")
    );

    setCurrency(
      transaction.currency || "USD"
    );

    setDate(
      transaction.date || getToday()
    );

    setRateType(
      transaction.exchangeRateType || "mid"
    );

    setNotes(transaction.notes || "");

    setEditingId(transaction.id);

    setMessage(
      "✏️ أنت الآن تعدّل حركة مالية قديمة"
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteTransaction = (transactionId) => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذه العملية؟"
    );

    if (!confirmed) return;

    setTransactions(
      transactions.filter(
        (transaction) =>
          transaction.id !== transactionId
      )
    );

    if (editingId === transactionId) {
      resetForm();
    }

    setMessage("✅ تم حذف حركة الصندوق");
  };

  const calculateFundBalance = (
    selectedCurrency
  ) => {
    const directFundIncomes = incomes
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

    const transactionBalance =
      selectedTowerTransactions.reduce(
        (total, transaction) => {
          if (
            transaction.currency !==
            selectedCurrency
          ) {
            return total;
          }

          const transactionAmount = Number(
            transaction.amount || 0
          );

          return transaction.direction === "in"
            ? total + transactionAmount
            : total - transactionAmount;
        },
        0
      );

    const expensesPaidFromFund = expenses
      .filter(
        (expense) =>
          String(expense.towerId) ===
            String(towerId) &&
          expense.currency === selectedCurrency &&
          expense.payerType === "towerFund"
      )
      .reduce(
        (total, expense) =>
          total +
          Number(expense.amount || 0),
        0
      );

    return (
      directFundIncomes +
      transactionBalance -
      expensesPaidFromFund
    );
  };

  const getDirectFundIncome = (
    selectedCurrency
  ) => {
    return incomes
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
  };

  const fundBalanceUSD =
    calculateFundBalance("USD");

  const fundBalanceSYP =
    calculateFundBalance("SYP");

  const directFundIncomeUSD =
    getDirectFundIncome("USD");

  const directFundIncomeSYP =
    getDirectFundIncome("SYP");

  const getPartnerSummary = (partner) => {
    const partnerTransactions =
      selectedTowerTransactions.filter(
        (transaction) =>
          String(transaction.partnerId) ===
          String(partner.id)
      );

    const partnerPaidExpenses = expenses.filter(
      (expense) =>
        String(expense.towerId) ===
          String(towerId) &&
        expense.payerType === "partner" &&
        String(expense.payerPartnerId) ===
          String(partner.id) &&
        expense.paymentTreatment ===
          "reimbursable"
    );

    const sumTransaction = (
      type,
      selectedCurrency
    ) => {
      return partnerTransactions
        .filter(
          (transaction) =>
            transaction.type === type &&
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
    };

    const sumPaidExpenses = (
      selectedCurrency
    ) => {
      return partnerPaidExpenses
        .filter(
          (expense) =>
            expense.currency ===
            selectedCurrency
        )
        .reduce(
          (total, expense) =>
            total +
            Number(expense.amount || 0),
          0
        );
    };

    const depositUSD = sumTransaction(
      "partnerDeposit",
      "USD"
    );

    const depositSYP = sumTransaction(
      "partnerDeposit",
      "SYP"
    );

    const paidExpensesUSD =
      sumPaidExpenses("USD");

    const paidExpensesSYP =
      sumPaidExpenses("SYP");

    const reimbursementUSD =
      sumTransaction(
        "reimbursement",
        "USD"
      );

    const reimbursementSYP =
      sumTransaction(
        "reimbursement",
        "SYP"
      );

    const advanceUSD = sumTransaction(
      "advance",
      "USD"
    );

    const advanceSYP = sumTransaction(
      "advance",
      "SYP"
    );

    const repaidUSD = sumTransaction(
      "repayAdvance",
      "USD"
    );

    const repaidSYP = sumTransaction(
      "repayAdvance",
      "SYP"
    );

    const collectedIncomeUSD =
      getPartnerCollectedIncome(
        partner.id,
        "USD"
      );

    const collectedIncomeSYP =
      getPartnerCollectedIncome(
        partner.id,
        "SYP"
      );

    return {
      dueToPartnerUSD:
        depositUSD +
        paidExpensesUSD -
        reimbursementUSD,

      dueToPartnerSYP:
        depositSYP +
        paidExpensesSYP -
        reimbursementSYP,

      advanceBalanceUSD:
        advanceUSD - repaidUSD,

      advanceBalanceSYP:
        advanceSYP - repaidSYP,

      profitAdvanceUSD: sumTransaction(
        "profitAdvance",
        "USD"
      ),

      profitAdvanceSYP: sumTransaction(
        "profitAdvance",
        "SYP"
      ),

      contributionUSD: sumTransaction(
        "contribution",
        "USD"
      ),

      contributionSYP: sumTransaction(
        "contribution",
        "SYP"
      ),

      receivedIncomeUSD:
        collectedIncomeUSD.received,

      receivedIncomeSYP:
        collectedIncomeSYP.received,

      remittedIncomeUSD:
        collectedIncomeUSD.remitted,

      remittedIncomeSYP:
        collectedIncomeSYP.remitted,

      heldIncomeUSD:
        collectedIncomeUSD.balance,

      heldIncomeSYP:
        collectedIncomeSYP.balance,
    };
  };

  const currentEquivalent =
    Number(amount) > 0 &&
    selectedRateValue > 0
      ? currency === "SYP"
        ? Number(amount) /
          selectedRateValue
        : Number(amount) *
          selectedRateValue
      : 0;

  const inputStyle = {
    width: "100%",
    padding: 10,
    marginTop: 6,
    marginBottom: 15,
    boxSizing: "border-box",
    fontSize: 16,
    borderRadius: 6,
    border: "1px solid #64748b",
  };

  const cardStyle = {
    background: "#1e293b",
    padding: 20,
    borderRadius: 10,
    minWidth: 230,
    flex: "1 1 230px",
  };

  return (
    <div dir="rtl">
      <h1>💼 صندوق البرج</h1>

      <div
        style={{
          background: editingId
            ? "#1e3a5f"
            : "#1e293b",
          padding: 20,
          borderRadius: 10,
          maxWidth: 750,
          marginTop: 20,
        }}
      >
        <h2>
          {editingId
            ? "✏️ تعديل حركة مالية"
            : "➕ تسجيل حركة مالية"}
        </h2>

        <label>البرج</label>

        <select
          value={towerId}
          onChange={(event) => {
            setTowerId(event.target.value);
            setPartnerId("");
            setMessage("");
          }}
          style={inputStyle}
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

        <label>اسم الشريك</label>

        <select
          value={partnerId}
          onChange={(event) => {
            setPartnerId(event.target.value);
            setMessage("");
          }}
          style={inputStyle}
        >
          <option value="">
            اختر الشريك
          </option>

          {towerPartners.map((partner) => (
            <option
              key={partner.id}
              value={partner.id}
            >
              {partner.name}
            </option>
          ))}
        </select>

        {towerId &&
          towerPartners.length === 0 && (
            <p style={{ color: "#fca5a5" }}>
              لا يوجد شركاء مسجلون لهذا البرج.
            </p>
          )}

        <label>نوع العملية</label>

        <select
          value={transactionType}
          onChange={(event) => {
            setTransactionType(
              event.target.value
            );

            setMessage("");
          }}
          style={inputStyle}
        >
          <option value="partnerDeposit">
            💵 إيداع شريك للمصاريف – مسترد
          </option>

          <option value="contribution">
            🤝 مساهمة إضافية غير مستردة
          </option>

          <option value="incomeRemittance">
            📥 تسليم إيرادات محصّلة إلى الصندوق
          </option>

          <option value="advance">
            🏦 سحب سلفة من الصندوق
          </option>

          <option value="profitAdvance">
            📈 سحب أرباح مقدمًا
          </option>

          <option value="repayAdvance">
            ↩️ إرجاع سلفة إلى الصندوق
          </option>

          <option value="reimbursement">
            💰 تسديد مستحق للشريك
          </option>
        </select>

        {selectedPartner &&
          transactionType ===
            "incomeRemittance" && (
            <div
              style={{
                background: "#334155",
                padding: 15,
                borderRadius: 8,
                marginBottom: 16,
              }}
            >
              <h3>
                💰 الإيرادات الموجودة بحوزة الشريك
              </h3>

              <p>
                بالدولار:{" "}
                <strong>
                  {formatNumber(
                    selectedPartnerIncomeUSD.balance
                  )}{" "}
                  USD
                </strong>
              </p>

              <p>
                بالليرة:{" "}
                <strong>
                  {formatNumber(
                    selectedPartnerIncomeSYP.balance
                  )}{" "}
                  SYP
                </strong>
              </p>
            </div>
          )}

        <label>المبلغ</label>

        <input
          type="number"
          min="0"
          step="any"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value);
            setMessage("");
          }}
          placeholder="مثال: 500"
          style={inputStyle}
        />

        <label>العملة</label>

        <select
          value={currency}
          onChange={(event) => {
            setCurrency(event.target.value);
            setMessage("");
          }}
          style={inputStyle}
        >
          <option value="USD">
            دولار أمريكي USD
          </option>

          <option value="SYP">
            ليرة سورية SYP
          </option>
        </select>

        <label>تاريخ العملية</label>

        <input
          type="date"
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            setMessage("");
          }}
          style={inputStyle}
        />

        <label>نوع سعر الصرف</label>

        <select
          value={rateType}
          onChange={(event) => {
            setRateType(event.target.value);
            setMessage("");
          }}
          style={inputStyle}
        >
          <option value="mid">
            السعر الوسطي
          </option>

          <option value="buy">
            سعر الشراء
          </option>

          <option value="sell">
            سعر البيع
          </option>
        </select>

        {selectedRateValue > 0 ? (
          <div
            style={{
              background: "#334155",
              padding: 15,
              borderRadius: 8,
              marginBottom: 16,
            }}
          >
            <p>
              تاريخ سعر الصرف:{" "}
              <strong>
                {selectedRateDate}
              </strong>
            </p>

            <p>
              نوع السعر:{" "}
              <strong>
                {rateTypeNames[rateType]}
              </strong>
            </p>

            <p>
              1 USD ={" "}
              <strong>
                {formatNumber(
                  selectedRateValue,
                  6
                )}{" "}
                SYP
              </strong>
            </p>

            <p>
              المصدر: {selectedRateSource}
            </p>

            {Number(amount) > 0 && (
              <p style={{ color: "#93c5fd" }}>
                القيمة المكافئة:{" "}
                <strong>
                  {currency === "SYP"
                    ? `${formatNumber(
                        currentEquivalent
                      )} USD`
                    : `${formatNumber(
                        currentEquivalent
                      )} SYP`}
                </strong>
              </p>
            )}
          </div>
        ) : (
          <p
            style={{
              color: "#fca5a5",
              marginBottom: 16,
            }}
          >
            ⚠️ لا يوجد سعر صرف محفوظ لهذا
            التاريخ أو لتاريخ سابق.
          </p>
        )}

        <label>ملاحظات</label>

        <textarea
          value={notes}
          onChange={(event) =>
            setNotes(event.target.value)
          }
          placeholder="تفاصيل العملية المالية"
          rows="3"
          style={inputStyle}
        />

        <div
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={saveTransaction}
            style={{
              padding: "12px 25px",
              cursor: "pointer",
              background: editingId
                ? "#2563eb"
                : "#16a34a",
              color: "white",
              border: "none",
              borderRadius: 7,
              fontSize: 16,
            }}
          >
            {editingId
              ? "💾 حفظ التعديل"
              : "💾 حفظ العملية"}
          </button>

          {editingId && (
            <button
              onClick={resetForm}
              style={{
                padding: "12px 25px",
                cursor: "pointer",
                background: "#64748b",
                color: "white",
                border: "none",
                borderRadius: 7,
                fontSize: 16,
              }}
            >
              ✖️ إلغاء التعديل
            </button>
          )}
        </div>

        {message && (
          <p
            style={{
              marginTop: 15,

              color: message.includes("⚠️")
                ? "#fca5a5"
                : message.includes("✏️")
                ? "#93c5fd"
                : "#86efac",
            }}
          >
            {message}
          </p>
        )}
      </div>

      {towerId && (
        <>
          <div
            style={{
              display: "flex",
              gap: 15,
              flexWrap: "wrap",
              marginTop: 25,
            }}
          >
            <div style={cardStyle}>
              <h3>
                💵 رصيد الصندوق بالدولار
              </h3>

              <h2
                style={{
                  color:
                    fundBalanceUSD >= 0
                      ? "#86efac"
                      : "#fca5a5",
                }}
              >
                {formatNumber(
                  fundBalanceUSD
                )}{" "}
                USD
              </h2>

              <p>
                إيرادات دخلت مباشرة:{" "}
                {formatNumber(
                  directFundIncomeUSD
                )}{" "}
                USD
              </p>
            </div>

            <div style={cardStyle}>
              <h3>
                💴 رصيد الصندوق بالليرة
              </h3>

              <h2
                style={{
                  color:
                    fundBalanceSYP >= 0
                      ? "#86efac"
                      : "#fca5a5",
                }}
              >
                {formatNumber(
                  fundBalanceSYP
                )}{" "}
                SYP
              </h2>

              <p>
                إيرادات دخلت مباشرة:{" "}
                {formatNumber(
                  directFundIncomeSYP
                )}{" "}
                SYP
              </p>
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
            <h2>👥 حسابات الشركاء</h2>

            {towerPartners.length === 0 ? (
              <p>
                لا يوجد شركاء مسجلون لهذا
                البرج.
              </p>
            ) : (
              towerPartners.map((partner) => {
                const summary =
                  getPartnerSummary(partner);

                return (
                  <div
                    key={partner.id}
                    style={{
                      background: "#334155",
                      padding: 15,
                      borderRadius: 8,
                      marginBottom: 12,
                    }}
                  >
                    <h3>
                      👤 {partner.name}
                    </h3>

                    <h4>
                      💰 الإيرادات التي استلمها
                    </h4>

                    <p>
                      استلم بالدولار:{" "}
                      <strong>
                        {formatNumber(
                          summary.receivedIncomeUSD
                        )}{" "}
                        USD
                      </strong>
                    </p>

                    <p>
                      سلّم للصندوق:{" "}
                      <strong>
                        {formatNumber(
                          summary.remittedIncomeUSD
                        )}{" "}
                        USD
                      </strong>
                    </p>

                    <p>
                      المتبقي بحوزته:{" "}
                      <strong
                        style={{
                          color:
                            summary.heldIncomeUSD >
                            0
                              ? "#fcd34d"
                              : "#86efac",
                        }}
                      >
                        {formatNumber(
                          summary.heldIncomeUSD
                        )}{" "}
                        USD
                      </strong>
                    </p>

                    <p>
                      استلم بالليرة:{" "}
                      <strong>
                        {formatNumber(
                          summary.receivedIncomeSYP
                        )}{" "}
                        SYP
                      </strong>
                    </p>

                    <p>
                      سلّم للصندوق:{" "}
                      <strong>
                        {formatNumber(
                          summary.remittedIncomeSYP
                        )}{" "}
                        SYP
                      </strong>
                    </p>

                    <p>
                      المتبقي بحوزته:{" "}
                      <strong
                        style={{
                          color:
                            summary.heldIncomeSYP >
                            0
                              ? "#fcd34d"
                              : "#86efac",
                        }}
                      >
                        {formatNumber(
                          summary.heldIncomeSYP
                        )}{" "}
                        SYP
                      </strong>
                    </p>

                    <hr />

                    <p>
                      مستحق له بالدولار:{" "}
                      <strong>
                        {formatNumber(
                          summary.dueToPartnerUSD
                        )}{" "}
                        USD
                      </strong>
                    </p>

                    <p>
                      مستحق له بالليرة:{" "}
                      <strong>
                        {formatNumber(
                          summary.dueToPartnerSYP
                        )}{" "}
                        SYP
                      </strong>
                    </p>

                    <p>
                      سلفة بذمته بالدولار:{" "}
                      <strong>
                        {formatNumber(
                          summary.advanceBalanceUSD
                        )}{" "}
                        USD
                      </strong>
                    </p>

                    <p>
                      سلفة بذمته بالليرة:{" "}
                      <strong>
                        {formatNumber(
                          summary.advanceBalanceSYP
                        )}{" "}
                        SYP
                      </strong>
                    </p>

                    <p>
                      أرباح مسحوبة مقدمًا:{" "}
                      <strong>
                        {formatNumber(
                          summary.profitAdvanceUSD
                        )}{" "}
                        USD
                      </strong>

                      {" — "}

                      <strong>
                        {formatNumber(
                          summary.profitAdvanceSYP
                        )}{" "}
                        SYP
                      </strong>
                    </p>

                    <p>
                      مساهمات غير مستردة:{" "}
                      <strong>
                        {formatNumber(
                          summary.contributionUSD
                        )}{" "}
                        USD
                      </strong>

                      {" — "}

                      <strong>
                        {formatNumber(
                          summary.contributionSYP
                        )}{" "}
                        SYP
                      </strong>
                    </p>
                  </div>
                );
              })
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
              📋 سجل حركات الصندوق (
              {selectedTowerTransactions.length})
            </h2>

            {selectedTowerTransactions.length ===
            0 ? (
              <p>
                لا يوجد حركات مالية لهذا
                البرج.
              </p>
            ) : (
              selectedTowerTransactions
                .slice()
                .sort((a, b) => {
                  if (a.date === b.date) {
                    return (
                      Number(b.id) -
                      Number(a.id)
                    );
                  }

                  return String(
                    b.date
                  ).localeCompare(
                    String(a.date)
                  );
                })
                .map((transaction) => (
                  <div
                    key={transaction.id}
                    style={{
                      background:
                        editingId ===
                        transaction.id
                          ? "#1e3a5f"
                          : "#334155",

                      padding: 15,
                      borderRadius: 8,
                      marginBottom: 10,
                      display: "flex",
                      justifyContent:
                        "space-between",
                      gap: 15,
                    }}
                  >
                    <div>
                      <h3>
                        {transaction.direction ===
                        "in"
                          ? "➕"
                          : "➖"}{" "}
                        {transaction.typeName ||
                          transactionNames[
                            transaction.type
                          ] ||
                          "حركة مالية"}
                      </h3>

                      <p>
                        👤 الشريك:{" "}
                        <strong>
                          {transaction.partnerName}
                        </strong>
                      </p>

                      <p>
                        المبلغ:{" "}
                        <strong>
                          {formatNumber(
                            transaction.amount
                          )}{" "}
                          {transaction.currency}
                        </strong>
                      </p>

                      <p>
                        التاريخ:{" "}
                        {transaction.date}
                      </p>

                      {transaction.exchangeRateValue && (
                        <p>
                          سعر الصرف المحفوظ:{" "}
                          {formatNumber(
                            transaction.exchangeRateValue,
                            6
                          )}{" "}
                          SYP
                        </p>
                      )}

                      {transaction.notes && (
                        <p>
                          الملاحظات:{" "}
                          {transaction.notes}
                        </p>
                      )}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        alignItems:
                          "flex-start",
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        onClick={() =>
                          editTransaction(
                            transaction
                          )
                        }
                        style={{
                          padding:
                            "7px 14px",
                          cursor: "pointer",
                          background:
                            "#2563eb",
                          color: "white",
                          border: "none",
                          borderRadius: 6,
                          whiteSpace:
                            "nowrap",
                        }}
                      >
                        ✏️ تعديل
                      </button>

                      <button
                        onClick={() =>
                          deleteTransaction(
                            transaction.id
                          )
                        }
                        style={{
                          padding:
                            "7px 14px",
                          cursor: "pointer",
                          background:
                            "#dc2626",
                          color: "white",
                          border: "none",
                          borderRadius: 6,
                          whiteSpace:
                            "nowrap",
                        }}
                      >
                        🗑️ حذف
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Fund;