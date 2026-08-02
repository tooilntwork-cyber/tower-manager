import { useEffect, useMemo, useState } from "react";

const expenseCategories = [
  "وقود",
  "زيوت وفلاتر",
  "صيانة دورية",
  "صيانة طارئة",
  "قطع تبديل",
  "معدات جديدة",
  "مولدات كهربائية",
  "بطاريات",
  "إنفرترات وشواحن",
  "ألواح وطاقة شمسية",
  "أسلاك كهربائية",
  "مستلزمات كهربائية",
  "لوحات وقواطع كهربائية",
  "اشتراك كهرباء",
  "اشتراك إنترنت",
  "أجهزة شبكة وإنترنت",
  "نقل سيارات",
  "نقل معدات",
  "أجور عمال",
  "أجور فنيين",
  "أجور مهندسين",
  "إيجار موقع",
  "إيجار سيارة",
  "إيجار معدات",
  "حراسة وأمن",
  "كاميرات ومراقبة",
  "رسوم وتراخيص",
  "اتصالات",
  "مياه وخدمات",
  "ضيافة وطعام",
  "قرطاسية وطباعة",
  "أدوات ومستلزمات عامة",
  "أخرى",
];

function Expenses() {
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
  const exchangeRates = readArray("exchangeRates");

  const [expenses, setExpenses] = useState(() =>
    readArray("expenses")
  );

  const [towerId, setTowerId] = useState("");
  const [category, setCategory] = useState("وقود");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [date, setDate] = useState(getToday());

  const [payerType, setPayerType] =
    useState("partner");

  const [payerPartnerId, setPayerPartnerId] =
    useState("");

  const [paymentTreatment, setPaymentTreatment] =
    useState("reimbursable");

  const [rateType, setRateType] = useState("mid");
  const [notes, setNotes] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(
      "expenses",
      JSON.stringify(expenses)
    );
  }, [expenses]);

  const editingExpense = useMemo(() => {
    return (
      expenses.find(
        (expense) => expense.id === editingId
      ) || null
    );
  }, [expenses, editingId]);

  const towerPartners = useMemo(() => {
    return partners.filter(
      (partner) =>
        String(partner.towerId) ===
        String(towerId)
    );
  }, [partners, towerId]);

  const selectedPartner = towerPartners.find(
    (partner) =>
      String(partner.id) ===
      String(payerPartnerId)
  );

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
    editingExpense &&
    editingExpense.date === date &&
    (editingExpense.exchangeRateType || "mid") ===
      rateType &&
    Number(
      editingExpense.exchangeRateValue || 0
    ) > 0;

  const selectedRateValue = canReuseSavedRate
    ? Number(editingExpense.exchangeRateValue)
    : matchedRate
    ? Number(matchedRate[rateType])
    : 0;

  const selectedRateDate = canReuseSavedRate
    ? editingExpense.exchangeRateDate
    : matchedRate?.date || null;

  const selectedRateSource = canReuseSavedRate
    ? editingExpense.exchangeRateSource
    : matchedRate?.notes ||
      matchedRate?.source ||
      "إدخال يدوي";

  const rateTypeText = {
    buy: "شراء",
    sell: "بيع",
    mid: "وسطي",
  };

  const treatmentText = {
    reimbursable: "مستحق للشريك ويجب إرجاعه",
    contribution: "مساهمة إضافية غير مستردة",
    deductProfit: "يُخصم من أرباح الشريك",
    towerFund: "مدفوع من صندوق البرج",
  };

  const formatNumber = (value, digits = 2) => {
    return Number(value || 0).toLocaleString(
      undefined,
      {
        maximumFractionDigits: digits,
      }
    );
  };

  const resetForm = () => {
    setCategory("وقود");
    setAmount("");
    setCurrency("USD");
    setDate(getToday());

    setPayerType("partner");
    setPayerPartnerId("");
    setPaymentTreatment("reimbursable");

    setRateType("mid");
    setNotes("");
    setEditingId(null);
    setMessage("");
  };

  const saveExpense = () => {
    setMessage("");

    if (!towerId) {
      setMessage("⚠️ اختر البرج أولًا");
      return;
    }

    if (
      payerType === "partner" &&
      !payerPartnerId
    ) {
      setMessage(
        "⚠️ اختر اسم الشريك الذي دفع المصروف"
      );
      return;
    }

    if (
      payerType === "partner" &&
      !selectedPartner
    ) {
      setMessage(
        "⚠️ الشريك المحدد غير موجود ضمن شركاء هذا البرج"
      );
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setMessage("⚠️ اكتب مبلغًا صحيحًا");
      return;
    }

    if (!date) {
      setMessage("⚠️ اختر تاريخ المصروف");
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

    const selectedTower = towers.find(
      (tower) =>
        String(tower.id) === String(towerId)
    );

    const paidByName =
      payerType === "partner"
        ? selectedPartner.name
        : "صندوق البرج";

    const savedExpense = {
      id: editingId || Date.now(),

      towerId: String(towerId),

      towerName:
        selectedTower?.name || "برج غير معروف",

      category,
      amount: Number(amount),
      currency,
      date,
      notes: notes.trim(),

      payerType,

      payerPartnerId:
        payerType === "partner"
          ? String(selectedPartner.id)
          : null,

      paidByName,

      paymentTreatment:
        payerType === "partner"
          ? paymentTreatment
          : "towerFund",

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
        editingExpense?.createdAt ||
        new Date().toISOString(),

      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      setExpenses(
        expenses.map((expense) =>
          expense.id === editingId
            ? savedExpense
            : expense
        )
      );

      setMessage("✅ تم تعديل المصروف بنجاح");
    } else {
      setExpenses([
        ...expenses,
        savedExpense,
      ]);

      setMessage(
        `✅ تم حفظ المصروف — الدافع: ${paidByName}`
      );
    }

    setAmount("");
    setNotes("");
    setPayerPartnerId("");
    setEditingId(null);
  };

  const editExpense = (expense) => {
    setTowerId(String(expense.towerId || ""));
    setCategory(expense.category || "وقود");
    setAmount(String(expense.amount || ""));
    setCurrency(expense.currency || "USD");
    setDate(expense.date || getToday());

    const savedPayerType =
      expense.payerType ||
      (expense.paidByName === "صندوق البرج"
        ? "towerFund"
        : "partner");

    setPayerType(savedPayerType);

    setPayerPartnerId(
      savedPayerType === "partner"
        ? String(expense.payerPartnerId || "")
        : ""
    );

    setPaymentTreatment(
      savedPayerType === "partner"
        ? expense.paymentTreatment ||
            "reimbursable"
        : "reimbursable"
    );

    setRateType(
      expense.exchangeRateType || "mid"
    );

    setNotes(expense.notes || "");
    setEditingId(expense.id);

    setMessage(
      "✏️ أنت الآن تعدّل عملية مصروف قديمة"
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteExpense = (expenseId) => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذا المصروف؟"
    );

    if (!confirmed) return;

    setExpenses(
      expenses.filter(
        (expense) => expense.id !== expenseId
      )
    );

    if (editingId === expenseId) {
      resetForm();
    }

    setMessage("✅ تم حذف المصروف");
  };

  const totalUSD = expenses
    .filter(
      (expense) => expense.currency === "USD"
    )
    .reduce(
      (total, expense) =>
        total + Number(expense.amount || 0),
      0
    );

  const totalSYP = expenses
    .filter(
      (expense) => expense.currency === "SYP"
    )
    .reduce(
      (total, expense) =>
        total + Number(expense.amount || 0),
      0
    );

  const currentEquivalent =
    Number(amount) > 0 &&
    selectedRateValue > 0
      ? currency === "SYP"
        ? Number(amount) / selectedRateValue
        : Number(amount) * selectedRateValue
      : 0;

  const partnerPayments = partners.map(
    (partner) => {
      const partnerExpenses = expenses.filter(
        (expense) =>
          expense.payerType === "partner" &&
          String(expense.payerPartnerId) ===
            String(partner.id) &&
          expense.paymentTreatment ===
            "reimbursable"
      );

      const reimbursableUSD =
        partnerExpenses
          .filter(
            (expense) =>
              expense.currency === "USD"
          )
          .reduce(
            (total, expense) =>
              total +
              Number(expense.amount || 0),
            0
          );

      const reimbursableSYP =
        partnerExpenses
          .filter(
            (expense) =>
              expense.currency === "SYP"
          )
          .reduce(
            (total, expense) =>
              total +
              Number(expense.amount || 0),
            0
          );

      return {
        ...partner,
        reimbursableUSD,
        reimbursableSYP,
      };
    }
  );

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

  return (
    <div dir="rtl">
      <h1>💸 المصروفات</h1>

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
            ? "✏️ تعديل المصروف"
            : "➕ إضافة مصروف جديد"}
        </h2>

        {towers.length === 0 ? (
          <p style={{ color: "#fca5a5" }}>
            يجب إضافة برج أولًا من صفحة الأبراج.
          </p>
        ) : (
          <>
            <label>البرج</label>

            <select
              value={towerId}
              onChange={(e) => {
                setTowerId(e.target.value);
                setPayerPartnerId("");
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

            <label>من دفع المصروف؟</label>

            <select
              value={payerType}
              onChange={(e) => {
                setPayerType(e.target.value);
                setPayerPartnerId("");
                setMessage("");
              }}
              style={inputStyle}
            >
              <option value="partner">
                👤 أحد الشركاء
              </option>

              <option value="towerFund">
                💼 صندوق البرج
              </option>
            </select>

            {payerType === "partner" && (
              <>
                <label>
                  اسم الشريك الذي دفع
                </label>

                <select
                  value={payerPartnerId}
                  onChange={(e) => {
                    setPayerPartnerId(
                      e.target.value
                    );

                    setMessage("");
                  }}
                  style={inputStyle}
                >
                  <option value="">
                    اختر الشريك الدافع
                  </option>

                  {towerPartners.map(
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

                {towerId &&
                  towerPartners.length === 0 && (
                    <p
                      style={{
                        color: "#fca5a5",
                      }}
                    >
                      لا يوجد شركاء مسجلون لهذا
                      البرج.
                    </p>
                  )}

                <label>
                  طريقة احتساب المبلغ للشريك
                </label>

                <select
                  value={paymentTreatment}
                  onChange={(e) =>
                    setPaymentTreatment(
                      e.target.value
                    )
                  }
                  style={inputStyle}
                >
                  <option value="reimbursable">
                    💵 مستحق للشريك ويجب إرجاعه
                  </option>

                  <option value="contribution">
                    🤝 مساهمة إضافية غير مستردة
                  </option>

                  <option value="deductProfit">
                    📉 يُخصم من أرباح الشريك
                  </option>
                </select>
              </>
            )}

            <label>نوع المصروف</label>

            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value)
              }
              style={inputStyle}
            >
              {expenseCategories.map(
                (expenseCategory) => (
                  <option
                    key={expenseCategory}
                    value={expenseCategory}
                  >
                    {expenseCategory}
                  </option>
                )
              )}
            </select>

            <label>المبلغ</label>

            <input
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setMessage("");
              }}
              placeholder="مثال: 200"
              style={inputStyle}
            />

            <label>العملة</label>

            <select
              value={currency}
              onChange={(e) => {
                setCurrency(e.target.value);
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

            <label>تاريخ المصروف</label>

            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setMessage("");
              }}
              style={inputStyle}
            />

            <label>
              نوع سعر الصرف المستخدم
            </label>

            <select
              value={rateType}
              onChange={(e) => {
                setRateType(e.target.value);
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
                    {rateTypeText[rateType]}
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
                  <p
                    style={{
                      color: "#93c5fd",
                    }}
                  >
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

            <label>تفاصيل المصروف</label>

            <textarea
              value={notes}
              onChange={(e) =>
                setNotes(e.target.value)
              }
              placeholder="مثال: شراء أسلاك كهربائية مع أجور النقل"
              rows="4"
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
                onClick={saveExpense}
                style={{
                  padding: "12px 25px",
                  cursor: "pointer",
                  background: editingId
                    ? "#2563eb"
                    : "#dc2626",
                  color: "white",
                  border: "none",
                  borderRadius: 7,
                  fontSize: 16,
                }}
              >
                {editingId
                  ? "💾 حفظ التعديل"
                  : "💾 حفظ المصروف"}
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
          </>
        )}
      </div>

      <div
        style={{
          display: "flex",
          gap: 15,
          flexWrap: "wrap",
          marginTop: 25,
        }}
      >
        <div
          style={{
            background: "#1e293b",
            padding: 20,
            borderRadius: 10,
            minWidth: 220,
          }}
        >
          <h3>إجمالي مصروفات الدولار</h3>

          <h2>
            {formatNumber(totalUSD)} USD
          </h2>
        </div>

        <div
          style={{
            background: "#1e293b",
            padding: 20,
            borderRadius: 10,
            minWidth: 220,
          }}
        >
          <h3>إجمالي مصروفات الليرة</h3>

          <h2>
            {formatNumber(totalSYP)} SYP
          </h2>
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
        <h2>المبالغ المستحقة للشركاء</h2>

        {partnerPayments.filter(
          (partner) =>
            partner.reimbursableUSD > 0 ||
            partner.reimbursableSYP > 0
        ).length === 0 ? (
          <p>
            لا توجد مبالغ مستحقة للشركاء.
          </p>
        ) : (
          partnerPayments
            .filter(
              (partner) =>
                partner.reimbursableUSD > 0 ||
                partner.reimbursableSYP > 0
            )
            .map((partner) => (
              <div
                key={partner.id}
                style={{
                  background: "#334155",
                  padding: 15,
                  borderRadius: 8,
                  marginBottom: 10,
                }}
              >
                <h3>👤 {partner.name}</h3>

                <p>
                  مستحق بالدولار:{" "}
                  <strong>
                    {formatNumber(
                      partner.reimbursableUSD
                    )}{" "}
                    USD
                  </strong>
                </p>

                <p>
                  مستحق بالليرة:{" "}
                  <strong>
                    {formatNumber(
                      partner.reimbursableSYP
                    )}{" "}
                    SYP
                  </strong>
                </p>
              </div>
            ))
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
          سجل المصروفات ({expenses.length})
        </h2>

        {expenses.length === 0 ? (
          <p>
            لا يوجد مصروفات حتى الآن.
          </p>
        ) : (
          expenses
            .slice()
            .sort((a, b) => {
              if (a.date === b.date) {
                return Number(b.id) - Number(a.id);
              }

              return String(b.date).localeCompare(
                String(a.date)
              );
            })
            .map((expense) => (
              <div
                key={expense.id}
                style={{
                  padding: 15,
                  marginBottom: 10,

                  background:
                    editingId === expense.id
                      ? "#1e3a5f"
                      : "#334155",

                  borderRadius: 8,

                  display: "flex",

                  justifyContent:
                    "space-between",

                  gap: 15,
                }}
              >
                <div>
                  <strong>
                    🗼 {expense.towerName}
                  </strong>

                  <p>
                    النوع: {expense.category}
                  </p>

                  <p>
                    المبلغ:{" "}
                    {formatNumber(expense.amount)}{" "}
                    {expense.currency}
                  </p>

                  <p>
                    تاريخ العملية: {expense.date}
                  </p>

                  <p>
                    👤 دفع المصروف:{" "}
                    <strong>
                      {expense.paidByName ||
                        "غير محدد"}
                    </strong>
                  </p>

                  <p>
                    طريقة الاحتساب:{" "}
                    <strong>
                      {treatmentText[
                        expense.paymentTreatment
                      ] || "غير محددة"}
                    </strong>
                  </p>

                  {expense.exchangeRateValue && (
                    <p>
                      سعر الصرف المحفوظ:{" "}
                      {formatNumber(
                        expense.exchangeRateValue,
                        6
                      )}{" "}
                      SYP
                    </p>
                  )}

                  {expense.notes && (
                    <p>
                      التفاصيل: {expense.notes}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    onClick={() =>
                      editExpense(expense)
                    }
                    style={{
                      padding: "7px 14px",
                      cursor: "pointer",
                      background: "#2563eb",
                      color: "white",
                      border: "none",
                      borderRadius: 6,
                      whiteSpace: "nowrap",
                    }}
                  >
                    ✏️ تعديل
                  </button>

                  <button
                    onClick={() =>
                      deleteExpense(expense.id)
                    }
                    style={{
                      padding: "7px 14px",
                      cursor: "pointer",
                      background: "#dc2626",
                      color: "white",
                      border: "none",
                      borderRadius: 6,
                      whiteSpace: "nowrap",
                    }}
                  >
                    🗑️ حذف
                  </button>
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  );
}

export default Expenses;