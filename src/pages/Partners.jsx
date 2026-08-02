import { useEffect, useState } from "react";

function Partners() {
  const towers = JSON.parse(
    localStorage.getItem("towers") || "[]"
  );

  const [partners, setPartners] = useState(() => {
    const savedPartners = localStorage.getItem("partners");

    return savedPartners
      ? JSON.parse(savedPartners)
      : [];
  });

  const [towerId, setTowerId] = useState("");
  const [partnerName, setPartnerName] = useState("");

  // طريقة إدخال الحصة: نسبة أو كسر
  const [shareType, setShareType] = useState("percentage");

  const [percentage, setPercentage] = useState("");
  const [numerator, setNumerator] = useState("");
  const [denominator, setDenominator] = useState("");

  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(
      "partners",
      JSON.stringify(partners)
    );
  }, [partners]);

  // استخراج النسبة سواء كانت محفوظة كنسبة أو كسر
  const getPartnerPercentage = (partner) => {
    if (
      partner.shareType === "fraction" &&
      Number(partner.denominator) > 0
    ) {
      return (
        (Number(partner.numerator) /
          Number(partner.denominator)) *
        100
      );
    }

    return Number(partner.percentage) || 0;
  };

  // تنسيق النسبة بدون أصفار زائدة
  const formatPercentage = (value) => {
    return Number(value.toFixed(6)).toString();
  };

  const selectedTowerTotal = partners
    .filter(
      (partner) =>
        String(partner.towerId) === towerId
    )
    .reduce(
      (total, partner) =>
        total + getPartnerPercentage(partner),
      0
    );

  const remainingPercentage = Math.max(
    0,
    100 - selectedTowerTotal
  );

  const addPartner = () => {
    setMessage("");

    if (towerId === "") {
      setMessage("⚠️ اختر البرج أولًا");
      return;
    }

    if (partnerName.trim() === "") {
      setMessage("⚠️ اكتب اسم الشريك");
      return;
    }

    let ownershipPercentage = 0;
    let savedNumerator = null;
    let savedDenominator = null;

    if (shareType === "percentage") {
      ownershipPercentage = Number(percentage);

      if (
        percentage === "" ||
        ownershipPercentage <= 0 ||
        ownershipPercentage > 100
      ) {
        setMessage(
          "⚠️ اكتب نسبة مئوية صحيحة من 0 إلى 100"
        );
        return;
      }
    } else {
      savedNumerator = Number(numerator);
      savedDenominator = Number(denominator);

      if (
        numerator === "" ||
        denominator === "" ||
        savedNumerator <= 0 ||
        savedDenominator <= 0
      ) {
        setMessage(
          "⚠️ اكتب البسط والمقام بشكل صحيح"
        );
        return;
      }

      ownershipPercentage =
        (savedNumerator / savedDenominator) * 100;

      if (ownershipPercentage > 100) {
        setMessage(
          "⚠️ حصة الشريك لا يمكن أن تتجاوز كامل البرج"
        );
        return;
      }
    }

    // سماح بفارق صغير بسبب الأرقام العشرية المتكررة مثل الثلث
    if (
      selectedTowerTotal + ownershipPercentage >
      100.000001
    ) {
      setMessage(
        `⚠️ النسبة تتجاوز 100%. المتبقي فقط ${formatPercentage(
          remainingPercentage
        )}%`
      );
      return;
    }

    const selectedTower = towers.find(
      (tower) => String(tower.id) === towerId
    );

    const newPartner = {
      id: Date.now(),
      towerId,
      towerName:
        selectedTower?.name || "برج غير معروف",

      name: partnerName.trim(),

      shareType,

      percentage: ownershipPercentage,

      numerator:
        shareType === "fraction"
          ? savedNumerator
          : null,

      denominator:
        shareType === "fraction"
          ? savedDenominator
          : null,

      phone: phone.trim(),
      notes: notes.trim(),
    };

    setPartners([...partners, newPartner]);

    setPartnerName("");
    setPercentage("");
    setNumerator("");
    setDenominator("");
    setPhone("");
    setNotes("");

    setMessage("✅ تم حفظ الشريك بنجاح");
  };

  const deletePartner = (partnerId) => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذا الشريك؟"
    );

    if (!confirmed) return;

    setPartners(
      partners.filter(
        (partner) => partner.id !== partnerId
      )
    );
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

  return (
    <div dir="rtl">
      <h1>👥 الشركاء</h1>

      <div
        style={{
          background: "#1e293b",
          padding: 20,
          borderRadius: 10,
          maxWidth: 650,
          marginTop: 20,
        }}
      >
        <h2>➕ إضافة شريك</h2>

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
                setMessage("");
              }}
              style={inputStyle}
            >
              <option value="">اختر البرج</option>

              {towers.map((tower) => (
                <option
                  key={tower.id}
                  value={tower.id}
                >
                  {tower.name}
                </option>
              ))}
            </select>

            {towerId && (
              <div
                style={{
                  background: "#334155",
                  padding: 12,
                  borderRadius: 7,
                  marginBottom: 18,
                }}
              >
                <p>
                  مجموع الحصص:{" "}
                  <strong>
                    {formatPercentage(
                      selectedTowerTotal
                    )}
                    %
                  </strong>
                </p>

                <p>
                  الحصة المتبقية:{" "}
                  <strong>
                    {formatPercentage(
                      remainingPercentage
                    )}
                    %
                  </strong>
                </p>
              </div>
            )}

            <label>اسم الشريك</label>

            <input
              value={partnerName}
              onChange={(e) =>
                setPartnerName(e.target.value)
              }
              placeholder="اسم الشريك الكامل"
              style={inputStyle}
            />

            <label>طريقة تحديد الحصة</label>

            <select
              value={shareType}
              onChange={(e) => {
                setShareType(e.target.value);
                setMessage("");
              }}
              style={inputStyle}
            >
              <option value="percentage">
                نسبة مئوية %
              </option>

              <option value="fraction">
                كسر دقيق مثل 1/3 أو 1/4
              </option>
            </select>

            {shareType === "percentage" ? (
              <>
                <label>نسبة الملكية %</label>

                <input
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={percentage}
                  onChange={(e) =>
                    setPercentage(e.target.value)
                  }
                  placeholder="مثال: 25"
                  style={inputStyle}
                />
              </>
            ) : (
              <>
                <label>حصة الشريك ككسر</label>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    direction: "ltr",
                  }}
                >
                  <input
                    type="number"
                    min="1"
                    value={numerator}
                    onChange={(e) =>
                      setNumerator(e.target.value)
                    }
                    placeholder="1"
                    style={inputStyle}
                  />

                  <strong
                    style={{
                      fontSize: 24,
                      marginBottom: 10,
                    }}
                  >
                    /
                  </strong>

                  <input
                    type="number"
                    min="1"
                    value={denominator}
                    onChange={(e) =>
                      setDenominator(e.target.value)
                    }
                    placeholder="3"
                    style={inputStyle}
                  />
                </div>

                {Number(numerator) > 0 &&
                  Number(denominator) > 0 && (
                    <p
                      style={{
                        color: "#93c5fd",
                        marginTop: -5,
                        marginBottom: 15,
                      }}
                    >
                      النسبة المكافئة:{" "}
                      {formatPercentage(
                        (Number(numerator) /
                          Number(denominator)) *
                          100
                      )}
                      %
                    </p>
                  )}
              </>
            )}

            <label>رقم التواصل</label>

            <input
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value)
              }
              placeholder="مثال: 09xxxxxxxx"
              style={inputStyle}
            />

            <label>ملاحظات</label>

            <textarea
              value={notes}
              onChange={(e) =>
                setNotes(e.target.value)
              }
              placeholder="أي ملاحظات عن الشريك"
              rows="3"
              style={inputStyle}
            />

            <button
              onClick={addPartner}
              style={{
                padding: "12px 25px",
                cursor: "pointer",
                background: "#2563eb",
                color: "white",
                border: "none",
                borderRadius: 7,
                fontSize: 16,
              }}
            >
              💾 حفظ الشريك
            </button>

            {message && (
              <p
                style={{
                  marginTop: 15,
                  color: message.includes("✅")
                    ? "#86efac"
                    : "#fca5a5",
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
          background: "#1e293b",
          padding: 20,
          borderRadius: 10,
          marginTop: 25,
        }}
      >
        <h2>
          قائمة الشركاء ({partners.length})
        </h2>

        {partners.length === 0 ? (
          <p>لا يوجد شركاء حتى الآن.</p>
        ) : (
          partners.map((partner) => {
            const partnerPercentage =
              getPartnerPercentage(partner);

            return (
              <div
                key={partner.id}
                style={{
                  background: "#334155",
                  padding: 15,
                  borderRadius: 8,
                  marginBottom: 10,
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 15,
                }}
              >
                <div>
                  <h3>{partner.name}</h3>

                  <p>
                    🗼 البرج: {partner.towerName}
                  </p>

                  <p>
                    📊 حصة الملكية:{" "}
                    {partner.shareType ===
                      "fraction" &&
                    partner.numerator &&
                    partner.denominator ? (
                      <>
                        {partner.numerator}/
                        {partner.denominator}
                        {" = "}
                        {formatPercentage(
                          partnerPercentage
                        )}
                        %
                      </>
                    ) : (
                      <>
                        {formatPercentage(
                          partnerPercentage
                        )}
                        %
                      </>
                    )}
                  </p>

                  {partner.phone && (
                    <p>
                      📞 التواصل: {partner.phone}
                    </p>
                  )}

                  {partner.notes && (
                    <p>
                      📝 الملاحظات: {partner.notes}
                    </p>
                  )}
                </div>

                <button
                  onClick={() =>
                    deletePartner(partner.id)
                  }
                  style={{
                    height: 36,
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
            );
          })
        )}
      </div>
    </div>
  );
}

export default Partners;