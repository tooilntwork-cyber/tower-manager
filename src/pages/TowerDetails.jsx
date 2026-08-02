import { useState } from "react";
import { Link, useParams } from "react-router-dom";

function TowerDetails() {
  const { towerId } = useParams();

  const savedTowers = JSON.parse(
    localStorage.getItem("towers") || "[]"
  );

  const tower = savedTowers.find(
    (item) => String(item.id) === towerId
  );

  const [city, setCity] = useState(tower?.city || "");
  const [location, setLocation] = useState(tower?.location || "");
  const [status, setStatus] = useState(tower?.status || "يعمل");
  const [notes, setNotes] = useState(tower?.notes || "");
  const [message, setMessage] = useState("");

  if (!tower) {
    return (
      <div dir="rtl">
        <h1>البرج غير موجود</h1>

        <Link to="/towers" style={{ color: "#60a5fa" }}>
          الرجوع إلى الأبراج
        </Link>
      </div>
    );
  }

  const saveDetails = () => {
    const updatedTowers = savedTowers.map((item) =>
      String(item.id) === towerId
        ? {
            ...item,
            city: city.trim(),
            location: location.trim(),
            status,
            notes: notes.trim(),
          }
        : item
    );

    localStorage.setItem(
      "towers",
      JSON.stringify(updatedTowers)
    );

    setMessage("✅ تم حفظ بيانات البرج بنجاح");
  };

  const inputStyle = {
    width: "100%",
    padding: 10,
    marginTop: 6,
    marginBottom: 16,
    boxSizing: "border-box",
    fontSize: 16,
    borderRadius: 6,
    border: "1px solid #64748b",
  };

  return (
    <div dir="rtl">
      <Link
        to="/towers"
        style={{
          color: "#60a5fa",
          textDecoration: "none",
        }}
      >
        ← الرجوع إلى الأبراج
      </Link>

      <h1>🗼 {tower.name}</h1>

      <p>رقم البرج: {tower.id}</p>

      <hr />

      <div
        style={{
          background: "#1e293b",
          padding: 20,
          borderRadius: 10,
          marginTop: 20,
          maxWidth: 650,
        }}
      >
        <h2>بيانات البرج</h2>

        <label>المدينة</label>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="مثال: الحسكة"
          style={inputStyle}
        />

        <label>الموقع أو العنوان</label>
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="مثال: حي النشوة"
          style={inputStyle}
        />

        <label>حالة البرج</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={inputStyle}
        >
          <option value="يعمل">🟢 يعمل</option>
          <option value="متوقف">🔴 متوقف</option>
          <option value="صيانة">🟡 قيد الصيانة</option>
        </select>

        <label>ملاحظات</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="اكتب أي ملاحظات عن البرج"
          rows="5"
          style={inputStyle}
        />

        <button
          onClick={saveDetails}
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
          💾 حفظ البيانات
        </button>

        {message && (
          <p style={{ marginTop: 15, color: "#86efac" }}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export default TowerDetails;