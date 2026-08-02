import { useState } from "react";

const PIN_STORAGE_KEY = "towerManagerPinHash";
const PIN_ENABLED_KEY = "towerManagerPinEnabled";
const SESSION_KEY = "towerManagerUnlocked";

function AppLock({ children }) {
  const [pinEnabled, setPinEnabled] = useState(() => {
    return (
      localStorage.getItem(PIN_ENABLED_KEY) !== "false"
    );
  });

  const [hasPin, setHasPin] = useState(() => {
    return Boolean(
      localStorage.getItem(PIN_STORAGE_KEY)
    );
  });

  const [isUnlocked, setIsUnlocked] = useState(() => {
    return (
      sessionStorage.getItem(SESSION_KEY) === "true"
    );
  });

  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const hashPin = async (value) => {
    const encodedValue = new TextEncoder().encode(
      value
    );

    const hashBuffer =
      await window.crypto.subtle.digest(
        "SHA-256",
        encodedValue
      );

    return Array.from(
      new Uint8Array(hashBuffer)
    )
      .map((byte) =>
        byte.toString(16).padStart(2, "0")
      )
      .join("");
  };

  const validatePin = (value) => {
    return /^\d{4,8}$/.test(value);
  };

  const createPin = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!validatePin(pin)) {
      setMessage(
        "⚠️ الرمز يجب أن يكون من 4 إلى 8 أرقام"
      );
      return;
    }

    if (pin !== confirmPin) {
      setMessage(
        "⚠️ رمز التأكيد غير مطابق"
      );
      return;
    }

    try {
      setLoading(true);

      const pinHash = await hashPin(pin);

      localStorage.setItem(
        PIN_STORAGE_KEY,
        pinHash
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
      setHasPin(true);
      setIsUnlocked(true);

      setPin("");
      setConfirmPin("");
    } catch (error) {
      console.error(error);

      setMessage(
        "⚠️ تعذر إنشاء رمز الحماية"
      );
    } finally {
      setLoading(false);
    }
  };

  const unlockApp = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!validatePin(pin)) {
      setMessage(
        "⚠️ اكتب رمز الدخول بشكل صحيح"
      );
      return;
    }

    try {
      setLoading(true);

      const enteredPinHash =
        await hashPin(pin);

      const savedPinHash =
        localStorage.getItem(
          PIN_STORAGE_KEY
        );

      if (enteredPinHash !== savedPinHash) {
        setMessage(
          "⚠️ رمز الدخول غير صحيح"
        );

        setPin("");
        return;
      }

      sessionStorage.setItem(
        SESSION_KEY,
        "true"
      );

      setIsUnlocked(true);
      setPin("");
    } catch (error) {
      console.error(error);

      setMessage(
        "⚠️ حدث خطأ أثناء فتح البرنامج"
      );
    } finally {
      setLoading(false);
    }
  };

  const lockApp = () => {
    sessionStorage.removeItem(SESSION_KEY);

    setIsUnlocked(false);
    setPin("");
    setMessage("");
  };

  const inputStyle = {
    width: "100%",
    padding: 13,
    marginTop: 7,
    marginBottom: 16,
    boxSizing: "border-box",
    borderRadius: 7,
    border: "1px solid #64748b",
    fontSize: 18,
    textAlign: "center",
    letterSpacing: 5,
  };

  // الحماية ملغاة: افتح البرنامج مباشرة
  if (!pinEnabled) {
    return children;
  }

  // الحماية مفعلة والبرنامج مفتوح
  if (hasPin && isUnlocked) {
    return (
      <>
        {children}

        <button
          onClick={lockApp}
          style={{
            position: "fixed",
            left: 20,
            bottom: 20,
            zIndex: 1000,
            padding: "10px 16px",
            background: "#475569",
            color: "white",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            boxShadow:
              "0 4px 12px rgba(0, 0, 0, 0.3)",
          }}
        >
          🔒 قفل البرنامج
        </button>
      </>
    );
  }

  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        background: "#0f172a",
        color: "white",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        boxSizing: "border-box",
        fontFamily: "Arial",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 430,
          background: "#1e293b",
          padding: 30,
          borderRadius: 14,
          boxShadow:
            "0 15px 40px rgba(0, 0, 0, 0.35)",
        }}
      >
        <div
          style={{
            textAlign: "center",
            marginBottom: 25,
          }}
        >
          <div style={{ fontSize: 55 }}>
            🔐
          </div>

          <h1>🏢 TowerManager</h1>

          <p style={{ color: "#cbd5e1" }}>
            {hasPin
              ? "اكتب رمز الدخول لفتح البرنامج"
              : "أنشئ رمز حماية للبرنامج"}
          </p>
        </div>

        {!hasPin ? (
          <form onSubmit={createPin}>
            <label>رمز PIN جديد</label>

            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pin}
              onChange={(event) => {
                setPin(
                  event.target.value.replace(
                    /\D/g,
                    ""
                  )
                );

                setMessage("");
              }}
              placeholder="من 4 إلى 8 أرقام"
              autoFocus
              style={inputStyle}
            />

            <label>تأكيد رمز PIN</label>

            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={confirmPin}
              onChange={(event) => {
                setConfirmPin(
                  event.target.value.replace(
                    /\D/g,
                    ""
                  )
                );

                setMessage("");
              }}
              placeholder="أعد كتابة الرمز"
              style={inputStyle}
            />

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: 13,
                background: "#16a34a",
                color: "white",
                border: "none",
                borderRadius: 7,
                fontSize: 17,
                cursor: loading
                  ? "not-allowed"
                  : "pointer",
              }}
            >
              {loading
                ? "⏳ جاري الحفظ..."
                : "💾 إنشاء الرمز وفتح البرنامج"}
            </button>
          </form>
        ) : (
          <form onSubmit={unlockApp}>
            <label>رمز الدخول</label>

            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pin}
              onChange={(event) => {
                setPin(
                  event.target.value.replace(
                    /\D/g,
                    ""
                  )
                );

                setMessage("");
              }}
              placeholder="••••"
              autoFocus
              style={inputStyle}
            />

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: 13,
                background: "#2563eb",
                color: "white",
                border: "none",
                borderRadius: 7,
                fontSize: 17,
                cursor: loading
                  ? "not-allowed"
                  : "pointer",
              }}
            >
              {loading
                ? "⏳ جاري التحقق..."
                : "🔓 فتح البرنامج"}
            </button>
          </form>
        )}

        {message && (
          <p
            style={{
              marginTop: 18,
              padding: 12,
              borderRadius: 7,
              background: "#7f1d1d",
              color: "#fecaca",
              textAlign: "center",
            }}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export default AppLock;