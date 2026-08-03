import { useEffect, useMemo, useState } from "react";

const readArray = (key) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const formatNumber = (value, digits = 2) =>
  Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: digits,
  });

const normalizeName = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[ًٌٍَُِّْـ]/g, "");

const getOwnershipPercentage = (partner) => {
  if (partner.ownershipPercentage !== undefined) {
    return Number(partner.ownershipPercentage || 0);
  }

  if (partner.percentage !== undefined) {
    const value = Number(partner.percentage || 0);
    return value <= 1 ? value * 100 : value;
  }

  if (partner.sharePercentage !== undefined) {
    const value = Number(partner.sharePercentage || 0);
    return value <= 1 ? value * 100 : value;
  }

  if (partner.ownership !== undefined) {
    const value = Number(partner.ownership || 0);
    return value <= 1 ? value * 100 : value;
  }

  if (partner.share !== undefined) {
    const value = Number(partner.share || 0);
    return value <= 1 ? value * 100 : value;
  }

  if (
    Number(partner.shareNumerator) > 0 &&
    Number(partner.shareDenominator) > 0
  ) {
    return (
      (Number(partner.shareNumerator) /
        Number(partner.shareDenominator)) *
      100
    );
  }

  return 0;
};

function Partners() {
  const towers = readArray("towers");
  const incomes = readArray("incomes");
  const expenses = readArray("expenses");
  const fundTransactions = readArray("fundTransactions");

  const [partners, setPartners] = useState(() => readArray("partners"));

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const [towerId, setTowerId] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [shareMode, setShareMode] = useState("percentage");
  const [ownershipPercentage, setOwnershipPercentage] = useState("");
  const [shareNumerator, setShareNumerator] = useState("");
  const [shareDenominator, setShareDenominator] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [towerFilter, setTowerFilter] = useState("all");

  useEffect(() => {
    localStorage.setItem("partners", JSON.stringify(partners));
  }, [partners]);

  const calculatedPercentage = useMemo(() => {
    if (shareMode === "percentage") {
      return Number(ownershipPercentage || 0);
    }

    const numerator = Number(shareNumerator || 0);
    const denominator = Number(shareDenominator || 0);

    if (numerator <= 0 || denominator <= 0) {
      return 0;
    }

    return (numerator / denominator) * 100;
  }, [
    shareMode,
    ownershipPercentage,
    shareNumerator,
    shareDenominator,
  ]);

  const getTowerName = (selectedTowerId) =>
    towers.find(
      (tower) => String(tower.id) === String(selectedTowerId)
    )?.name || "برج غير معروف";

  const hasPartnerRelations = (partnerId) => {
    const hasIncome = incomes.some(
      (income) =>
        String(income.receiverPartnerId) === String(partnerId)
    );

    const hasExpense = expenses.some(
      (expense) =>
        String(expense.payerPartnerId) === String(partnerId)
    );

    const hasFundTransaction = fundTransactions.some(
      (transaction) =>
        String(transaction.partnerId) === String(partnerId)
    );

    return hasIncome || hasExpense || hasFundTransaction;
  };

  const existingTowerOwnership = useMemo(() => {
    if (!towerId) return 0;

    return partners
      .filter(
        (partner) =>
          String(partner.towerId) === String(towerId) &&
          String(partner.id) !== String(editingId)
      )
      .reduce(
        (total, partner) => total + getOwnershipPercentage(partner),
        0
      );
  }, [partners, towerId, editingId]);

  const ownershipAfterSaving =
    existingTowerOwnership + calculatedPercentage;

  const resetForm = () => {
    setTowerId("");
    setPartnerName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setNotes("");
    setShareMode("percentage");
    setOwnershipPercentage("");
    setShareNumerator("");
    setShareDenominator("");
    setEditingId(null);
  };

  const openNewForm = () => {
    resetForm();
    setMessage("");
    setFormOpen(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const closeForm = () => {
    resetForm();
    setFormOpen(false);
    setMessage("");
  };

  const savePartner = () => {
    setMessage("");

    if (!towerId) {
      setMessage("⚠️ اختر البرج");
      return;
    }

    if (!partnerName.trim()) {
      setMessage("⚠️ اكتب اسم الشريك");
      return;
    }

    if (calculatedPercentage <= 0 || calculatedPercentage > 100) {
      setMessage("⚠️ اكتب نسبة ملكية صحيحة بين 0 و100%");
      return;
    }

    if (ownershipAfterSaving > 100.0001) {
      setMessage(
        `⚠️ مجموع ملكية البرج سيصبح ${formatNumber(
          ownershipAfterSaving,
          4
        )}% ولا يمكن أن يتجاوز 100%`
      );
      return;
    }

    const selectedTower = towers.find(
      (tower) => String(tower.id) === String(towerId)
    );

    if (!selectedTower) {
      setMessage("⚠️ البرج المحدد غير موجود");
      return;
    }

    const duplicatePartner = partners.some(
      (partner) =>
        String(partner.towerId) === String(towerId) &&
        String(partner.id) !== String(editingId) &&
        normalizeName(partner.name) === normalizeName(partnerName)
    );

    if (duplicatePartner) {
      setMessage("⚠️ هذا الشريك مسجل مسبقًا ضمن نفس البرج");
      return;
    }

    const oldPartner = partners.find(
      (partner) => String(partner.id) === String(editingId)
    );

    const numerator =
      shareMode === "fraction" ? Number(shareNumerator || 0) : 0;

    const denominator =
      shareMode === "fraction" ? Number(shareDenominator || 0) : 0;

    const savedPartner = {
      ...(oldPartner || {}),

      id: editingId || Date.now(),

      towerId: selectedTower.id,
      towerName: selectedTower.name,

      name: partnerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      notes: notes.trim(),

      shareMode,
      shareNumerator: numerator,
      shareDenominator: denominator,

      ownershipFraction:
        shareMode === "fraction" ? `${numerator}/${denominator}` : "",

      ownershipPercentage: calculatedPercentage,
      percentage: calculatedPercentage,
      sharePercentage: calculatedPercentage,
      ownership: calculatedPercentage,
      share: calculatedPercentage / 100,

      createdAt: oldPartner?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      setPartners(
        partners.map((partner) =>
          String(partner.id) === String(editingId)
            ? savedPartner
            : partner
        )
      );

      setMessage("✅ تم تعديل بيانات الشريك بنجاح");
    } else {
      setPartners([savedPartner, ...partners]);
      setMessage("✅ تم تسجيل الشريك بنجاح");
    }

    resetForm();
    setFormOpen(false);
  };

  const editPartner = (partner) => {
    const hasFraction =
      Number(partner.shareNumerator) > 0 &&
      Number(partner.shareDenominator) > 0;

    setTowerId(String(partner.towerId || ""));
    setPartnerName(partner.name || "");
    setPhone(partner.phone || "");
    setEmail(partner.email || "");
    setAddress(partner.address || "");
    setNotes(partner.notes || "");

    setShareMode(hasFraction ? "fraction" : "percentage");

    setOwnershipPercentage(
      hasFraction ? "" : String(getOwnershipPercentage(partner) || "")
    );

    setShareNumerator(
      hasFraction ? String(partner.shareNumerator) : ""
    );

    setShareDenominator(
      hasFraction ? String(partner.shareDenominator) : ""
    );

    setEditingId(partner.id);
    setFormOpen(true);
    setMessage("✏️ أنت الآن تعدّل بيانات الشريك");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deletePartner = (partner) => {
    if (hasPartnerRelations(partner.id)) {
      setMessage(
        "⚠️ لا يمكن حذف هذا الشريك لأنه مرتبط بإيرادات أو مصروفات أو حركات صندوق. يمكن تعديل بياناته فقط."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    const confirmed = window.confirm(
      `هل أنت متأكد من حذف الشريك ${partner.name}؟`
    );

    if (!confirmed) return;

    setPartners(
      partners.filter(
        (savedPartner) =>
          String(savedPartner.id) !== String(partner.id)
      )
    );

    setMessage("✅ تم حذف الشريك");
  };

  const getPartnerAccount = (partner, currency) => {
    const reimbursableExpenses = expenses
      .filter(
        (expense) =>
          String(expense.towerId) === String(partner.towerId) &&
          String(expense.payerPartnerId) === String(partner.id) &&
          expense.payerType === "partner" &&
          expense.paymentTreatment === "reimbursable" &&
          expense.currency === currency
      )
      .reduce(
        (total, expense) => total + Number(expense.amount || 0),
        0
      );

    const receivedIncome = incomes
      .filter(
        (income) =>
          String(income.towerId) === String(partner.towerId) &&
          String(income.receiverPartnerId) === String(partner.id) &&
          income.receiverType === "partner" &&
          income.currency === currency
      )
      .reduce(
        (total, income) => total + Number(income.amount || 0),
        0
      );

    const partnerTransactions = fundTransactions.filter(
      (transaction) =>
        String(transaction.towerId) === String(partner.towerId) &&
        String(transaction.partnerId) === String(partner.id) &&
        transaction.currency === currency
    );

    const sumType = (type) =>
      partnerTransactions
        .filter((transaction) => transaction.type === type)
        .reduce(
          (total, transaction) =>
            total + Number(transaction.amount || 0),
          0
        );

    return {
      due:
        reimbursableExpenses +
        sumType("partnerDeposit") -
        sumType("reimbursement"),

      heldIncome:
        receivedIncome -
        sumType("incomeRemittance"),

      advance:
        sumType("advance") -
        sumType("repayAdvance"),

      profitAdvance:
        sumType("profitAdvance"),
    };
  };

  const filteredPartners = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return partners
      .filter((partner) => {
        const matchesTower =
          towerFilter === "all" ||
          String(partner.towerId) === String(towerFilter);

        const searchableText = [
          partner.name,
          partner.phone,
          partner.email,
          partner.address,
          partner.towerName,
          partner.notes,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return (
          matchesTower &&
          (!search || searchableText.includes(search))
        );
      })
      .sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""), "ar")
      );
  }, [partners, towerFilter, searchTerm]);

  const uniquePeopleCount = useMemo(() => {
    return new Set(
      partners
        .map((partner) => normalizeName(partner.name))
        .filter(Boolean)
    ).size;
  }, [partners]);

  const towersWithPartnersCount = useMemo(() => {
    return new Set(
      partners.map((partner) => String(partner.towerId))
    ).size;
  }, [partners]);

  const towerOwnershipSummaries = useMemo(() => {
    return towers
      .map((tower) => {
        const towerPartners = partners.filter(
          (partner) =>
            String(partner.towerId) === String(tower.id)
        );

        const totalOwnership = towerPartners.reduce(
          (total, partner) =>
            total + getOwnershipPercentage(partner),
          0
        );

        return {
          ...tower,
          partnersCount: towerPartners.length,
          totalOwnership,
          remainingOwnership: 100 - totalOwnership,
        };
      })
      .filter((tower) => tower.partnersCount > 0);
  }, [towers, partners]);

  return (
    <div className="partners-page" dir="rtl">
      <style>{`
        .partners-page {
          width: 100%;
          max-width: 1500px;
          margin: 0 auto;
        }

        .partners-header,
        .partners-section,
        .partners-form-section {
          border: 1px solid var(--border-main);
          border-radius: var(--radius-large);
          background: var(--bg-card);
          box-shadow: var(--shadow-card);
        }

        .partners-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          flex-wrap: wrap;
          padding: 24px;
          border-color: rgba(168, 85, 247, 0.25);
          background: linear-gradient(
            135deg,
            rgba(69, 38, 105, 0.97),
            rgba(14, 28, 50, 0.98)
          );
        }

        .partners-header h1 {
          margin: 0;
          font-size: 29px;
        }

        .partners-header p {
          margin: 8px 0 0;
          color: var(--text-secondary);
        }

        .primary-button,
        .secondary-button,
        .edit-button,
        .delete-button {
          min-height: 42px;
          padding: 9px 15px;
          border-radius: 10px;
          color: white;
          font-weight: 800;
          cursor: pointer;
        }

        .primary-button {
          border: 1px solid rgba(192, 132, 252, 0.4);
          background: linear-gradient(135deg, #7c3aed, #a855f7);
        }

        .secondary-button {
          border: 1px solid var(--border-main);
          background: rgba(148, 163, 184, 0.09);
        }

        .partners-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(160px, 1fr));
          gap: 13px;
          margin-top: 18px;
        }

        .partner-stat {
          padding: 17px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: var(--bg-card);
        }

        .partner-stat span {
          color: var(--text-secondary);
          font-size: 13px;
        }

        .partner-stat strong {
          display: block;
          margin-top: 12px;
          color: #c084fc;
          font-size: 26px;
        }

        .partners-message {
          margin-top: 16px;
          padding: 14px 16px;
          border: 1px solid rgba(59, 130, 246, 0.28);
          border-radius: 11px;
          background: rgba(59, 130, 246, 0.1);
        }

        .partners-form-section,
        .partners-section {
          margin-top: 18px;
          padding: 21px;
        }

        .partners-form-section {
          border-color: rgba(168, 85, 247, 0.25);
          background: linear-gradient(
            135deg,
            rgba(52, 35, 78, 0.97),
            rgba(15, 27, 48, 0.98)
          );
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }

        .section-header h2 {
          margin: 0;
          font-size: 21px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(220px, 1fr));
          gap: 15px;
        }

        .form-field {
          display: flex;
          flex-direction: column;
        }

        .form-full {
          grid-column: 1 / -1;
        }

        .form-field label {
          margin-bottom: 7px;
          color: var(--text-secondary);
          font-size: 14px;
          font-weight: 700;
        }

        .form-input {
          width: 100%;
          min-height: 44px;
          padding: 10px 12px;
          border: 1px solid var(--border-strong);
          border-radius: 10px;
          background: rgba(12, 21, 38, 0.94);
          color: white;
          font-size: 15px;
        }

        textarea.form-input {
          min-height: 95px;
          resize: vertical;
        }

        .share-options {
          display: grid;
          grid-template-columns: repeat(2, minmax(180px, 1fr));
          gap: 10px;
        }

        .share-option {
          padding: 13px;
          border: 1px solid var(--border-main);
          border-radius: 11px;
          background: rgba(12, 21, 38, 0.7);
          cursor: pointer;
        }

        .share-option.active {
          border-color: rgba(192, 132, 252, 0.45);
          background: rgba(168, 85, 247, 0.12);
        }

        .share-option input {
          margin-left: 8px;
        }

        .fraction-grid {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: end;
          gap: 10px;
        }

        .fraction-divider {
          padding-bottom: 10px;
          font-size: 25px;
          font-weight: 800;
        }

        .ownership-preview {
          padding: 14px;
          border: 1px solid ${
            ownershipAfterSaving > 100.0001
              ? "rgba(239,68,68,.35)"
              : "rgba(34,197,94,.3)"
          };
          border-radius: 11px;
          background: ${
            ownershipAfterSaving > 100.0001
              ? "rgba(239,68,68,.1)"
              : "rgba(34,197,94,.08)"
          };
          line-height: 1.8;
        }

        .form-actions,
        .card-actions {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
          margin-top: 18px;
        }

        .ownership-grid,
        .partners-grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(290px, 1fr)
          );
          gap: 13px;
        }

        .ownership-card,
        .partner-card {
          padding: 17px;
          border: 1px solid var(--border-main);
          border-radius: var(--radius-medium);
          background: linear-gradient(
            135deg,
            rgba(34, 31, 58, 0.93),
            rgba(10, 24, 42, 0.95)
          );
        }

        .ownership-card h3,
        .partner-card h3 {
          margin: 0;
        }

        .ownership-progress {
          height: 10px;
          margin: 15px 0 10px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.13);
        }

        .ownership-progress div {
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #7c3aed, #c084fc);
        }

        .ownership-numbers,
        .partner-header {
          display: flex;
          justify-content: space-between;
          gap: 10px;
        }

        .ownership-numbers {
          color: var(--text-secondary);
          font-size: 12px;
        }

        .partner-header p {
          margin: 5px 0 0;
          color: var(--text-muted);
          font-size: 12px;
        }

        .partner-share {
          height: fit-content;
          padding: 6px 9px;
          border-radius: 999px;
          background: rgba(168, 85, 247, 0.13);
          color: #d8b4fe;
          font-size: 12px;
          font-weight: 800;
        }

        .partner-info-grid,
        .partner-account-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(120px, 1fr));
          gap: 8px;
          margin-top: 14px;
        }

        .partner-info,
        .partner-account {
          padding: 10px;
          border: 1px solid var(--border-main);
          border-radius: 10px;
          background: rgba(8, 20, 36, 0.48);
        }

        .partner-info span,
        .partner-account span {
          display: block;
          color: var(--text-muted);
          font-size: 10px;
        }

        .partner-info strong,
        .partner-account strong {
          display: block;
          margin-top: 5px;
          font-size: 12px;
          line-height: 1.6;
        }

        .edit-button,
        .delete-button {
          flex: 1;
          min-height: 39px;
        }

        .edit-button {
          border: 1px solid rgba(250, 204, 21, 0.25);
          background: rgba(250, 204, 21, 0.09);
          color: #fde68a;
        }

        .delete-button {
          border: 1px solid rgba(239, 68, 68, 0.25);
          background: rgba(239, 68, 68, 0.09);
          color: #fca5a5;
        }

        .partners-filters {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
        }

        .filter-input {
          min-height: 42px;
          padding: 9px 12px;
          border: 1px solid var(--border-strong);
          border-radius: 10px;
          background: rgba(12, 21, 38, 0.92);
          color: white;
          font-size: 14px;
        }

        .partners-empty {
          padding: 32px;
          border: 1px dashed var(--border-strong);
          border-radius: var(--radius-medium);
          text-align: center;
          color: var(--text-muted);
        }

        @media (max-width: 700px) {
          .partners-header {
            padding: 18px;
          }

          .partners-header h1 {
            font-size: 24px;
          }

          .partners-header .primary-button {
            width: 100%;
          }

          .partners-stats,
          .form-grid,
          .share-options,
          .partner-info-grid,
          .partner-account-grid {
            grid-template-columns: 1fr;
          }

          .form-full {
            grid-column: auto;
          }

          .fraction-grid {
            grid-template-columns: 1fr;
          }

          .fraction-divider {
            display: none;
          }

          .partners-filters,
          .filter-input {
            width: 100%;
          }
        }
      `}</style>

      <section className="partners-header">
        <div>
          <h1>👥 إدارة الشركاء</h1>

          <p>
            تسجيل شركاء كل برج ونسب ملكيتهم وحساباتهم المالية
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={openNewForm}
        >
          ＋ إضافة شريك جديد
        </button>
      </section>

      <section className="partners-stats">
        <div className="partner-stat">
          <span>عدد الأشخاص</span>
          <strong>{uniquePeopleCount}</strong>
        </div>

        <div className="partner-stat">
          <span>سجلات الشراكة</span>
          <strong>{partners.length}</strong>
        </div>

        <div className="partner-stat">
          <span>الأبراج التي فيها شركاء</span>
          <strong>{towersWithPartnersCount}</strong>
        </div>
      </section>

      {message && <div className="partners-message">{message}</div>}

      {formOpen && (
        <section className="partners-form-section">
          <div className="section-header">
            <h2>
              {editingId
                ? "✏️ تعديل بيانات الشريك"
                : "➕ إضافة شريك جديد"}
            </h2>

            <button
              type="button"
              className="secondary-button"
              onClick={closeForm}
            >
              ✕ إغلاق
            </button>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label>البرج *</label>

              <select
                className="form-input"
                value={towerId}
                disabled={
                  Boolean(editingId && hasPartnerRelations(editingId))
                }
                onChange={(event) => {
                  setTowerId(event.target.value);
                  setMessage("");
                }}
              >
                <option value="">اختر البرج</option>

                {towers.map((tower) => (
                  <option key={tower.id} value={tower.id}>
                    {tower.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>اسم الشريك *</label>

              <input
                className="form-input"
                value={partnerName}
                onChange={(event) => {
                  setPartnerName(event.target.value);
                  setMessage("");
                }}
                placeholder="الاسم الكامل للشريك"
              />
            </div>

            <div className="form-field">
              <label>رقم الهاتف</label>

              <input
                className="form-input"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label>البريد الإلكتروني</label>

              <input
                className="form-input"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className="form-field form-full">
              <label>العنوان</label>

              <input
                className="form-input"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
              />
            </div>

            <div className="form-field form-full">
              <label>طريقة تسجيل حصة الشريك</label>

              <div className="share-options">
                <label
                  className={`share-option ${
                    shareMode === "percentage" ? "active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    checked={shareMode === "percentage"}
                    onChange={() => setShareMode("percentage")}
                  />

                  نسبة مئوية %
                </label>

                <label
                  className={`share-option ${
                    shareMode === "fraction" ? "active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    checked={shareMode === "fraction"}
                    onChange={() => setShareMode("fraction")}
                  />

                  حصة كسرية مثل 1/3
                </label>
              </div>
            </div>

            {shareMode === "percentage" ? (
              <div className="form-field form-full">
                <label>نسبة ملكية الشريك % *</label>

                <input
                  className="form-input"
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={ownershipPercentage}
                  onChange={(event) => {
                    setOwnershipPercentage(event.target.value);
                    setMessage("");
                  }}
                  placeholder="مثال: 33.3333"
                />
              </div>
            ) : (
              <div className="form-field form-full">
                <div className="fraction-grid">
                  <div className="form-field">
                    <label>البسط *</label>

                    <input
                      className="form-input"
                      type="number"
                      min="1"
                      value={shareNumerator}
                      onChange={(event) =>
                        setShareNumerator(event.target.value)
                      }
                    />
                  </div>

                  <div className="fraction-divider">/</div>

                  <div className="form-field">
                    <label>المقام *</label>

                    <input
                      className="form-input"
                      type="number"
                      min="1"
                      value={shareDenominator}
                      onChange={(event) =>
                        setShareDenominator(event.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="form-field form-full">
              <div className="ownership-preview">
                نسبة هذا الشريك:{" "}
                <strong>
                  {formatNumber(calculatedPercentage, 4)}%
                </strong>
                <br />

                ملكية الشركاء المسجلين حاليًا:{" "}
                <strong>
                  {formatNumber(existingTowerOwnership, 4)}%
                </strong>
                <br />

                المجموع بعد الحفظ:{" "}
                <strong>
                  {formatNumber(ownershipAfterSaving, 4)}%
                </strong>
                <br />

                المتبقي من البرج:{" "}
                <strong>
                  {formatNumber(
                    Math.max(0, 100 - ownershipAfterSaving),
                    4
                  )}
                  %
                </strong>
              </div>
            </div>

            <div className="form-field form-full">
              <label>ملاحظات</label>

              <textarea
                className="form-input"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="اتفاقات الشراكة أو أي معلومات إضافية"
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="primary-button"
              onClick={savePartner}
            >
              💾 {editingId ? "حفظ التعديلات" : "تسجيل الشريك"}
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={closeForm}
            >
              إلغاء
            </button>
          </div>
        </section>
      )}

      <section className="partners-section">
        <div className="section-header">
          <h2>📊 توزيع ملكية الأبراج</h2>
        </div>

        {towerOwnershipSummaries.length === 0 ? (
          <div className="partners-empty">
            لا توجد ملكيات مسجلة حتى الآن.
          </div>
        ) : (
          <div className="ownership-grid">
            {towerOwnershipSummaries.map((tower) => (
              <article className="ownership-card" key={tower.id}>
                <h3>🗼 {tower.name}</h3>

                <div className="ownership-progress">
                  <div
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, tower.totalOwnership)
                      )}%`,
                    }}
                  />
                </div>

                <div className="ownership-numbers">
                  <span>{tower.partnersCount} شريك</span>

                  <span>
                    المسجل: {formatNumber(tower.totalOwnership, 4)}%
                  </span>

                  <span>
                    المتبقي:{" "}
                    {formatNumber(
                      Math.max(0, tower.remainingOwnership),
                      4
                    )}
                    %
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="partners-section">
        <div className="section-header">
          <h2>📋 سجل الشركاء</h2>

          <div className="partners-filters">
            <input
              className="filter-input"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="🔍 بحث بالاسم أو الهاتف..."
            />

            <select
              className="filter-input"
              value={towerFilter}
              onChange={(event) => setTowerFilter(event.target.value)}
            >
              <option value="all">جميع الأبراج</option>

              {towers.map((tower) => (
                <option key={tower.id} value={tower.id}>
                  {tower.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredPartners.length === 0 ? (
          <div className="partners-empty">
            لا يوجد شركاء مطابقون.
          </div>
        ) : (
          <div className="partners-grid">
            {filteredPartners.map((partner) => {
              const usdAccount = getPartnerAccount(partner, "USD");
              const sypAccount = getPartnerAccount(partner, "SYP");

              return (
                <article className="partner-card" key={partner.id}>
                  <div className="partner-header">
                    <div>
                      <h3>👤 {partner.name}</h3>

                      <p>
                        🗼{" "}
                        {partner.towerName ||
                          getTowerName(partner.towerId)}
                      </p>
                    </div>

                    <span className="partner-share">
                      {formatNumber(
                        getOwnershipPercentage(partner),
                        4
                      )}
                      %
                    </span>
                  </div>

                  <div className="partner-info-grid">
                    <div className="partner-info">
                      <span>رقم الهاتف</span>
                      <strong>{partner.phone || "غير محدد"}</strong>
                    </div>

                    <div className="partner-info">
                      <span>البريد الإلكتروني</span>
                      <strong>{partner.email || "غير محدد"}</strong>
                    </div>
                  </div>

                  <div className="partner-account-grid">
                    <div className="partner-account">
                      <span>مستحق له</span>

                      <strong>
                        {formatNumber(usdAccount.due)} USD
                        <br />
                        {formatNumber(sypAccount.due)} SYP
                      </strong>
                    </div>

                    <div className="partner-account">
                      <span>إيرادات بحوزته</span>

                      <strong>
                        {formatNumber(usdAccount.heldIncome)} USD
                        <br />
                        {formatNumber(sypAccount.heldIncome)} SYP
                      </strong>
                    </div>

                    <div className="partner-account">
                      <span>سلفة بذمته</span>

                      <strong>
                        {formatNumber(usdAccount.advance)} USD
                        <br />
                        {formatNumber(sypAccount.advance)} SYP
                      </strong>
                    </div>

                    <div className="partner-account">
                      <span>أرباح مقدمًا</span>

                      <strong>
                        {formatNumber(usdAccount.profitAdvance)} USD
                        <br />
                        {formatNumber(sypAccount.profitAdvance)} SYP
                      </strong>
                    </div>
                  </div>

                  <div className="card-actions">
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => editPartner(partner)}
                    >
                      ✏️ تعديل
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => deletePartner(partner)}
                    >
                      🗑️ حذف
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Partners;