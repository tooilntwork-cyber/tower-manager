import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import PinSettings from "../components/PinSettings";

const DATA_KEYS = [
  "towers",
  "incomes",
  "expenses",
  "partners",
  "fundTransactions",
  "exchangeRates",
];

const readArray = (key) => {
  try {
    const saved = localStorage.getItem(key);

    return saved
      ? JSON.parse(saved)
      : [];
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
    return new Date(
      `${String(value).slice(
        0,
        10
      )}T00:00:00`
    ).toLocaleDateString("ar-SY");
  } catch {
    return value;
  }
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

function Settings() {
  const restoreInputRef =
    useRef(null);

  const [
    exchangeRates,
    setExchangeRates,
  ] = useState(() => {
    return readArray(
      "exchangeRates"
    ).map((rate, index) => ({
      ...rate,

      id:
        rate.id ||
        `${rate.date || "rate"}-${index}`,
    }));
  });

  const [
    formOpen,
    setFormOpen,
  ] = useState(false);

  const [
    editingId,
    setEditingId,
  ] = useState(null);

  const [
    rateDate,
    setRateDate,
  ] = useState(getToday());

  const [
    buyRate,
    setBuyRate,
  ] = useState("");

  const [
    sellRate,
    setSellRate,
  ] = useState("");

  const [
    midRate,
    setMidRate,
  ] = useState("");

  const [
    rateNotes,
    setRateNotes,
  ] = useState("");

  const [
    message,
    setMessage,
  ] = useState("");

  useEffect(() => {
    localStorage.setItem(
      "exchangeRates",
      JSON.stringify(exchangeRates)
    );
  }, [exchangeRates]);

  const calculatedMidRate =
    useMemo(() => {
      const buy = Number(
        buyRate || 0
      );

      const sell = Number(
        sellRate || 0
      );

      const manualMid = Number(
        midRate || 0
      );

      if (manualMid > 0) {
        return manualMid;
      }

      if (
        buy > 0 &&
        sell > 0
      ) {
        return (
          buy + sell
        ) / 2;
      }

      return buy || sell || 0;
    }, [
      buyRate,
      sellRate,
      midRate,
    ]);

  const sortedRates =
    useMemo(() => {
      return [...exchangeRates].sort(
        (a, b) =>
          String(
            b.date || ""
          ).localeCompare(
            String(a.date || "")
          )
      );
    }, [exchangeRates]);

  const latestRate =
    sortedRates.find(
      (rate) =>
        getRateValue(rate) > 0
    );

  const dataSummary =
    useMemo(() => {
      const towers =
        readArray("towers");

      const incomes =
        readArray("incomes");

      const expenses =
        readArray("expenses");

      const partners =
        readArray("partners");

      const fundTransactions =
        readArray(
          "fundTransactions"
        );

      const approximateSize =
        DATA_KEYS.reduce(
          (total, key) =>
            total +
            String(
              localStorage.getItem(
                key
              ) || ""
            ).length,
          0
        );

      return {
        towers:
          towers.length,

        incomes:
          incomes.length,

        expenses:
          expenses.length,

        partners:
          partners.length,

        fundTransactions:
          fundTransactions.length,

        exchangeRates:
          exchangeRates.length,

        approximateSize:
          approximateSize /
          1024,
      };
    }, [exchangeRates]);

  const resetRateForm = () => {
    setRateDate(getToday());
    setBuyRate("");
    setSellRate("");
    setMidRate("");
    setRateNotes("");
    setEditingId(null);
  };

  const openNewRateForm = () => {
    resetRateForm();
    setMessage("");
    setFormOpen(true);
  };

  const closeRateForm = () => {
    resetRateForm();
    setFormOpen(false);
  };

  const saveRate = () => {
    setMessage("");

    if (!rateDate) {
      setMessage(
        "⚠️ اختر تاريخ سعر الصرف"
      );

      return;
    }

    const buy = Number(
      buyRate || 0
    );

    const sell = Number(
      sellRate || 0
    );

    const mid =
      calculatedMidRate;

    if (
      buy <= 0 &&
      sell <= 0 &&
      mid <= 0
    ) {
      setMessage(
        "⚠️ اكتب سعر شراء أو بيع أو سعرًا وسطيًا صحيحًا"
      );

      return;
    }

    const oldRate =
      exchangeRates.find(
        (rate) =>
          String(rate.id) ===
          String(editingId)
      );

    const savedRate = {
      ...(oldRate || {}),

      id:
        editingId ||
        Date.now(),

      date:
        rateDate,

      buy,
      sell,
      mid,

      rate: mid,
      value: mid,
      usdToSyp: mid,
      usdRate: mid,

      notes:
        rateNotes.trim(),

      createdAt:
        oldRate?.createdAt ||
        new Date().toISOString(),

      updatedAt:
        new Date().toISOString(),
    };

    if (editingId) {
      setExchangeRates(
        exchangeRates.map(
          (rate) =>
            String(rate.id) ===
            String(editingId)
              ? savedRate
              : rate
        )
      );

      setMessage(
        "✅ تم تعديل سعر الصرف"
      );
    } else {
      const existingRate =
        exchangeRates.find(
          (rate) =>
            String(rate.date) ===
            String(rateDate)
        );

      if (existingRate) {
        const confirmed =
          window.confirm(
            "يوجد سعر صرف مسجل في هذا التاريخ. هل تريد استبداله بالسعر الجديد؟"
          );

        if (!confirmed) {
          return;
        }

        setExchangeRates(
          exchangeRates.map(
            (rate) =>
              String(
                rate.id
              ) ===
              String(
                existingRate.id
              )
                ? {
                    ...savedRate,
                    id:
                      existingRate.id,
                    createdAt:
                      existingRate.createdAt ||
                      savedRate.createdAt,
                  }
                : rate
          )
        );

        setMessage(
          "✅ تم تحديث سعر الصرف في التاريخ نفسه"
        );
      } else {
        setExchangeRates([
          savedRate,
          ...exchangeRates,
        ]);

        setMessage(
          "✅ تم تسجيل سعر الصرف"
        );
      }
    }

    resetRateForm();
    setFormOpen(false);
  };

  const editRate = (rate) => {
    setRateDate(
      rate.date || getToday()
    );

    setBuyRate(
      Number(rate.buy || 0) > 0
        ? String(rate.buy)
        : ""
    );

    setSellRate(
      Number(rate.sell || 0) > 0
        ? String(rate.sell)
        : ""
    );

    setMidRate(
      getRateValue(rate) > 0
        ? String(
            getRateValue(rate)
          )
        : ""
    );

    setRateNotes(
      rate.notes || ""
    );

    setEditingId(rate.id);
    setFormOpen(true);

    setMessage(
      "✏️ أنت الآن تعدّل سعر صرف"
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteRate = (rate) => {
    const confirmed =
      window.confirm(
        `هل أنت متأكد من حذف سعر الصرف بتاريخ ${formatDate(
          rate.date
        )}؟`
      );

    if (!confirmed) {
      return;
    }

    setExchangeRates(
      exchangeRates.filter(
        (savedRate) =>
          String(
            savedRate.id
          ) !==
          String(rate.id)
      )
    );

    setMessage(
      "✅ تم حذف سعر الصرف"
    );
  };

  const exportBackup = () => {
    const data = {};

    DATA_KEYS.forEach((key) => {
      data[key] =
        readArray(key);
    });

    const backup = {
      app:
        "TowerManager",

      backupVersion:
        1,

      exportedAt:
        new Date().toISOString(),

      data,
    };

    const blob = new Blob(
      [
        JSON.stringify(
          backup,
          null,
          2
        ),
      ],
      {
        type:
          "application/json;charset=utf-8",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      `TowerManager-Backup-${getToday()}.json`;

    document.body.appendChild(
      link
    );

    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    setMessage(
      "✅ تم تنزيل نسخة احتياطية من بيانات البرنامج"
    );
  };

  const openRestoreFile = () => {
    restoreInputRef.current?.click();
  };

  const restoreBackup = (
    event
  ) => {
    const file =
      event.target.files?.[0];

    event.target.value = "";

    if (!file) {
      return;
    }

    const reader =
      new FileReader();

    reader.onload = () => {
      try {
        const parsed =
          JSON.parse(
            String(
              reader.result || ""
            )
          );

        const source =
          parsed?.data &&
          typeof parsed.data ===
            "object"
            ? parsed.data
            : parsed;

        let restoredKeys = 0;

        DATA_KEYS.forEach((key) => {
          if (
            Array.isArray(
              source?.[key]
            )
          ) {
            localStorage.setItem(
              key,
              JSON.stringify(
                source[key]
              )
            );

            restoredKeys += 1;
          }
        });

        if (restoredKeys === 0) {
          setMessage(
            "⚠️ الملف المحدد لا يحتوي على نسخة احتياطية صالحة"
          );

          return;
        }

        setMessage(
          "✅ تمت استعادة النسخة الاحتياطية. سيتم تحديث البرنامج الآن."
        );

        setTimeout(() => {
          window.location.reload();
        }, 800);
      } catch {
        setMessage(
          "⚠️ تعذر قراءة ملف النسخة الاحتياطية"
        );
      }
    };

    reader.onerror = () => {
      setMessage(
        "⚠️ حدث خطأ أثناء قراءة الملف"
      );
    };

    reader.readAsText(file);
  };

  const deleteAllData = () => {
    const firstConfirm =
      window.confirm(
        "هل أنت متأكد من حذف جميع الأبراج والإيرادات والمصروفات والشركاء وحركات الصندوق؟"
      );

    if (!firstConfirm) {
      return;
    }

    const secondConfirm =
      window.confirm(
        "تحذير أخير: لا يمكن التراجع عن الحذف. تأكد من تنزيل نسخة احتياطية أولًا."
      );

    if (!secondConfirm) {
      return;
    }

    DATA_KEYS.forEach((key) => {
      localStorage.removeItem(key);
    });

    setMessage(
      "✅ تم حذف جميع بيانات البرنامج"
    );

    setTimeout(() => {
      window.location.reload();
    }, 600);
  };

  return (
    <div
      className="settings-page"
      dir="rtl"
    >
      <style>{`
        .settings-page {
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
        }

        .settings-header,
        .settings-section,
        .settings-stat {
          border: 1px solid var(--border-main);
          background: var(--bg-card);
          box-shadow: var(--shadow-card);
        }

        .settings-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          flex-wrap: wrap;
          padding: 24px;
          border-color: rgba(148, 163, 184, 0.24);
          border-radius: var(--radius-large);
          background: linear-gradient(
            135deg,
            rgba(45, 55, 74, 0.98),
            rgba(11, 27, 48, 0.98)
          );
        }

        .settings-header h1 {
          margin: 0;
          font-size: 29px;
        }

        .settings-header p {
          margin: 8px 0 0;
          color: var(--text-secondary);
        }

        .settings-version {
          padding: 8px 12px;
          border: 1px solid var(--border-main);
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.09);
          color: var(--text-secondary);
          font-size: 12px;
        }

        .settings-message {
          margin-top: 16px;
          padding: 14px 16px;
          border: 1px solid rgba(59, 130, 246, 0.28);
          border-radius: 11px;
          background: rgba(59, 130, 246, 0.1);
          color: #bfdbfe;
        }

        .settings-stats {
          display: grid;
          grid-template-columns: repeat(
            6,
            minmax(135px, 1fr)
          );
          gap: 13px;
          margin-top: 18px;
        }

        .settings-stat {
          padding: 17px;
          border-radius: var(--radius-medium);
        }

        .settings-stat span {
          color: var(--text-secondary);
          font-size: 12px;
        }

        .settings-stat strong {
          display: block;
          margin-top: 11px;
          color: #60a5fa;
          font-size: 23px;
        }

        .settings-section {
          margin-top: 18px;
          padding: 21px;
          border-radius: var(--radius-large);
        }

        .settings-section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }

        .settings-section-header h2 {
          margin: 0;
          font-size: 21px;
        }

        .settings-section-header p {
          margin: 5px 0 0;
          color: var(--text-muted);
          font-size: 12px;
        }

        .settings-primary-button,
        .settings-secondary-button,
        .settings-edit-button,
        .settings-delete-button,
        .settings-danger-button {
          min-height: 42px;
          padding: 9px 15px;
          border-radius: 10px;
          color: white;
          font-weight: 800;
          cursor: pointer;
        }

        .settings-primary-button {
          border: 1px solid rgba(96, 165, 250, 0.4);
          background: linear-gradient(
            135deg,
            #2563eb,
            #3b82f6
          );
        }

        .settings-secondary-button {
          border: 1px solid var(--border-main);
          background: rgba(148, 163, 184, 0.09);
        }

        .settings-edit-button {
          border: 1px solid rgba(250, 204, 21, 0.25);
          background: rgba(250, 204, 21, 0.09);
          color: #fde68a;
        }

        .settings-delete-button,
        .settings-danger-button {
          border: 1px solid rgba(239, 68, 68, 0.28);
          background: rgba(239, 68, 68, 0.1);
          color: #fca5a5;
        }

        .rate-form {
          margin-bottom: 18px;
          padding: 17px;
          border: 1px solid rgba(59, 130, 246, 0.25);
          border-radius: var(--radius-medium);
          background: linear-gradient(
            135deg,
            rgba(18, 48, 81, 0.9),
            rgba(10, 25, 45, 0.95)
          );
        }

        .rate-form-grid {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(210px, 1fr)
          );
          gap: 14px;
        }

        .settings-field {
          display: flex;
          flex-direction: column;
        }

        .settings-field-full {
          grid-column: 1 / -1;
        }

        .settings-field label {
          margin-bottom: 7px;
          color: var(--text-secondary);
          font-size: 13px;
          font-weight: 700;
        }

        .settings-input {
          width: 100%;
          min-height: 43px;
          padding: 9px 11px;
          border: 1px solid var(--border-strong);
          border-radius: 10px;
          background: rgba(9, 23, 41, 0.94);
          color: white;
          font-size: 14px;
        }

        textarea.settings-input {
          min-height: 85px;
          resize: vertical;
        }

        .rate-preview {
          padding: 13px;
          border: 1px solid rgba(34, 197, 94, 0.27);
          border-radius: 10px;
          background: rgba(34, 197, 94, 0.09);
          color: #bbf7d0;
        }

        .settings-actions {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
          margin-top: 16px;
        }

        .latest-rate-card {
          margin-bottom: 14px;
          padding: 15px;
          border: 1px solid rgba(34, 197, 94, 0.25);
          border-radius: 12px;
          background: rgba(34, 197, 94, 0.08);
        }

        .latest-rate-card span {
          color: var(--text-secondary);
          font-size: 12px;
        }

        .latest-rate-card strong {
          display: block;
          margin-top: 7px;
          color: #4ade80;
          font-size: 22px;
        }

        .rates-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .rate-card {
          display: grid;
          grid-template-columns:
            minmax(130px, 0.8fr)
            repeat(
              3,
              minmax(130px, 1fr)
            )
            minmax(160px, 1fr)
            auto;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: rgba(9, 24, 42, 0.7);
        }

        .rate-item span {
          display: block;
          color: var(--text-muted);
          font-size: 10px;
        }

        .rate-item strong {
          display: block;
          margin-top: 5px;
          font-size: 13px;
        }

        .rate-card-actions {
          display: flex;
          gap: 7px;
        }

        .settings-empty {
          padding: 30px;
          border: 1px dashed var(--border-strong);
          border-radius: var(--radius-medium);
          text-align: center;
          color: var(--text-muted);
        }

        .backup-grid {
          display: grid;
          grid-template-columns: repeat(
            3,
            minmax(220px, 1fr)
          );
          gap: 13px;
        }

        .backup-card {
          padding: 18px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: linear-gradient(
            135deg,
            rgba(23, 43, 67, 0.93),
            rgba(9, 24, 42, 0.96)
          );
        }

        .backup-card h3 {
          margin: 0;
          font-size: 17px;
        }

        .backup-card p {
          min-height: 54px;
          color: var(--text-secondary);
          font-size: 12px;
          line-height: 1.7;
        }

        .backup-card button {
          width: 100%;
        }

        .danger-card {
          border-color: rgba(239, 68, 68, 0.25);
          background: rgba(127, 29, 29, 0.12);
        }

        .security-wrapper {
          padding: 4px;
        }

        @media (max-width: 1200px) {
          .settings-stats {
            grid-template-columns: repeat(
              3,
              minmax(140px, 1fr)
            );
          }

          .rate-card {
            grid-template-columns: repeat(
              3,
              minmax(140px, 1fr)
            );
          }

          .rate-card-actions {
            grid-column: 1 / -1;
            justify-content: flex-end;
          }
        }

        @media (max-width: 760px) {
          .settings-header {
            padding: 18px;
          }

          .settings-header h1 {
            font-size: 24px;
          }

          .settings-stats,
          .rate-form-grid,
          .backup-grid {
            grid-template-columns: repeat(
              2,
              minmax(135px, 1fr)
            );
          }

          .settings-field-full {
            grid-column: auto;
          }

          .rate-card {
            display: flex;
            flex-direction: column;
            align-items: stretch;
          }

          .rate-card-actions {
            justify-content: stretch;
          }

          .rate-card-actions button {
            flex: 1;
          }
        }

        @media (max-width: 430px) {
          .settings-stats,
          .rate-form-grid,
          .backup-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <section className="settings-header">
        <div>
          <h1>⚙️ الإعدادات</h1>

          <p>
            أسعار الصرف والنسخ الاحتياطي والحماية وإدارة بيانات البرنامج
          </p>
        </div>

        <div className="settings-version">
          TowerManager — الإصدار 1.0
        </div>
      </section>

      {message && (
        <div className="settings-message">
          {message}
        </div>
      )}

      <section className="settings-stats">
        <div className="settings-stat">
          <span>الأبراج</span>
          <strong>{dataSummary.towers}</strong>
        </div>

        <div className="settings-stat">
          <span>الإيرادات</span>
          <strong>{dataSummary.incomes}</strong>
        </div>

        <div className="settings-stat">
          <span>المصروفات</span>
          <strong>{dataSummary.expenses}</strong>
        </div>

        <div className="settings-stat">
          <span>الشركاء</span>
          <strong>{dataSummary.partners}</strong>
        </div>

        <div className="settings-stat">
          <span>حركات الصندوق</span>
          <strong>
            {dataSummary.fundTransactions}
          </strong>
        </div>

        <div className="settings-stat">
          <span>حجم البيانات التقريبي</span>

          <strong>
            {formatNumber(
              dataSummary.approximateSize,
              1
            )}{" "}
            KB
          </strong>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-header">
          <div>
            <h2>💱 أسعار الصرف</h2>

            <p>
              حفظ سعر الدولار بحسب التاريخ لاستخدامه في التقارير والحركات
            </p>
          </div>

          <button
            type="button"
            className="settings-primary-button"
            onClick={openNewRateForm}
          >
            ＋ إضافة سعر صرف
          </button>
        </div>

        {formOpen && (
          <div className="rate-form">
            <div className="settings-section-header">
              <h2>
                {editingId
                  ? "✏️ تعديل سعر الصرف"
                  : "➕ تسجيل سعر صرف جديد"}
              </h2>

              <button
                type="button"
                className="settings-secondary-button"
                onClick={closeRateForm}
              >
                ✕ إغلاق
              </button>
            </div>

            <div className="rate-form-grid">
              <div className="settings-field">
                <label>تاريخ السعر *</label>

                <input
                  type="date"
                  value={rateDate}
                  onChange={(event) =>
                    setRateDate(
                      event.target.value
                    )
                  }
                  className="settings-input"
                />
              </div>

              <div className="settings-field">
                <label>
                  سعر الشراء SYP
                </label>

                <input
                  type="number"
                  min="0"
                  step="any"
                  value={buyRate}
                  onChange={(event) =>
                    setBuyRate(
                      event.target.value
                    )
                  }
                  placeholder="مثال: 12500"
                  className="settings-input"
                />
              </div>

              <div className="settings-field">
                <label>
                  سعر البيع SYP
                </label>

                <input
                  type="number"
                  min="0"
                  step="any"
                  value={sellRate}
                  onChange={(event) =>
                    setSellRate(
                      event.target.value
                    )
                  }
                  placeholder="مثال: 12600"
                  className="settings-input"
                />
              </div>

              <div className="settings-field">
                <label>
                  السعر الوسطي اليدوي
                </label>

                <input
                  type="number"
                  min="0"
                  step="any"
                  value={midRate}
                  onChange={(event) =>
                    setMidRate(
                      event.target.value
                    )
                  }
                  placeholder="اتركه فارغًا ليُحسب تلقائيًا"
                  className="settings-input"
                />
              </div>

              <div className="settings-field settings-field-full">
                <div className="rate-preview">
                  السعر الوسطي الذي سيُحفظ:{" "}

                  <strong>
                    {formatNumber(
                      calculatedMidRate,
                      6
                    )}{" "}
                    SYP لكل 1 USD
                  </strong>
                </div>
              </div>

              <div className="settings-field settings-field-full">
                <label>ملاحظات</label>

                <textarea
                  value={rateNotes}
                  onChange={(event) =>
                    setRateNotes(
                      event.target.value
                    )
                  }
                  placeholder="مصدر السعر أو أي ملاحظات"
                  className="settings-input"
                />
              </div>
            </div>

            <div className="settings-actions">
              <button
                type="button"
                className="settings-primary-button"
                onClick={saveRate}
              >
                💾{" "}
                {editingId
                  ? "حفظ التعديلات"
                  : "تسجيل السعر"}
              </button>

              <button
                type="button"
                className="settings-secondary-button"
                onClick={closeRateForm}
              >
                إلغاء
              </button>
            </div>
          </div>
        )}

        {latestRate && (
          <div className="latest-rate-card">
            <span>
              أحدث سعر صرف محفوظ —{" "}
              {formatDate(
                latestRate.date
              )}
            </span>

            <strong>
              {formatNumber(
                getRateValue(
                  latestRate
                ),
                6
              )}{" "}
              SYP لكل 1 USD
            </strong>
          </div>
        )}

        {sortedRates.length === 0 ? (
          <div className="settings-empty">
            لا توجد أسعار صرف محفوظة حتى الآن.
          </div>
        ) : (
          <div className="rates-list">
            {sortedRates.map(
              (rate) => (
                <article
                  key={rate.id}
                  className="rate-card"
                >
                  <div className="rate-item">
                    <span>التاريخ</span>

                    <strong>
                      {formatDate(
                        rate.date
                      )}
                    </strong>
                  </div>

                  <div className="rate-item">
                    <span>الشراء</span>

                    <strong>
                      {Number(
                        rate.buy || 0
                      ) > 0
                        ? `${formatNumber(
                            rate.buy,
                            6
                          )} SYP`
                        : "غير محدد"}
                    </strong>
                  </div>

                  <div className="rate-item">
                    <span>البيع</span>

                    <strong>
                      {Number(
                        rate.sell || 0
                      ) > 0
                        ? `${formatNumber(
                            rate.sell,
                            6
                          )} SYP`
                        : "غير محدد"}
                    </strong>
                  </div>

                  <div className="rate-item">
                    <span>السعر الوسطي</span>

                    <strong
                      style={{
                        color:
                          "#4ade80",
                      }}
                    >
                      {formatNumber(
                        getRateValue(
                          rate
                        ),
                        6
                      )}{" "}
                      SYP
                    </strong>
                  </div>

                  <div className="rate-item">
                    <span>ملاحظات</span>

                    <strong>
                      {rate.notes ||
                        "لا توجد"}
                    </strong>
                  </div>

                  <div className="rate-card-actions">
                    <button
                      type="button"
                      className="settings-edit-button"
                      onClick={() =>
                        editRate(rate)
                      }
                    >
                      ✏️ تعديل
                    </button>

                    <button
                      type="button"
                      className="settings-delete-button"
                      onClick={() =>
                        deleteRate(rate)
                      }
                    >
                      🗑️ حذف
                    </button>
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </section>

      <section className="settings-section">
        <div className="settings-section-header">
          <div>
            <h2>💾 النسخ الاحتياطي والبيانات</h2>

            <p>
              تنزيل نسخة من البيانات أو استعادتها عند الحاجة
            </p>
          </div>
        </div>

        <input
          ref={restoreInputRef}
          type="file"
          accept=".json,application/json"
          onChange={restoreBackup}
          style={{
            display: "none",
          }}
        />

        <div className="backup-grid">
          <article className="backup-card">
            <h3>📥 تنزيل نسخة احتياطية</h3>

            <p>
              يحفظ الأبراج والإيرادات والمصروفات والشركاء وحركات الصندوق وأسعار الصرف.
            </p>

            <button
              type="button"
              className="settings-primary-button"
              onClick={exportBackup}
            >
              تنزيل النسخة
            </button>
          </article>

          <article className="backup-card">
            <h3>📤 استعادة نسخة احتياطية</h3>

            <p>
              اختر ملف JSON تم تنزيله سابقًا من برنامج TowerManager.
            </p>

            <button
              type="button"
              className="settings-secondary-button"
              onClick={openRestoreFile}
            >
              اختيار ملف الاستعادة
            </button>
          </article>

          <article className="backup-card danger-card">
            <h3>🗑️ حذف جميع البيانات</h3>

            <p>
              يحذف البيانات المالية فقط، ولا يلغي رمز قفل البرنامج.
            </p>

            <button
              type="button"
              className="settings-danger-button"
              onClick={deleteAllData}
            >
              حذف جميع البيانات
            </button>
          </article>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-header">
          <div>
            <h2>🔐 حماية البرنامج</h2>

            <p>
              تشغيل رمز الدخول أو تغييره أو إلغاء الحماية
            </p>
          </div>
        </div>

        <div className="security-wrapper">
          <PinSettings />
        </div>
      </section>
    </div>
  );
}

export default Settings;