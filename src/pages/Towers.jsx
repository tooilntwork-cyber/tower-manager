import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Towers() {
  const [towers, setTowers] = useState(() => {
    const savedTowers = localStorage.getItem("towers");
    return savedTowers ? JSON.parse(savedTowers) : [];
  });

  const [towerName, setTowerName] = useState("");

  useEffect(() => {
    localStorage.setItem("towers", JSON.stringify(towers));
  }, [towers]);

  const addTower = () => {
    if (towerName.trim() === "") return;

    const newTower = {
      id: Date.now(),
      name: towerName.trim(),
    };

    setTowers([...towers, newTower]);
    setTowerName("");
  };

  const editTower = (towerId, oldName) => {
    const newName = window.prompt(
      "اكتب الاسم الجديد للبرج:",
      oldName
    );

    if (newName === null || newName.trim() === "") return;

    const updatedTowers = towers.map((tower) =>
      tower.id === towerId
        ? { ...tower, name: newName.trim() }
        : tower
    );

    setTowers(updatedTowers);
  };

  const deleteTower = (towerId) => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذا البرج؟"
    );

    if (!confirmed) return;

    const updatedTowers = towers.filter(
      (tower) => tower.id !== towerId
    );

    setTowers(updatedTowers);
  };

  return (
    <div dir="rtl">
      <h1>🗼 إدارة الأبراج</h1>

      <hr />

      <h3>➕ إضافة برج</h3>

      <input
        value={towerName}
        onChange={(e) => setTowerName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") addTower();
        }}
        placeholder="اسم البرج"
        style={{
          padding: 10,
          width: 300,
          maxWidth: "70%",
          fontSize: 16,
        }}
      />

      <button
        onClick={addTower}
        style={{
          marginRight: 10,
          padding: "10px 20px",
          cursor: "pointer",
        }}
      >
        إضافة
      </button>

      <hr />

      <h3>🗼 قائمة الأبراج ({towers.length})</h3>

      {towers.length === 0 ? (
        <p>لا يوجد أبراج حتى الآن.</p>
      ) : (
        <div>
          {towers.map((tower) => (
            <div
              key={tower.id}
              style={{
                background: "#1e293b",
                padding: 15,
                marginBottom: 10,
                borderRadius: 8,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <strong>{tower.name}</strong>

              <div>
                <Link
                  to={`/towers/${tower.id}`}
                  style={{
                    display: "inline-block",
                    padding: "7px 14px",
                    marginLeft: 8,
                    background: "#16a34a",
                    color: "white",
                    textDecoration: "none",
                    borderRadius: 6,
                  }}
                >
                  📋 التفاصيل
                </Link>

                <button
                  onClick={() =>
                    editTower(tower.id, tower.name)
                  }
                  style={{
                    padding: "7px 14px",
                    marginLeft: 8,
                    cursor: "pointer",
                    background: "#2563eb",
                    color: "white",
                    border: "none",
                    borderRadius: 6,
                  }}
                >
                  ✏️ تعديل
                </button>

                <button
                  onClick={() => deleteTower(tower.id)}
                  style={{
                    padding: "7px 14px",
                    cursor: "pointer",
                    background: "#dc2626",
                    color: "white",
                    border: "none",
                    borderRadius: 6,
                  }}
                >
                  🗑️ حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Towers;