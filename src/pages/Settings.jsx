import { useEffect, useState } from "react";
import PinSettings from "../components/PinSettings";

function Settings() {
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

  const [exchangeRates, setExchangeRates] =
    useState(() => readArray("exchangeRates"));

  const [rateDate, setRateDate] =
    useState(getToday());

  const [buyRate, setBuyRate] = useState("");
  const [sellRate, setSellRate] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(
      "exchangeRates",
      JSON.stringify(exchangeRates)
    );
  }, [exchangeRates]);

  const saveRate = () => {
    const buy = Number(buyRate);
    const sell = Number(sellRate);

    if (!rateDate) {
      setMessage(
        "⚠️ اختر تاريخ سعر الصرف"
      );

      return;
    }

    if (
      !Number.isFinite(buy) ||
      !Number.isFinite(sell) ||
      buy <= 0 ||
      sell <= 0
    ) {
      setMessage(
        "⚠️ اكتب سعر الشراء والبيع بشكل صحيح"
      );

      return;
    }

    const newRate = {
      id: Date.now(),

      date: rateDate,

      buy,

      sell,

      mid: (buy + sell) / 2,

      source: "إدخال يدوي",

      notes: notes.trim(),

      createdAt: new Date().toISOString(),
    };

    setExchangeRates((currentRates) => {
      const withoutSameDate =
        currentRates.filter(
          (rate) => rate.date !== rateDate
        );

      return [
        ...withoutSameDate,
        newRate,
      ].sort((a, b) =>
        b.date.localeCompare(a.date)
      );
    });

    setBuyRate("");
    setSellRate("");
    setNotes("");

    setMessage(
      `✅ تم حفظ سعر الصرف بتاريخ ${rateDate}`
    );
  };

  const editRate = (rate) => {
    setRateDate(rate.date);

    setBuyRate(
      String(rate.buy || "")
    );

    setSellRate(
      String(rate.sell || "")
    );

    setNotes(rate.notes || "");

    setMessage(
      "✏️ عدّل البيانات ثم اضغط حفظ سعر الصرف"
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteRate = (rateId) => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف سعر الصرف؟"
    );

    if (!confirmed) return;

    setExchangeRates(
      exchangeRates.filter(
        (rate) => rate.id !== rateId
      )
    );

    setMessage(
      "✅ تم حذف سعر الصرف"
    );
  };

  const exportBackup = () => {
    const backupData = {
      programName: "TowerManager",

      backupVersion: 1,

      exportDate:
        new Date().toISOString(),

      towers: readArray("towers"),

      incomes: readArray("incomes"),

      expenses: readArray("expenses"),

      partners: readArray("partners"),

      fundTransactions: readArray(
        "fundTransactions"
      ),

      exchangeRates: readArray(
        "exchangeRates"
      ),
    };

    const fileContent = JSON.stringify(
      backupData,
      null,
      2
    );

    const blob = new Blob(
      [fileContent],
      {
        type: "application/json",
      }
    );

    const fileUrl =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = fileUrl;

    link.download =
      `TowerManager-Backup-${getToday()}.json`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(fileUrl);

    setMessage(
      "✅ تم تنزيل النسخة الاحتياطية"
    );
  };

  const restoreBackup = (event) => {
    const file =
      event.target.files?.[0];

    if (!file) return;

    if (
      !file.name
        .toLowerCase()
        .endsWith(".json")
    ) {
      setMessage(
        "⚠️ اختر ملف نسخة احتياطية بصيغة JSON"
      );

      event.target.value = "";

      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const backupData = JSON.parse(
          reader.result
        );

        if (
          !backupData ||
          typeof backupData !== "object"
        ) {
          throw new Error(
            "Invalid backup"
          );
        }

        const hasProgramData =
          Array.isArray(
            backupData.towers
          ) ||
          Array.isArray(
            backupData.incomes
          ) ||
          Array.isArray(
            backupData.expenses
          ) ||
          Array.isArray(
            backupData.partners
          ) ||
          Array.isArray(
            backupData.fundTransactions
          );

        if (!hasProgramData) {
          throw new Error(
            "Missing program data"
          );
        }

        const confirmed =
          window.confirm(
            "سيتم استبدال بيانات البرنامج الحالية ببيانات النسخة الاحتياطية. هل أنت متأكد؟"
          );

        if (!confirmed) {
          event.target.value = "";

          return;
        }

        localStorage.setItem(
          "towers",
          JSON.stringify(
            Array.isArray(
              backupData.towers
            )
              ? backupData.towers
              : []
          )
        );

        localStorage.setItem(
          "incomes",
          JSON.stringify(
            Array.isArray(
              backupData.incomes
            )
              ? backupData.incomes
              : []
          )
        );

        localStorage.setItem(
          "expenses",
          JSON.stringify(
            Array.isArray(
              backupData.expenses
            )
              ? backupData.expenses
              : []
          )
        );

        localStorage.setItem(
          "partners",
          JSON.stringify(
            Array.isArray(
              backupData.partners
            )
              ? backupData.partners
              : []
          )
        );

        localStorage.setItem(
          "fundTransactions",
          JSON.stringify(
            Array.isArray(
              backupData.fundTransactions
            )
              ? backupData.fundTransactions
              : []
          )
        );

        const restoredRates =
          Array.isArray(
            backupData.exchangeRates
          )
            ? backupData.exchangeRates
            : [];

        localStorage.setItem(
          "exchangeRates",
          JSON.stringify(restoredRates)
        );

        setExchangeRates(
          restoredRates
        );

        setMessage(
          "✅ تم استعادة النسخة الاحتياطية بنجاح"
        );

        setTimeout(() => {
          window.location.reload();
        }, 800);
      } catch (error) {
        console.error(error);

        setMessage(
          "⚠️ الملف غير صالح أو ليس نسخة احتياطية لبرنامج TowerManager"
        );
      } finally {
        event.target.value = "";
      }
    };

    reader.onerror = () => {
      setMessage(
        "⚠️ تعذر قراءة ملف النسخة الاحتياطية"
      );

      event.target.value = "";
    };

    reader.readAsText(file);
  };

  const deleteAllData = () => {
    const firstConfirm =
      window.confirm(
        "هل تريد حذف جميع بيانات البرنامج؟"
      );

    if (!firstConfirm) return;

    const secondConfirm =
      window.confirm(
        "تحذير أخير: لن تستطيع استعادة البيانات إلا إذا كان لديك ملف نسخة احتياطية."
      );

    if (!secondConfirm) return;

    localStorage.removeItem(
      "towers"
    );

    localStorage.removeItem(
      "incomes"
    );

    localStorage.removeItem(
      "expenses"
    );

    localStorage.removeItem(
      "partners"
    );

    localStorage.removeItem(
      "fundTransactions"
    );

    localStorage.removeItem(
      "exchangeRates"
    );

    setExchangeRates([]);

    setMessage(
      "✅ تم حذف جميع بيانات البرنامج"
    );

    setTimeout(() => {
      window.location.reload();
    }, 800);
  };

  const formatNumber = (value) => {
    return Number(
      value || 0
    ).toLocaleString(undefined, {
      maximumFractionDigits: 6,
    });
  };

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

  const latestRate =
    exchangeRates
      .slice()
      .sort((a, b) =>
        b.date.localeCompare(a.date)
      )[0];

  return (
    <div dir="rtl">
      <h1>⚙️ الإعدادات</h1>

      {message && (
        <p
          style={{
            background:
              message.includes("⚠️")
                ? "#7f1d1d"
                : message.includes("✏️")
                ? "#1e3a8a"
                : "#14532d",

            padding: 15,

            borderRadius: 8,

            maxWidth: 700,
          }}
        >
          {message}
        </p>
      )}

      {latestRate && (
        <div
          style={{
            background: "#1e293b",

            padding: 20,

            borderRadius: 10,

            maxWidth: 700,

            marginTop: 20,
          }}
        >
          <h2>
            💱 آخر سعر صرف محفوظ
          </h2>

          <p>
            التاريخ:{" "}
            <strong>
              {latestRate.date}
            </strong>
          </p>

          <p>
            سعر الشراء:{" "}
            <strong>
              {formatNumber(
                latestRate.buy
              )}{" "}
              SYP
            </strong>
          </p>

          <p>
            سعر البيع:{" "}
            <strong>
              {formatNumber(
                latestRate.sell
              )}{" "}
              SYP
            </strong>
          </p>

          <p>
            السعر الوسطي:{" "}
            <strong>
              {formatNumber(
                latestRate.mid
              )}{" "}
              SYP
            </strong>
          </p>
        </div>
      )}

      <div
        style={{
          background: "#1e293b",

          padding: 20,

          borderRadius: 10,

          maxWidth: 700,

          marginTop: 25,
        }}
      >
        <h2>
          ➕ إضافة سعر صرف بتاريخ
        </h2>

        <label>
          تاريخ سعر الصرف
        </label>

        <input
          type="date"
          value={rateDate}
          onChange={(event) => {
            setRateDate(
              event.target.value
            );

            setMessage("");
          }}
          style={inputStyle}
        />

        <label>
          سعر شراء الدولار
        </label>

        <input
          type="number"
          min="0"
          step="any"
          value={buyRate}
          onChange={(event) => {
            setBuyRate(
              event.target.value
            );

            setMessage("");
          }}
          placeholder="مثال: 13000"
          style={inputStyle}
        />

        <label>
          سعر بيع الدولار
        </label>

        <input
          type="number"
          min="0"
          step="any"
          value={sellRate}
          onChange={(event) => {
            setSellRate(
              event.target.value
            );

            setMessage("");
          }}
          placeholder="مثال: 13200"
          style={inputStyle}
        />

        {Number(buyRate) > 0 &&
          Number(sellRate) > 0 && (
            <p
              style={{
                color: "#93c5fd",
              }}
            >
              السعر الوسطي:{" "}
              <strong>
                {formatNumber(
                  (Number(buyRate) +
                    Number(sellRate)) /
                    2
                )}{" "}
                SYP
              </strong>
            </p>
          )}

        <label>
          ملاحظات أو مصدر السعر
        </label>

        <textarea
          value={notes}
          onChange={(event) =>
            setNotes(
              event.target.value
            )
          }
          placeholder="مثال: سعر سوق الحسكة"
          rows="3"
          style={inputStyle}
        />

        <button
          onClick={saveRate}
          style={{
            padding: "12px 25px",

            cursor: "pointer",

            background: "#16a34a",

            color: "white",

            border: "none",

            borderRadius: 7,

            fontSize: 16,
          }}
        >
          💾 حفظ سعر الصرف
        </button>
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
          📅 سجل أسعار الصرف (
          {exchangeRates.length})
        </h2>

        {exchangeRates.length === 0 ? (
          <p>
            لا يوجد أسعار صرف محفوظة حتى الآن.
          </p>
        ) : (
          exchangeRates
            .slice()
            .sort((a, b) =>
              b.date.localeCompare(
                a.date
              )
            )
            .map((rate) => (
              <div
                key={rate.id}
                style={{
                  background:
                    "#334155",

                  padding: 15,

                  borderRadius: 8,

                  marginBottom: 10,

                  display: "flex",

                  justifyContent:
                    "space-between",

                  alignItems:
                    "flex-start",

                  gap: 15,
                }}
              >
                <div>
                  <h3>
                    📅 {rate.date}
                  </h3>

                  <p>
                    شراء:{" "}
                    {formatNumber(
                      rate.buy
                    )}{" "}
                    SYP
                  </p>

                  <p>
                    بيع:{" "}
                    {formatNumber(
                      rate.sell
                    )}{" "}
                    SYP
                  </p>

                  <p>
                    وسطي:{" "}
                    {formatNumber(
                      rate.mid
                    )}{" "}
                    SYP
                  </p>

                  {rate.notes && (
                    <p>
                      الملاحظات:{" "}
                      {rate.notes}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",

                    gap: 8,

                    flexWrap: "wrap",
                  }}
                >
                  <button
                    onClick={() =>
                      editRate(rate)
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
                    }}
                  >
                    ✏️ تعديل
                  </button>

                  <button
                    onClick={() =>
                      deleteRate(
                        rate.id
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
                    }}
                  >
                    🗑️ حذف
                  </button>
                </div>
              </div>
            ))
        )}
      </div>

      <div
        style={{
          background: "#1e293b",

          padding: 20,

          borderRadius: 10,

          maxWidth: 700,

          marginTop: 25,
        }}
      >
        <h2>
          🗄️ النسخ الاحتياطي والاستعادة
        </h2>

        <p>
          النسخة تشمل الأبراج والإيرادات
          والمصروفات والشركاء وصندوق البرج
          وأسعار الصرف.
        </p>

        <div
          style={{
            display: "flex",

            gap: 12,

            flexWrap: "wrap",

            marginTop: 18,
          }}
        >
          <button
            onClick={exportBackup}
            style={{
              padding:
                "12px 20px",

              cursor: "pointer",

              background:
                "#2563eb",

              color: "white",

              border: "none",

              borderRadius: 7,

              fontSize: 16,
            }}
          >
            📥 تنزيل نسخة احتياطية
          </button>

          <label
            style={{
              padding:
                "12px 20px",

              cursor: "pointer",

              background:
                "#16a34a",

              color: "white",

              borderRadius: 7,

              fontSize: 16,

              display:
                "inline-block",
            }}
          >
            📤 استعادة نسخة احتياطية

            <input
              type="file"
              accept=".json,application/json"
              onChange={
                restoreBackup
              }
              style={{
                display: "none",
              }}
            />
          </label>
        </div>
      </div>

      <PinSettings />

      <div
        style={{
          background: "#450a0a",

          padding: 20,

          borderRadius: 10,

          maxWidth: 700,

          marginTop: 25,
        }}
      >
        <h2>
          ⚠️ حذف جميع البيانات
        </h2>

        <p>
          استخدم هذا الخيار فقط إذا أردت بدء
          البرنامج من الصفر. يُفضّل تنزيل نسخة
          احتياطية أولًا.
        </p>

        <button
          onClick={deleteAllData}
          style={{
            padding: "12px 20px",

            cursor: "pointer",

            background: "#dc2626",

            color: "white",

            border: "none",

            borderRadius: 7,

            fontSize: 16,
          }}
        >
          🗑️ حذف جميع بيانات البرنامج
        </button>
      </div>
    </div>
  );
}

export default Settings;