import { useState } from "react";

const PIN_STORAGE_KEY = "towerManagerPinHash";
const PIN_ENABLED_KEY = "towerManagerPinEnabled";
const SESSION_KEY = "towerManagerUnlocked";

function PinSettings() {
  const [pinEnabled, setPinEnabled] = useState(() => {
    return (
      localStorage.getItem(PIN_ENABLED_KEY) !== "false"
    );
  });

  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const hashPin = async (value) => {
    const encodedValue = new TextEncoder().encode(value);

    const hashBuffer = await window.crypto.subtle.digest(
      "SHA-256",
      encodedValue
    );

    return Array.from(new Uint8Array(hashBuffer))
      .map((byte) =>
        byte.toString(16).padStart(2, "0")
      )
      .join("");
  };

  const validatePin = (value) => {
    return /^\d{4,8}$/.test(value);
  };

  const clearFields = () => {
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
  };

  const verifyCurrentPin = async () => {
    const savedPinHash = localStorage.getItem(
      PIN_STORAGE_KEY
    );

    if (!savedPinHash) {
      throw new Error(
        "لا يوجد رمز حماية محفوظ"
      );
    }

    const enteredPinHash = await hashPin(currentPin);

    if (enteredPinHash !== savedPinHash) {
      throw new Error(
        "رمز PIN الحالي غير صحيح"
      );
    }
  };

  const changePin = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!validatePin(currentPin)) {
      setMessage(
        "⚠️ اكتب رمز PIN الحالي بشكل صحيح"
      );
      return;
    }

    if (!validatePin(newPin)) {
      setMessage(
        "⚠️ الرمز الجديد يجب أن يكون من 4 إلى 8 أرقام"
      );
      return;
    }

    if (newPin !== confirmPin) {
      setMessage(
        "⚠️ تأكيد الرمز الجديد غير مطابق"
      );
      return;
    }

    if (newPin === currentPin) {
      setMessage(
        "⚠️ الرمز الجديد يجب أن يختلف عن الرمز الحالي"
      );
      return;
    }

    try {
      setLoading(true);

      await verifyCurrentPin();

      const newPinHash = await hashPin(newPin);

      localStorage.setItem(
        PIN_STORAGE_KEY,
        newPinHash
      );

      localStorage.setItem(
        PIN_ENABLED_KEY,
        "true"
      );

      clearFields();

      setMessage(
        "✅ تم تغيير رمز PIN بنجاح"
      );
    } catch (error) {
      setMessage(`⚠️ ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const disableProtection = async () => {
    setMessage("");

    if (!validatePin(currentPin)) {
      setMessage(
        "⚠️ اكتب رمز PIN الحالي قبل إلغاء الحماية"
      );
      return;
    }

    const confirmed = window.confirm(
      "هل أنت متأكد من إلغاء حماية البرنامج؟ سيفتح البرنامج بعد ذلك دون رمز PIN."
    );

    if (!confirmed) return;

    try {
      setLoading(true);

      await verifyCurrentPin();

      localStorage.setItem(
        PIN_ENABLED_KEY,
        "false"
      );

      localStorage.removeItem(
        PIN_STORAGE_KEY
      );

      sessionStorage.removeItem(
        SESSION_KEY
      );

      setPinEnabled(false);
      clearFields();

      window.alert(
        "تم إلغاء حماية البرنامج بنجاح."
      );

      window.location.reload();
    } catch (error) {
      setMessage(`⚠️ ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const enableProtection = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!validatePin(newPin)) {
      setMessage(
        "⚠️ رمز PIN يجب أن يكون من 4 إلى 8 أرقام"
      );
      return;
    }

    if (newPin !== confirmPin) {
      setMessage(
        "⚠️ تأكيد رمز PIN غير مطابق"
      );
      return;
    }

    try {
      setLoading(true);

      const newPinHash = await hashPin(newPin);

      localStorage.setItem(
        PIN_STORAGE_KEY,
        newPinHash
      );

      localStorage.setItem(
        PIN_ENABLED_KEY,
        "true"
      );

      sessionStorage.setItem(
        SESSION_KEY,
        "true"
      );

      setPinEnabled(true);
      clearFields();

      window.alert(
        "تم تفعيل حماية البرنامج بنجاح."
      );

      window.location.reload();
    } catch (error) {
      console.error(error);

      setMessage(
        "⚠️ تعذر تفعيل حماية البرنامج"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNumericInput = (setter, value) => {
    setter(value.replace(/\D/g, ""));
    setMessage("");
  };

  const inputStyle = {
    width: "100%",
    padding: 11,
    marginTop: 6,
    marginBottom: 15,
    boxSizing: "border-box",
    fontSize: 17,
    borderRadius: 7,
    border: "1px solid #64748b",
    textAlign: "center",
    letterSpacing: 4,
  };

  return (
    <div
      dir="rtl"
      style={{
        background: "#1e293b",
        padding: 20,
        borderRadius: 10,
        maxWidth: 700,
        marginTop: 25,
      }}
    >
      <h2>🔐 حماية البرنامج</h2>

      <p
        style={{
          background: pinEnabled
            ? "#14532d"
            : "#78350f",
          padding: 12,
          borderRadius: 7,
        }}
      >
        حالة الحماية:{" "}
        <strong>
          {pinEnabled
            ? "✅ مفعّلة"
            : "⚠️ غير مفعّلة"}
        </strong>
      </p>

      {pinEnabled ? (
        <form onSubmit={changePin}>
          <h3>🔑 تغيير رمز PIN</h3>

          <label>رمز PIN الحالي</label>

          <input
            type="password"
            inputMode="numeric"
            maxLength={8}
            value={currentPin}
            onChange={(event) =>
              handleNumericInput(
                setCurrentPin,
                event.target.value
              )
            }
            placeholder="••••"
            style={inputStyle}
          />

          <label>رمز PIN الجديد</label>

          <input
            type="password"
            inputMode="numeric"
            maxLength={8}
            value={newPin}
            onChange={(event) =>
              handleNumericInput(
                setNewPin,
                event.target.value
              )
            }
            placeholder="من 4 إلى 8 أرقام"
            style={inputStyle}
          />

          <label>تأكيد رمز PIN الجديد</label>

          <input
            type="password"
            inputMode="numeric"
            maxLength={8}
            value={confirmPin}
            onChange={(event) =>
              handleNumericInput(
                setConfirmPin,
                event.target.value
              )
            }
            placeholder="أعد كتابة الرمز الجديد"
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
              type="submit"
              disabled={loading}
              style={{
                padding: "12px 22px",
                background: "#2563eb",
                color: "white",
                border: "none",
                borderRadius: 7,
                cursor: loading
                  ? "not-allowed"
                  : "pointer",
                fontSize: 16,
              }}
            >
              {loading
                ? "⏳ جاري الحفظ..."
                : "🔑 تغيير رمز PIN"}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={disableProtection}
              style={{
                padding: "12px 22px",
                background: "#dc2626",
                color: "white",
                border: "none",
                borderRadius: 7,
                cursor: loading
                  ? "not-allowed"
                  : "pointer",
                fontSize: 16,
              }}
            >
              🔓 إلغاء حماية البرنامج
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={enableProtection}>
          <h3>🔒 إعادة تفعيل الحماية</h3>

          <p style={{ color: "#cbd5e1" }}>
            أنشئ رمز PIN جديدًا لحماية البرنامج.
          </p>

          <label>رمز PIN الجديد</label>

          <input
            type="password"
            inputMode="numeric"
            maxLength={8}
            value={newPin}
            onChange={(event) =>
              handleNumericInput(
                setNewPin,
                event.target.value
              )
            }
            placeholder="من 4 إلى 8 أرقام"
            style={inputStyle}
          />

          <label>تأكيد رمز PIN</label>

          <input
            type="password"
            inputMode="numeric"
            maxLength={8}
            value={confirmPin}
            onChange={(event) =>
              handleNumericInput(
                setConfirmPin,
                event.target.value
              )
            }
            placeholder="أعد كتابة الرمز"
            style={inputStyle}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "12px 22px",
              background: "#16a34a",
              color: "white",
              border: "none",
              borderRadius: 7,
              cursor: loading
                ? "not-allowed"
                : "pointer",
              fontSize: 16,
            }}
          >
            {loading
              ? "⏳ جاري التفعيل..."
              : "🔒 تفعيل حماية البرنامج"}
          </button>
        </form>
      )}

      {message && (
        <p
          style={{
            marginTop: 15,
            padding: 12,
            borderRadius: 7,
            background: message.includes("✅")
              ? "#14532d"
              : "#7f1d1d",
            color: message.includes("✅")
              ? "#bbf7d0"
              : "#fecaca",
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default PinSettings;