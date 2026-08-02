import {
  useEffect,
  useMemo,
  useState,
} from "react";

function Receipts() {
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

  const towers = readArray("towers");
  const incomes = readArray("incomes");
  const expenses = readArray("expenses");

  const fundTransactions = readArray(
    "fundTransactions"
  );

  const [towerId, setTowerId] =
    useState("all");

  const [operationType, setOperationType] =
    useState("all");

  const [
    selectedOperationId,
    setSelectedOperationId,
  ] = useState("");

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

  const receiverTypeNames = {
    towerFund: "دخل إلى صندوق البرج",
    partner: "استلمه أحد الشركاء",
    other: "استلمه شخص أو جهة أخرى",
    unassigned: "غير محدد – عملية قديمة",
  };

  const paymentTreatmentNames = {
    reimbursable:
      "مستحق للشريك ويجب إرجاعه",

    contribution:
      "مساهمة إضافية غير مستردة",

    deductProfit:
      "يُخصم من أرباح الشريك",

    towerFund:
      "مدفوع من صندوق البرج",
  };

  const getIncomeReceiverName = (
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
      return (
        income.partnerName ||
        "شريك غير محدد"
      );
    }

    if (
      income.receiverType === "other"
    ) {
      return (
        income.receiverOtherName ||
        "جهة غير محددة"
      );
    }

    return "غير محدد – عملية قديمة";
  };

  const operations = useMemo(() => {
    const incomeOperations =
      incomes.map((income) => ({
        uniqueId: `income-${income.id}`,

        originalId: income.id,

        kind: "income",

        receiptTitle:
          "إيصال قبض إيراد",

        operationName: "إيراد",

        direction: "وارد",

        towerId: String(
          income.towerId || ""
        ),

        towerName:
          income.towerName ||
          "برج غير معروف",

        amount: Number(
          income.amount || 0
        ),

        currency:
          income.currency || "USD",

        date: income.date,

        personLabel:
          "مستلم مبلغ الإيراد",

        personName:
          getIncomeReceiverName(income),

        receiverTypeName:
          receiverTypeNames[
            income.receiverType
          ] ||
          "غير محدد – عملية قديمة",

        details:
          income.notes ||
          "إيراد مسجل للبرج",

        exchangeRateValue:
          income.exchangeRateValue,

        exchangeRateDate:
          income.exchangeRateDate,

        exchangeRateType:
          income.exchangeRateType,
      }));

    const expenseOperations =
      expenses.map((expense) => ({
        uniqueId: `expense-${expense.id}`,

        originalId: expense.id,

        kind: "expense",

        receiptTitle:
          "سند صرف مصروف",

        operationName:
          expense.category ||
          "مصروف",

        direction: "صادر",

        towerId: String(
          expense.towerId || ""
        ),

        towerName:
          expense.towerName ||
          "برج غير معروف",

        amount: Number(
          expense.amount || 0
        ),

        currency:
          expense.currency || "USD",

        date: expense.date,

        personLabel: "دافع المصروف",

        personName:
          expense.paidByName ||
          (
            expense.payerType ===
            "towerFund"
              ? "صندوق البرج"
              : "غير محدد"
          ),

        paymentTreatment:
          paymentTreatmentNames[
            expense.paymentTreatment
          ] ||
          (
            expense.payerType ===
            "towerFund"
              ? "مدفوع من صندوق البرج"
              : "غير محددة"
          ),

        details:
          expense.notes || "",

        exchangeRateValue:
          expense.exchangeRateValue,

        exchangeRateDate:
          expense.exchangeRateDate,

        exchangeRateType:
          expense.exchangeRateType,
      }));

    const fundOperations =
      fundTransactions.map(
        (transaction) => ({
          uniqueId:
            `fund-${transaction.id}`,

          originalId:
            transaction.id,

          kind: "fund",

          receiptTitle:
            transaction.direction ===
            "in"
              ? "سند قبض صندوق"
              : "سند صرف صندوق",

          operationName:
            transaction.typeName ||
            "حركة صندوق",

          direction:
            transaction.direction ===
            "in"
              ? "وارد"
              : "صادر",

          towerId: String(
            transaction.towerId || ""
          ),

          towerName:
            transaction.towerName ||
            "برج غير معروف",

          amount: Number(
            transaction.amount || 0
          ),

          currency:
            transaction.currency ||
            "USD",

          date: transaction.date,

          personLabel: "اسم الشريك",

          personName:
            transaction.partnerName ||
            "غير محدد",

          details:
            transaction.notes || "",

          exchangeRateValue:
            transaction.exchangeRateValue,

          exchangeRateDate:
            transaction.exchangeRateDate,

          exchangeRateType:
            transaction.exchangeRateType,
        })
      );

    return [
      ...incomeOperations,
      ...expenseOperations,
      ...fundOperations,
    ].sort((a, b) => {
      if (a.date === b.date) {
        return (
          Number(b.originalId) -
          Number(a.originalId)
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
    expenses,
    fundTransactions,
  ]);

  const filteredOperations =
    useMemo(() => {
      return operations.filter(
        (operation) => {
          const matchesTower =
            towerId === "all" ||
            String(
              operation.towerId
            ) === String(towerId);

          const matchesType =
            operationType === "all" ||
            operation.kind ===
              operationType;

          return (
            matchesTower &&
            matchesType
          );
        }
      );
    }, [
      operations,
      towerId,
      operationType,
    ]);

  useEffect(() => {
    const operationExists =
      filteredOperations.some(
        (operation) =>
          operation.uniqueId ===
          selectedOperationId
      );

    if (!operationExists) {
      setSelectedOperationId("");
    }
  }, [
    filteredOperations,
    selectedOperationId,
  ]);

  const selectedOperation =
    filteredOperations.find(
      (operation) =>
        operation.uniqueId ===
        selectedOperationId
    ) || null;

  const getReceiptNumber = (
    operation
  ) => {
    if (!operation) return "";

    const prefixes = {
      income: "INC",
      expense: "EXP",
      fund: "FUND",
    };

    return `TM-${
      prefixes[operation.kind]
    }-${operation.originalId}`;
  };

  const getRateTypeName = (
    rateType
  ) => {
    const names = {
      buy: "شراء",
      sell: "بيع",
      mid: "وسطي",
    };

    return (
      names[rateType] ||
      "غير محدد"
    );
  };

  const printReceipt = () => {
    if (!selectedOperation) {
      window.alert(
        "اختر عملية مالية أولًا"
      );

      return;
    }

    window.print();
  };

  const inputStyle = {
    width: "100%",
    padding: 11,
    marginTop: 6,
    marginBottom: 15,
    boxSizing: "border-box",
    fontSize: 16,
    borderRadius: 7,
    border: "1px solid #64748b",
  };

  const rowStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 20,
    padding: "11px 0",
    borderBottom:
      "1px solid #94a3b8",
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
            .mobile-topbar,
            .sidebar-overlay,
            .no-print {
              display: none !important;
            }

            main,
            .tower-main {
              padding: 0 !important;
              margin: 0 !important;
              background: white !important;
              color: black !important;
              overflow: visible !important;
            }

            .receipt-print {
              display: block !important;
              width: 100% !important;
              max-width: none !important;
              margin: 0 !important;
              padding: 30px !important;
              background: white !important;
              color: black !important;
              box-shadow: none !important;
              border: 2px solid black !important;
              border-radius: 0 !important;
              box-sizing: border-box !important;
            }

            .receipt-print * {
              color: black !important;
              border-color: #555 !important;
            }

            .receipt-signatures {
              break-inside: avoid;
            }
          }

          @media (max-width: 650px) {
            .receipt-signatures {
              flex-direction: column;
            }
          }
        `}
      </style>

      <div className="no-print">
        <h1>
          🧾 الإيصالات والسندات
        </h1>

        <div
          style={{
            background: "#1e293b",
            padding: 20,
            borderRadius: 10,
            maxWidth: 800,
            marginTop: 20,
          }}
        >
          <h2>
            🔍 اختيار العملية المالية
          </h2>

          <label>البرج</label>

          <select
            value={towerId}
            onChange={(event) => {
              setTowerId(
                event.target.value
              );

              setSelectedOperationId(
                ""
              );
            }}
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

          <label>نوع العملية</label>

          <select
            value={operationType}
            onChange={(event) => {
              setOperationType(
                event.target.value
              );

              setSelectedOperationId(
                ""
              );
            }}
            style={inputStyle}
          >
            <option value="all">
              جميع العمليات
            </option>

            <option value="income">
              💰 الإيرادات
            </option>

            <option value="expense">
              💸 المصروفات
            </option>

            <option value="fund">
              💼 حركات الصندوق
            </option>
          </select>

          <label>
            العملية المراد إصدار سند لها
          </label>

          <select
            value={selectedOperationId}
            onChange={(event) =>
              setSelectedOperationId(
                event.target.value
              )
            }
            style={inputStyle}
          >
            <option value="">
              اختر العملية
            </option>

            {filteredOperations.map(
              (operation) => (
                <option
                  key={
                    operation.uniqueId
                  }
                  value={
                    operation.uniqueId
                  }
                >
                  {operation.date} —{" "}
                  {operation.towerName} —{" "}
                  {
                    operation.operationName
                  }{" "}
                  —{" "}
                  {formatNumber(
                    operation.amount
                  )}{" "}
                  {operation.currency}
                </option>
              )
            )}
          </select>

          {filteredOperations.length ===
            0 && (
            <p
              style={{
                color: "#fca5a5",
              }}
            >
              لا توجد عمليات مطابقة
              للاختيار.
            </p>
          )}

          <button
            type="button"
            onClick={printReceipt}
            disabled={!selectedOperation}
            style={{
              padding: "12px 25px",

              cursor: selectedOperation
                ? "pointer"
                : "not-allowed",

              background:
                selectedOperation
                  ? "#2563eb"
                  : "#64748b",

              color: "white",
              border: "none",
              borderRadius: 7,
              fontSize: 16,
            }}
          >
            🖨️ طباعة السند
          </button>
        </div>
      </div>

      {selectedOperation ? (
        <div
          className="receipt-print"
          style={{
            background: "#f8fafc",
            color: "#0f172a",
            padding: 30,
            borderRadius: 12,
            maxWidth: 850,
            marginTop: 30,
            boxShadow:
              "0 10px 30px rgba(0, 0, 0, 0.25)",
          }}
        >
          <div
            style={{
              textAlign: "center",
              borderBottom:
                "2px solid #334155",
              paddingBottom: 20,
              marginBottom: 20,
            }}
          >
            <h1
              style={{
                marginBottom: 5,
              }}
            >
              🏢 TowerManager
            </h1>

            <h2 style={{ margin: 0 }}>
              {
                selectedOperation.receiptTitle
              }
            </h2>
          </div>

          <div style={rowStyle}>
            <strong>رقم السند</strong>

            <span>
              {getReceiptNumber(
                selectedOperation
              )}
            </span>
          </div>

          <div style={rowStyle}>
            <strong>
              تاريخ العملية
            </strong>

            <span>
              {formatDate(
                selectedOperation.date
              )}
            </span>
          </div>

          <div style={rowStyle}>
            <strong>البرج</strong>

            <span>
              {
                selectedOperation.towerName
              }
            </span>
          </div>

          <div style={rowStyle}>
            <strong>نوع العملية</strong>

            <span>
              {
                selectedOperation.operationName
              }
            </span>
          </div>

          <div style={rowStyle}>
            <strong>اتجاه الحركة</strong>

            <span>
              {
                selectedOperation.direction
              }
            </span>
          </div>

          <div style={rowStyle}>
            <strong>
              {
                selectedOperation.personLabel
              }
            </strong>

            <span>
              {
                selectedOperation.personName
              }
            </span>
          </div>

          {selectedOperation.receiverTypeName && (
            <div style={rowStyle}>
              <strong>
                طريقة استلام الإيراد
              </strong>

              <span>
                {
                  selectedOperation.receiverTypeName
                }
              </span>
            </div>
          )}

          <div
            style={{
              ...rowStyle,
              background: "#e2e8f0",
              padding: 18,
              marginTop: 15,
              borderRadius: 8,
              fontSize: 21,
            }}
          >
            <strong>المبلغ</strong>

            <strong>
              {formatNumber(
                selectedOperation.amount
              )}{" "}
              {
                selectedOperation.currency
              }
            </strong>
          </div>

          {selectedOperation.paymentTreatment && (
            <div style={rowStyle}>
              <strong>
                طريقة احتساب المصروف
              </strong>

              <span>
                {
                  selectedOperation.paymentTreatment
                }
              </span>
            </div>
          )}

          {Number(
            selectedOperation.exchangeRateValue
          ) > 0 && (
            <>
              <div style={rowStyle}>
                <strong>
                  نوع سعر الصرف
                </strong>

                <span>
                  {getRateTypeName(
                    selectedOperation.exchangeRateType
                  )}
                </span>
              </div>

              <div style={rowStyle}>
                <strong>
                  سعر الصرف المحفوظ
                </strong>

                <span>
                  {formatNumber(
                    selectedOperation.exchangeRateValue,
                    6
                  )}{" "}
                  SYP لكل 1 USD
                </span>
              </div>

              <div style={rowStyle}>
                <strong>
                  تاريخ سعر الصرف
                </strong>

                <span>
                  {formatDate(
                    selectedOperation.exchangeRateDate
                  )}
                </span>
              </div>
            </>
          )}

          <div
            style={{
              marginTop: 25,
              padding: 15,
              minHeight: 70,
              border:
                "1px solid #64748b",
              borderRadius: 8,
            }}
          >
            <strong>
              البيان والتفاصيل:
            </strong>

            <p>
              {selectedOperation.details ||
                "لا توجد تفاصيل إضافية."}
            </p>
          </div>

          <div
            className="receipt-signatures"
            style={{
              display: "flex",
              justifyContent:
                "space-between",
              gap: 40,
              marginTop: 70,
              textAlign: "center",
            }}
          >
            <div style={{ flex: 1 }}>
              <p>توقيع المستلم</p>

              <div
                style={{
                  borderBottom:
                    "1px solid #334155",
                  height: 45,
                }}
              />
            </div>

            <div style={{ flex: 1 }}>
              <p>توقيع المسؤول</p>

              <div
                style={{
                  borderBottom:
                    "1px solid #334155",
                  height: 45,
                }}
              />
            </div>
          </div>

          <p
            style={{
              textAlign: "center",
              marginTop: 45,
              fontSize: 13,
            }}
          >
            تم إنشاء هذا السند بواسطة برنامج
            TowerManager
          </p>
        </div>
      ) : (
        <div
          className="no-print"
          style={{
            background: "#1e293b",
            padding: 25,
            borderRadius: 10,
            marginTop: 25,
            maxWidth: 800,
          }}
        >
          <p>
            اختر عملية مالية حتى تظهر
            معاينة الإيصال أو السند.
          </p>
        </div>
      )}
    </div>
  );
}

export default Receipts;