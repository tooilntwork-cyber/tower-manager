import { useEffect, useMemo, useState } from "react";

function Income() {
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

  const [incomes, setIncomes] = useState(() =>
    readArray("incomes")
  );

  const [towerId, setTowerId] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [date, setDate] = useState(getToday());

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

  const [rateType, setRateType] = useState("mid");
  const [notes, setNotes] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(
      "incomes",
      JSON.stringify(incomes)
    );
  }, [incomes]);

  const editingIncome = useMemo(() => {
    return (
      incomes.find(
        (income) => income.id === editingId
      ) || null
    );
  }, [incomes, editingId]);

  const towerPartners = useMemo(() => {
    return partners.filter(
      (partner) =>
        String(partner.towerId) ===
        String(towerId)
    );
  }, [partners, towerId]);

  const selectedReceiverPartner =
    towerPartners.find(
      (partner) =>
        String(partner.id) ===
        String(receiverPartnerId)
    );

  const matchedRate = useMemo(() => {
    const availableRates = exchangeRates
      .filter(
        (rate) =>
          rate.date &&
          rate.date <= date &&
          Number(
            rate.mid ||
              rate.buy ||
              rate.sell
          ) > 0
      )
      .sort((a, b) =>
        b.date.localeCompare(a.date)
      );

    return availableRates[0] || null;
  }, [exchangeRates, date]);

  const canReuseSavedRate =
    editingIncome &&
    editingIncome.date === date &&
    (
      editingIncome.exchangeRateType ||
      "mid"
    ) === rateType &&
    Number(
      editingIncome.exchangeRateValue || 0
    ) > 0;

  const selectedRateValue = canReuseSavedRate
    ? Number(
        editingIncome.exchangeRateValue
      )
    : matchedRate
    ? Number(matchedRate[rateType])
    : 0;

  const selectedRateDate = canReuseSavedRate
    ? editingIncome.exchangeRateDate
    : matchedRate?.date || null;

  const selectedRateSource = canReuseSavedRate
    ? editingIncome.exchangeRateSource
    : matchedRate?.notes ||
      matchedRate?.source ||
      "إدخال يدوي";

  const rateTypeText = {
    buy: "شراء",
    sell: "بيع",
    mid: "وسطي",
  };

  const receiverTypeText = {
    towerFund: "دخل إلى صندوق البرج",
    partner: "استلمه أحد الشركاء",
    other: "استلمه شخص أو جهة أخرى",
    unassigned: "غير محدد – عملية قديمة",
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

  const resetForm = () => {
    setAmount("");
    setCurrency("USD");
    setDate(getToday());

    setReceiverType("towerFund");
    setReceiverPartnerId("");
    setReceiverOtherName("");

    setRateType("mid");
    setNotes("");

    setEditingId(null);
    setMessage("");
  };

  const saveIncome = () => {
    setMessage("");

    if (!towerId) {
      setMessage(
        "⚠️ اختر البرج أولًا"
      );

      return;
    }

    if (
      !amount ||
      Number(amount) <= 0
    ) {
      setMessage(
        "⚠️ اكتب مبلغًا صحيحًا"
      );

      return;
    }

    if (!date) {
      setMessage(
        "⚠️ اختر تاريخ الإيراد"
      );

      return;
    }

    if (receiverType === "unassigned") {
      setMessage(
        "⚠️ حدد من استلم مبلغ الإيراد"
      );

      return;
    }

    if (
      receiverType === "partner" &&
      !receiverPartnerId
    ) {
      setMessage(
        "⚠️ اختر اسم الشريك الذي استلم الإيراد"
      );

      return;
    }

    if (
      receiverType === "partner" &&
      !selectedReceiverPartner
    ) {
      setMessage(
        "⚠️ الشريك المحدد غير موجود ضمن شركاء هذا البرج"
      );

      return;
    }

    if (
      receiverType === "other" &&
      !receiverOtherName.trim()
    ) {
      setMessage(
        "⚠️ اكتب اسم الشخص أو الجهة التي استلمت الإيراد"
      );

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
        String(tower.id) ===
        String(towerId)
    );

    let receiverName = "صندوق البرج";
    let savedReceiverPartnerId = null;
    let savedReceiverOtherName = null;

    if (receiverType === "partner") {
      receiverName =
        selectedReceiverPartner.name;

      savedReceiverPartnerId = String(
        selectedReceiverPartner.id
      );
    }

    if (receiverType === "other") {
      receiverName =
        receiverOtherName.trim();

      savedReceiverOtherName =
        receiverOtherName.trim();
    }

    const savedIncome = {
      id: editingId || Date.now(),

      towerId: String(towerId),

      towerName:
        selectedTower?.name ||
        "برج غير معروف",

      amount: Number(amount),
      currency,
      date,
      notes: notes.trim(),

      receiverType,

      receiverName,

      receiverPartnerId:
        savedReceiverPartnerId,

      receiverOtherName:
        savedReceiverOtherName,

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
        editingIncome?.createdAt ||
        new Date().toISOString(),

      updatedAt:
        new Date().toISOString(),
    };

    if (editingId) {
      setIncomes(
        incomes.map((income) =>
          income.id === editingId
            ? savedIncome
            : income
        )
      );

      setMessage(
        `✅ تم تعديل الإيراد — المستلم: ${receiverName}`
      );
    } else {
      setIncomes([
        ...incomes,
        savedIncome,
      ]);

      setMessage(
        `✅ تم حفظ الإيراد — المستلم: ${receiverName}`
      );
    }

    setAmount("");
    setNotes("");
    setReceiverPartnerId("");
    setReceiverOtherName("");
    setEditingId(null);
  };

  const editIncome = (income) => {
    setTowerId(
      String(income.towerId || "")
    );

    setAmount(
      String(income.amount || "")
    );

    setCurrency(
      income.currency || "USD"
    );

    setDate(
      income.date || getToday()
    );

    const savedReceiverType =
      income.receiverType ||
      "unassigned";

    setReceiverType(
      savedReceiverType
    );

    setReceiverPartnerId(
      savedReceiverType === "partner"
        ? String(
            income.receiverPartnerId ||
              ""
          )
        : ""
    );

    setReceiverOtherName(
      savedReceiverType === "other"
        ? income.receiverOtherName ||
            income.receiverName ||
            ""
        : ""
    );

    setRateType(
      income.exchangeRateType ||
        "mid"
    );

    setNotes(
      income.notes || ""
    );

    setEditingId(income.id);

    setMessage(
      "✏️ أنت الآن تعدّل عملية إيراد قديمة"
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteIncome = (incomeId) => {
    const confirmed =
      window.confirm(
        "هل أنت متأكد من حذف هذا الإيراد؟"
      );

    if (!confirmed) return;

    setIncomes(
      incomes.filter(
        (income) =>
          income.id !== incomeId
      )
    );

    if (editingId === incomeId) {
      resetForm();
    }

    setMessage(
      "✅ تم حذف الإيراد"
    );
  };

  const totalUSD = incomes
    .filter(
      (income) =>
        income.currency === "USD"
    )
    .reduce(
      (total, income) =>
        total +
        Number(income.amount || 0),
      0
    );

  const totalSYP = incomes
    .filter(
      (income) =>
        income.currency === "SYP"
    )
    .reduce(
      (total, income) =>
        total +
        Number(income.amount || 0),
      0
    );

  const fundIncomeUSD = incomes
    .filter(
      (income) =>
        income.receiverType ===
          "towerFund" &&
        income.currency === "USD"
    )
    .reduce(
      (total, income) =>
        total +
        Number(income.amount || 0),
      0
    );

  const fundIncomeSYP = incomes
    .filter(
      (income) =>
        income.receiverType ===
          "towerFund" &&
        income.currency === "SYP"
    )
    .reduce(
      (total, income) =>
        total +
        Number(income.amount || 0),
      0
    );

  const partnerHeldUSD = incomes
    .filter(
      (income) =>
        income.receiverType ===
          "partner" &&
        income.currency === "USD"
    )
    .reduce(
      (total, income) =>
        total +
        Number(income.amount || 0),
      0
    );

  const partnerHeldSYP = incomes
    .filter(
      (income) =>
        income.receiverType ===
          "partner" &&
        income.currency === "SYP"
    )
    .reduce(
      (total, income) =>
        total +
        Number(income.amount || 0),
      0
    );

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
    border:
      "1px solid #64748b",
  };

  const cardStyle = {
    background: "#1e293b",
    padding: 20,
    borderRadius: 10,
    minWidth: 220,
  };

  return (
    <div dir="rtl">
      <h1>💰 الإيرادات</h1>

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
            ? "✏️ تعديل الإيراد"
            : "➕ إضافة إيراد"}
        </h2>

        {towers.length === 0 ? (
          <p
            style={{
              color: "#fca5a5",
            }}
          >
            يجب إضافة برج أولًا من صفحة
            الأبراج.
          </p>
        ) : (
          <>
            <label>البرج</label>

            <select
              value={towerId}
              onChange={(event) => {
                setTowerId(
                  event.target.value
                );

                setReceiverPartnerId("");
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

            <label>المبلغ</label>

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
              placeholder="مثال: 500"
              style={inputStyle}
            />

            <label>العملة</label>

            <select
              value={currency}
              onChange={(event) => {
                setCurrency(
                  event.target.value
                );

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

            <label>
              تاريخ الإيراد
            </label>

            <input
              type="date"
              value={date}
              onChange={(event) => {
                setDate(
                  event.target.value
                );

                setMessage("");
              }}
              style={inputStyle}
            />

            <label>
              من استلم مبلغ الإيراد؟
            </label>

            <select
              value={receiverType}
              onChange={(event) => {
                setReceiverType(
                  event.target.value
                );

                setReceiverPartnerId("");
                setReceiverOtherName("");
                setMessage("");
              }}
              style={inputStyle}
            >
              <option value="towerFund">
                💼 دخل إلى صندوق البرج
              </option>

              <option value="partner">
                👤 استلمه أحد الشركاء
              </option>

              <option value="other">
                🏦 استلمه شخص أو جهة أخرى
              </option>

              {receiverType ===
                "unassigned" && (
                <option value="unassigned">
                  ⚠️ غير محدد – عملية قديمة
                </option>
              )}
            </select>

            {receiverType ===
              "partner" && (
              <>
                <label>
                  اسم الشريك الذي استلم
                  الإيراد
                </label>

                <select
                  value={
                    receiverPartnerId
                  }
                  onChange={(event) => {
                    setReceiverPartnerId(
                      event.target.value
                    );

                    setMessage("");
                  }}
                  style={inputStyle}
                >
                  <option value="">
                    اختر الشريك المستلم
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
                  towerPartners.length ===
                    0 && (
                    <p
                      style={{
                        color: "#fca5a5",
                      }}
                    >
                      لا يوجد شركاء مسجلون
                      لهذا البرج.
                    </p>
                  )}
              </>
            )}

            {receiverType ===
              "other" && (
              <>
                <label>
                  اسم الشخص أو الجهة
                </label>

                <input
                  type="text"
                  value={
                    receiverOtherName
                  }
                  onChange={(event) => {
                    setReceiverOtherName(
                      event.target.value
                    );

                    setMessage("");
                  }}
                  placeholder="مثال: المحاسب، البنك، موظف التحصيل"
                  style={inputStyle}
                />
              </>
            )}

            <label>
              نوع سعر الصرف المستخدم
            </label>

            <select
              value={rateType}
              onChange={(event) => {
                setRateType(
                  event.target.value
                );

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
                    {
                      rateTypeText[
                        rateType
                      ]
                    }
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
                  المصدر:{" "}
                  {selectedRateSource}
                </p>

                {Number(amount) >
                  0 && (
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
                ⚠️ لا يوجد سعر صرف محفوظ
                لهذا التاريخ أو لتاريخ سابق.
              </p>
            )}

            <label>ملاحظات</label>

            <textarea
              value={notes}
              onChange={(event) =>
                setNotes(
                  event.target.value
                )
              }
              placeholder="مثال: إيرادات اشتراكات الشهر"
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
                onClick={saveIncome}
                style={{
                  padding:
                    "12px 25px",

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
                  : "💾 حفظ الإيراد"}
              </button>

              {editingId && (
                <button
                  onClick={resetForm}
                  style={{
                    padding:
                      "12px 25px",

                    cursor:
                      "pointer",

                    background:
                      "#64748b",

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

                  color:
                    message.includes(
                      "⚠️"
                    )
                      ? "#fca5a5"
                      : message.includes(
                          "✏️"
                        )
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
        <div style={cardStyle}>
          <h3>
            إجمالي إيرادات الدولار
          </h3>

          <h2>
            {formatNumber(totalUSD)} USD
          </h2>
        </div>

        <div style={cardStyle}>
          <h3>
            إجمالي إيرادات الليرة
          </h3>

          <h2>
            {formatNumber(totalSYP)} SYP
          </h2>
        </div>

        <div style={cardStyle}>
          <h3>
            دخل صندوق البرج
          </h3>

          <p>
            <strong>
              {formatNumber(
                fundIncomeUSD
              )}{" "}
              USD
            </strong>
          </p>

          <p>
            <strong>
              {formatNumber(
                fundIncomeSYP
              )}{" "}
              SYP
            </strong>
          </p>
        </div>

        <div style={cardStyle}>
          <h3>
            إيرادات بحوزة الشركاء
          </h3>

          <p>
            <strong>
              {formatNumber(
                partnerHeldUSD
              )}{" "}
              USD
            </strong>
          </p>

          <p>
            <strong>
              {formatNumber(
                partnerHeldSYP
              )}{" "}
              SYP
            </strong>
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
        <h2>
          سجل الإيرادات (
          {incomes.length})
        </h2>

        {incomes.length === 0 ? (
          <p>
            لا يوجد إيرادات حتى الآن.
          </p>
        ) : (
          incomes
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
            .map((income) => {
              const savedRate = Number(
                income.exchangeRateValue ||
                  0
              );

              const equivalent =
                savedRate > 0
                  ? income.currency ===
                    "SYP"
                    ? Number(
                        income.amount
                      ) / savedRate
                    : Number(
                        income.amount
                      ) * savedRate
                  : null;

              return (
                <div
                  key={income.id}
                  style={{
                    padding: 15,
                    marginBottom: 10,

                    background:
                      editingId ===
                      income.id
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
                      🗼{" "}
                      {income.towerName}
                    </strong>

                    <p>
                      المبلغ:{" "}
                      {formatNumber(
                        income.amount
                      )}{" "}
                      {income.currency}
                    </p>

                    <p>
                      تاريخ العملية:{" "}
                      {income.date}
                    </p>

                    <p>
                      💼 مستلم الإيراد:{" "}
                      <strong>
                        {income.receiverName ||
                          "غير محدد – عملية قديمة"}
                      </strong>
                    </p>

                    <p>
                      طريقة الاستلام:{" "}
                      <strong>
                        {receiverTypeText[
                          income.receiverType
                        ] ||
                          "غير محدد – عملية قديمة"}
                      </strong>
                    </p>

                    {savedRate > 0 ? (
                      <>
                        <p>
                          سعر الصرف المحفوظ:{" "}
                          {formatNumber(
                            savedRate,
                            6
                          )}{" "}
                          SYP
                        </p>

                        <p>
                          تاريخ سعر الصرف:{" "}
                          {
                            income.exchangeRateDate
                          }
                        </p>

                        <p>
                          القيمة المكافئة:{" "}
                          {income.currency ===
                          "SYP"
                            ? `${formatNumber(
                                equivalent
                              )} USD`
                            : `${formatNumber(
                                equivalent
                              )} SYP`}
                        </p>
                      </>
                    ) : (
                      <p
                        style={{
                          color: "#fcd34d",
                        }}
                      >
                        سعر الصرف غير محفوظ
                        لهذه العملية.
                      </p>
                    )}

                    {income.notes && (
                      <p>
                        الملاحظات:{" "}
                        {income.notes}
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
                        editIncome(income)
                      }
                      style={{
                        padding:
                          "7px 14px",

                        cursor:
                          "pointer",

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
                        deleteIncome(
                          income.id
                        )
                      }
                      style={{
                        padding:
                          "7px 14px",

                        cursor:
                          "pointer",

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
              );
            })
        )}
      </div>
    </div>
  );
}

export default Income;