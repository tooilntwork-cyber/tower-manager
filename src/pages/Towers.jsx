import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

function Towers() {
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

  const towersData =
    readArray("towers");

  const incomes =
    readArray("incomes");

  const expenses =
    readArray("expenses");

  const partners =
    readArray("partners");

  const fundTransactions =
    readArray("fundTransactions");

  const [towers, setTowers] =
    useState(towersData);

  const [name, setName] =
    useState("");

  const [code, setCode] =
    useState("");

  const [location, setLocation] =
    useState("");

  const [
    managerName,
    setManagerName,
  ] = useState("");

  const [phone, setPhone] =
    useState("");

  const [status, setStatus] =
    useState("working");

  const [notes, setNotes] =
    useState("");

  const [
    editingId,
    setEditingId,
  ] = useState(null);

  const [
    formOpen,
    setFormOpen,
  ] = useState(false);

  const [
    searchTerm,
    setSearchTerm,
  ] = useState("");

  const [
    statusFilter,
    setStatusFilter,
  ] = useState("all");

  const [message, setMessage] =
    useState("");

  useEffect(() => {
    localStorage.setItem(
      "towers",
      JSON.stringify(towers)
    );
  }, [towers]);

  const normalizeStatus = (
    statusValue
  ) => {
    const value = String(
      statusValue || ""
    )
      .trim()
      .toLowerCase();

    if (
      [
        "working",
        "يعمل",
        "شغال",
        "عامل",
      ].includes(value)
    ) {
      return "working";
    }

    if (
      [
        "maintenance",
        "صيانة",
        "قيد الصيانة",
      ].includes(value)
    ) {
      return "maintenance";
    }

    if (
      [
        "stopped",
        "متوقف",
        "لا يعمل",
      ].includes(value)
    ) {
      return "stopped";
    }

    return "unknown";
  };

  const statusInformation = {
    working: {
      label: "يعمل",
      icon: "✓",
      className: "tower-status-working",
    },

    maintenance: {
      label: "قيد الصيانة",
      icon: "🔧",
      className:
        "tower-status-maintenance",
    },

    stopped: {
      label: "متوقف",
      icon: "!",
      className: "tower-status-stopped",
    },

    unknown: {
      label: "غير محدد",
      icon: "?",
      className: "tower-status-unknown",
    },
  };

  const formatDate = (
    dateValue
  ) => {
    if (!dateValue) {
      return "غير محدد";
    }

    try {
      return new Date(
        dateValue
      ).toLocaleDateString(
        "ar-SY"
      );
    } catch {
      return dateValue;
    }
  };

  const getTowerRelations = (
    towerId
  ) => {
    const matchesTower = (
      item
    ) => {
      return (
        String(item.towerId) ===
        String(towerId)
      );
    };

    return {
      incomes:
        incomes.filter(
          matchesTower
        ).length,

      expenses:
        expenses.filter(
          matchesTower
        ).length,

      partners:
        partners.filter(
          matchesTower
        ).length,

      fundTransactions:
        fundTransactions.filter(
          matchesTower
        ).length,
    };
  };

  const getTowerOperationCount = (
    towerId
  ) => {
    const relations =
      getTowerRelations(towerId);

    return (
      relations.incomes +
      relations.expenses +
      relations.fundTransactions
    );
  };

  const workingCount =
    towers.filter(
      (tower) =>
        normalizeStatus(
          tower.status
        ) === "working"
    ).length;

  const maintenanceCount =
    towers.filter(
      (tower) =>
        normalizeStatus(
          tower.status
        ) === "maintenance"
    ).length;

  const stoppedCount =
    towers.filter(
      (tower) =>
        normalizeStatus(
          tower.status
        ) === "stopped"
    ).length;

  const unknownCount =
    towers.filter(
      (tower) =>
        normalizeStatus(
          tower.status
        ) === "unknown"
    ).length;

  const filteredTowers =
    useMemo(() => {
      const normalizedSearch =
        searchTerm
          .trim()
          .toLowerCase();

      return towers
        .filter((tower) => {
          const towerStatus =
            normalizeStatus(
              tower.status
            );

          const matchesStatus =
            statusFilter === "all" ||
            towerStatus ===
              statusFilter;

          const searchableText = [
            tower.name,
            tower.code,
            tower.location,
            tower.address,
            tower.managerName,
            tower.phone,
            tower.notes,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          const matchesSearch =
            !normalizedSearch ||
            searchableText.includes(
              normalizedSearch
            );

          return (
            matchesStatus &&
            matchesSearch
          );
        })
        .sort((a, b) =>
          String(
            a.name || ""
          ).localeCompare(
            String(
              b.name || ""
          ),
          "ar"
        ));
    }, [
      towers,
      searchTerm,
      statusFilter,
    ]);

  const resetForm = () => {
    setName("");
    setCode("");
    setLocation("");
    setManagerName("");
    setPhone("");
    setStatus("working");
    setNotes("");
    setEditingId(null);
    setMessage("");
  };

  const closeForm = () => {
    resetForm();
    setFormOpen(false);
  };

  const openNewTowerForm = () => {
    resetForm();
    setFormOpen(true);

    setTimeout(() => {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }, 50);
  };

  const saveTower = () => {
    setMessage("");

    if (!name.trim()) {
      setMessage(
        "⚠️ اكتب اسم البرج"
      );

      return;
    }

    const duplicateTower =
      towers.find(
        (tower) =>
          String(
            tower.name || ""
          )
            .trim()
            .toLowerCase() ===
            name
              .trim()
              .toLowerCase() &&
          tower.id !== editingId
      );

    if (duplicateTower) {
      setMessage(
        "⚠️ يوجد برج مسجل بنفس الاسم"
      );

      return;
    }

    const editingTower =
      towers.find(
        (tower) =>
          tower.id === editingId
      );

    const savedTower = {
      ...(editingTower || {}),

      id:
        editingId ||
        Date.now(),

      name: name.trim(),

      code: code.trim(),

      location:
        location.trim(),

      managerName:
        managerName.trim(),

      phone: phone.trim(),

      status,

      notes: notes.trim(),

      createdAt:
        editingTower?.createdAt ||
        new Date().toISOString(),

      updatedAt:
        new Date().toISOString(),
    };

    if (editingId) {
      setTowers(
        towers.map((tower) =>
          tower.id === editingId
            ? savedTower
            : tower
        )
      );

      setMessage(
        "✅ تم تعديل بيانات البرج"
      );
    } else {
      setTowers([
        ...towers,
        savedTower,
      ]);

      setMessage(
        "✅ تم إضافة البرج بنجاح"
      );
    }

    resetForm();
    setFormOpen(false);
  };

  const editTower = (tower) => {
    setName(
      tower.name || ""
    );

    setCode(
      tower.code || ""
    );

    setLocation(
      tower.location ||
        tower.address ||
        ""
    );

    setManagerName(
      tower.managerName ||
        tower.manager ||
        ""
    );

    setPhone(
      tower.phone || ""
    );

    setStatus(
      normalizeStatus(
        tower.status
      )
    );

    setNotes(
      tower.notes || ""
    );

    setEditingId(tower.id);
    setFormOpen(true);

    setMessage(
      "✏️ أنت الآن تعدّل بيانات البرج"
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteTower = (tower) => {
    const relations =
      getTowerRelations(
        tower.id
      );

    const linkedItemsCount =
      relations.incomes +
      relations.expenses +
      relations.partners +
      relations.fundTransactions;

    if (linkedItemsCount > 0) {
      window.alert(
        `لا يمكن حذف البرج لأنه مرتبط ببيانات مالية.\n\n` +
          `الإيرادات: ${relations.incomes}\n` +
          `المصروفات: ${relations.expenses}\n` +
          `الشركاء: ${relations.partners}\n` +
          `حركات الصندوق: ${relations.fundTransactions}\n\n` +
          `احذف أو انقل هذه البيانات أولًا.`
      );

      return;
    }

    const confirmed =
      window.confirm(
        `هل أنت متأكد من حذف برج "${tower.name}"؟`
      );

    if (!confirmed) return;

    setTowers(
      towers.filter(
        (savedTower) =>
          savedTower.id !==
          tower.id
      )
    );

    if (
      editingId === tower.id
    ) {
      closeForm();
    }

    setMessage(
      "✅ تم حذف البرج"
    );
  };

  return (
    <div
      dir="rtl"
      className="towers-page"
    >
      <style>
        {`
          .towers-page {
            width: 100%;
            max-width: 1500px;
            margin: 0 auto;
          }

          .towers-header {
            position: relative;
            overflow: hidden;

            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 18px;
            flex-wrap: wrap;

            padding: 24px;

            border:
              1px solid
              rgba(59, 130, 246, 0.18);

            border-radius:
              var(--radius-large);

            background:
              linear-gradient(
                135deg,
                rgba(22, 45, 76, 0.96),
                rgba(10, 28, 50, 0.96)
              );

            box-shadow:
              var(--shadow-card);
          }

          .towers-header::after {
            content: "";
            position: absolute;

            width: 220px;
            height: 220px;

            left: -85px;
            top: -120px;

            border-radius: 50%;

            background:
              rgba(59, 130, 246, 0.13);
          }

          .towers-header-content {
            position: relative;
            z-index: 1;
          }

          .towers-header h1 {
            margin: 0;
            font-size: 29px;
          }

          .towers-header p {
            margin: 8px 0 0;

            color:
              var(--text-secondary);
          }

          .add-tower-button {
            position: relative;
            z-index: 1;

            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 9px;

            min-height: 45px;
            padding: 11px 18px;

            border:
              1px solid
              rgba(96, 165, 250, 0.45);

            border-radius: 11px;

            background:
              linear-gradient(
                135deg,
                #2563eb,
                #3b82f6
              );

            color: white;
            font-size: 15px;
            font-weight: 700;
            cursor: pointer;

            box-shadow:
              0 10px 25px
              rgba(37, 99, 235, 0.25);
          }

          .tower-stats-grid {
            display: grid;

            grid-template-columns:
              repeat(
                5,
                minmax(150px, 1fr)
              );

            gap: 13px;
            margin-top: 18px;
          }

          .tower-stat-card {
            padding: 17px;

            border:
              1px solid
              var(--border-main);

            border-radius:
              var(--radius-medium);

            background:
              var(--bg-card);

            box-shadow:
              0 8px 24px
              rgba(0, 0, 0, 0.14);
          }

          .tower-stat-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
          }

          .tower-stat-label {
            color:
              var(--text-secondary);
            font-size: 13px;
          }

          .tower-stat-icon {
            width: 38px;
            height: 38px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 11px;

            background:
              var(--stat-background);

            color:
              var(--stat-color);

            font-weight: 800;
          }

          .tower-stat-number {
            margin-top: 13px;

            color:
              var(--stat-color);

            font-size: 25px;
            font-weight: 800;
          }

          .tower-stat-total {
            --stat-color: #60a5fa;
            --stat-background:
              rgba(59, 130, 246, 0.14);
          }

          .tower-stat-working {
            --stat-color: #4ade80;
            --stat-background:
              rgba(34, 197, 94, 0.14);
          }

          .tower-stat-maintenance {
            --stat-color: #facc15;
            --stat-background:
              rgba(250, 204, 21, 0.14);
          }

          .tower-stat-stopped {
            --stat-color: #f87171;
            --stat-background:
              rgba(239, 68, 68, 0.14);
          }

          .tower-stat-unknown {
            --stat-color: #c084fc;
            --stat-background:
              rgba(168, 85, 247, 0.14);
          }

          .tower-message {
            margin-top: 16px;
            padding: 14px 16px;

            border-radius: 11px;

            border:
              1px solid
              var(--message-border);

            background:
              var(--message-background);

            color:
              var(--message-color);
          }

          .tower-message-success {
            --message-border:
              rgba(34, 197, 94, 0.25);

            --message-background:
              rgba(34, 197, 94, 0.1);

            --message-color: #86efac;
          }

          .tower-message-warning {
            --message-border:
              rgba(245, 158, 11, 0.28);

            --message-background:
              rgba(245, 158, 11, 0.1);

            --message-color: #fde68a;
          }

          .tower-message-edit {
            --message-border:
              rgba(59, 130, 246, 0.28);

            --message-background:
              rgba(59, 130, 246, 0.1);

            --message-color: #bfdbfe;
          }

          .tower-form-section {
            margin-top: 18px;
            padding: 21px;

            border:
              1px solid
              rgba(59, 130, 246, 0.22);

            border-radius:
              var(--radius-large);

            background:
              linear-gradient(
                135deg,
                rgba(17, 38, 65, 0.96),
                rgba(9, 24, 43, 0.96)
              );

            box-shadow:
              var(--shadow-card);
          }

          .tower-form-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;

            margin-bottom: 20px;
          }

          .tower-form-header h2 {
            margin: 0;
            font-size: 21px;
          }

          .tower-form-close {
            width: 38px;
            height: 38px;

            border:
              1px solid
              var(--border-main);

            border-radius: 10px;

            background:
              rgba(148, 163, 184, 0.08);

            color: white;
            cursor: pointer;
          }

          .tower-form-grid {
            display: grid;

            grid-template-columns:
              repeat(
                2,
                minmax(220px, 1fr)
              );

            gap: 15px;
          }

          .tower-form-field {
            display: flex;
            flex-direction: column;
          }

          .tower-form-field-full {
            grid-column:
              1 / -1;
          }

          .tower-form-field label {
            margin-bottom: 7px;

            color:
              var(--text-secondary);

            font-size: 14px;
            font-weight: 600;
          }

          .tower-form-input {
            width: 100%;
            min-height: 44px;

            padding: 10px 12px;

            border-radius: 10px;

            border:
              1px solid
              var(--border-strong);

            background:
              rgba(8, 22, 39, 0.9);

            color: white;
            font-size: 15px;
          }

          textarea.tower-form-input {
            min-height: 100px;
            resize: vertical;
          }

          .tower-form-actions {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;

            margin-top: 20px;
          }

          .tower-save-button,
          .tower-cancel-button {
            min-height: 44px;
            padding: 10px 18px;

            border-radius: 10px;
            color: white;
            font-size: 15px;
            font-weight: 700;
            cursor: pointer;
          }

          .tower-save-button {
            border:
              1px solid
              rgba(96, 165, 250, 0.4);

            background:
              linear-gradient(
                135deg,
                #2563eb,
                #3b82f6
              );
          }

          .tower-cancel-button {
            border:
              1px solid
              var(--border-main);

            background:
              rgba(148, 163, 184, 0.1);
          }

          .towers-list-section {
            margin-top: 18px;
            padding: 21px;

            border:
              1px solid
              var(--border-main);

            border-radius:
              var(--radius-large);

            background:
              var(--bg-card);

            box-shadow:
              var(--shadow-card);
          }

          .towers-list-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            flex-wrap: wrap;

            margin-bottom: 18px;
          }

          .towers-list-title {
            display: flex;
            align-items: center;
            gap: 11px;
          }

          .towers-list-icon {
            width: 42px;
            height: 42px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 12px;

            background:
              var(--primary-soft);

            font-size: 20px;
          }

          .towers-list-title h2 {
            margin: 0;
            font-size: 20px;
          }

          .towers-list-title p {
            margin: 4px 0 0;

            color:
              var(--text-muted);

            font-size: 12px;
          }

          .tower-filters {
            display: flex;
            align-items: center;
            gap: 9px;
            flex-wrap: wrap;
          }

          .tower-search,
          .tower-filter {
            min-height: 42px;
            padding: 9px 12px;

            border:
              1px solid
              var(--border-strong);

            border-radius: 10px;

            background:
              rgba(8, 22, 39, 0.9);

            color: white;
            font-size: 14px;
          }

          .tower-search {
            min-width: 230px;
          }

          .tower-cards-grid {
            display: grid;

            grid-template-columns:
              repeat(
                auto-fit,
                minmax(290px, 1fr)
              );

            gap: 14px;
          }

          .tower-card {
            position: relative;
            overflow: hidden;

            padding: 18px;

            border:
              1px solid
              var(--border-main);

            border-radius:
              var(--radius-medium);

            background:
              linear-gradient(
                135deg,
                rgba(16, 36, 61, 0.94),
                rgba(8, 23, 41, 0.94)
              );

            transition:
              transform 0.18s ease,
              border-color 0.18s ease,
              box-shadow 0.18s ease;
          }

          .tower-card:hover {
            transform:
              translateY(-2px);

            border-color:
              rgba(96, 165, 250, 0.3);

            box-shadow:
              0 14px 32px
              rgba(0, 0, 0, 0.2);
          }

          .tower-card::after {
            content: "";
            position: absolute;

            width: 120px;
            height: 120px;

            left: -55px;
            top: -60px;

            border-radius: 50%;

            background:
              rgba(59, 130, 246, 0.07);
          }

          .tower-card-header {
            position: relative;
            z-index: 1;

            display: flex;
            justify-content:
              space-between;
            align-items:
              flex-start;
            gap: 12px;
          }

          .tower-card-name {
            display: flex;
            align-items: center;
            gap: 11px;
          }

          .tower-card-logo {
            width: 45px;
            height: 45px;

            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;

            border-radius: 13px;

            background:
              rgba(59, 130, 246, 0.13);

            font-size: 21px;
          }

          .tower-card-name h3 {
            margin: 0;
            font-size: 18px;
          }

          .tower-card-code {
            margin: 4px 0 0;

            color:
              var(--text-muted);

            font-size: 12px;
          }

          .tower-status {
            display: inline-flex;
            align-items: center;
            gap: 6px;

            padding: 7px 9px;

            border-radius: 999px;

            border:
              1px solid
              var(--status-border);

            background:
              var(--status-background);

            color:
              var(--status-color);

            font-size: 11px;
            font-weight: 700;
            white-space: nowrap;
          }

          .tower-status-working {
            --status-border:
              rgba(34, 197, 94, 0.25);

            --status-background:
              rgba(34, 197, 94, 0.1);

            --status-color: #86efac;
          }

          .tower-status-maintenance {
            --status-border:
              rgba(250, 204, 21, 0.25);

            --status-background:
              rgba(250, 204, 21, 0.1);

            --status-color: #fde68a;
          }

          .tower-status-stopped {
            --status-border:
              rgba(239, 68, 68, 0.25);

            --status-background:
              rgba(239, 68, 68, 0.1);

            --status-color: #fca5a5;
          }

          .tower-status-unknown {
            --status-border:
              rgba(168, 85, 247, 0.25);

            --status-background:
              rgba(168, 85, 247, 0.1);

            --status-color: #d8b4fe;
          }

          .tower-card-information {
            position: relative;
            z-index: 1;

            margin-top: 17px;

            border-top:
              1px solid
              var(--border-main);
          }

          .tower-information-line {
            display: flex;
            justify-content:
              space-between;
            gap: 15px;

            padding: 11px 0;

            border-bottom:
              1px solid
              var(--border-main);

            color:
              var(--text-secondary);

            font-size: 13px;
          }

          .tower-information-line strong {
            color:
              var(--text-main);

            text-align: left;
          }

          .tower-card-actions {
            position: relative;
            z-index: 1;

            display: flex;
            gap: 8px;
            flex-wrap: wrap;

            margin-top: 16px;
          }

          .tower-action-link,
          .tower-action-button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;

            min-height: 38px;
            padding: 8px 12px;

            border-radius: 9px;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
            text-decoration: none;
          }

          .tower-details-link {
            flex: 1;

            border:
              1px solid
              rgba(59, 130, 246, 0.25);

            background:
              rgba(59, 130, 246, 0.12);

            color: #bfdbfe;
          }

          .tower-edit-button {
            border:
              1px solid
              rgba(250, 204, 21, 0.22);

            background:
              rgba(250, 204, 21, 0.09);

            color: #fde68a;
          }

          .tower-delete-button {
            border:
              1px solid
              rgba(239, 68, 68, 0.22);

            background:
              rgba(239, 68, 68, 0.09);

            color: #fca5a5;
          }

          .towers-empty-state {
            padding: 35px 20px;

            border:
              1px dashed
              var(--border-strong);

            border-radius:
              var(--radius-medium);

            background:
              rgba(8, 22, 39, 0.5);

            text-align: center;
          }

          .towers-empty-icon {
            margin-bottom: 10px;
            font-size: 40px;
          }

          .towers-empty-state h3 {
            margin: 0;
          }

          .towers-empty-state p {
            margin: 8px 0 0;

            color:
              var(--text-muted);
          }

          @media (max-width: 1150px) {
            .tower-stats-grid {
              grid-template-columns:
                repeat(
                  3,
                  minmax(150px, 1fr)
                );
            }
          }

          @media (max-width: 700px) {
            .towers-header {
              padding: 18px;
            }

            .towers-header h1 {
              font-size: 24px;
            }

            .add-tower-button {
              width: 100%;
            }

            .tower-stats-grid {
              grid-template-columns:
                repeat(
                  2,
                  minmax(135px, 1fr)
                );

              gap: 10px;
            }

            .tower-form-section,
            .towers-list-section {
              padding: 15px;
            }

            .tower-form-grid {
              grid-template-columns: 1fr;
            }

            .tower-form-field-full {
              grid-column: auto;
            }

            .tower-filters {
              width: 100%;
            }

            .tower-search,
            .tower-filter {
              width: 100%;
              min-width: 0;
            }

            .tower-cards-grid {
              grid-template-columns: 1fr;
            }
          }

          @media (max-width: 390px) {
            .tower-stats-grid {
              grid-template-columns: 1fr;
            }

            .tower-card-header {
              flex-direction: column;
            }
          }
        `}
      </style>

      <section className="towers-header">
        <div className="towers-header-content">
          <h1>
            🗼 إدارة الأبراج
          </h1>

          <p>
            إضافة الأبراج ومتابعة حالتها
            وبياناتها التشغيلية
          </p>
        </div>

        <button
          type="button"
          className="add-tower-button"
          onClick={
            openNewTowerForm
          }
        >
          <span>＋</span>

          <span>
            إضافة برج جديد
          </span>
        </button>
      </section>

      <section className="tower-stats-grid">
        <div className="tower-stat-card tower-stat-total">
          <div className="tower-stat-top">
            <span className="tower-stat-label">
              إجمالي الأبراج
            </span>

            <span className="tower-stat-icon">
              🗼
            </span>
          </div>

          <div className="tower-stat-number">
            {towers.length}
          </div>
        </div>

        <div className="tower-stat-card tower-stat-working">
          <div className="tower-stat-top">
            <span className="tower-stat-label">
              الأبراج العاملة
            </span>

            <span className="tower-stat-icon">
              ✓
            </span>
          </div>

          <div className="tower-stat-number">
            {workingCount}
          </div>
        </div>

        <div className="tower-stat-card tower-stat-maintenance">
          <div className="tower-stat-top">
            <span className="tower-stat-label">
              قيد الصيانة
            </span>

            <span className="tower-stat-icon">
              🔧
            </span>
          </div>

          <div className="tower-stat-number">
            {maintenanceCount}
          </div>
        </div>

        <div className="tower-stat-card tower-stat-stopped">
          <div className="tower-stat-top">
            <span className="tower-stat-label">
              متوقفة
            </span>

            <span className="tower-stat-icon">
              !
            </span>
          </div>

          <div className="tower-stat-number">
            {stoppedCount}
          </div>
        </div>

        <div className="tower-stat-card tower-stat-unknown">
          <div className="tower-stat-top">
            <span className="tower-stat-label">
              حالة غير محددة
            </span>

            <span className="tower-stat-icon">
              ?
            </span>
          </div>

          <div className="tower-stat-number">
            {unknownCount}
          </div>
        </div>
      </section>

      {message && (
        <div
          className={`tower-message ${
            message.includes("⚠️")
              ? "tower-message-warning"
              : message.includes("✏️")
              ? "tower-message-edit"
              : "tower-message-success"
          }`}
        >
          {message}
        </div>
      )}

      {formOpen && (
        <section className="tower-form-section">
          <div className="tower-form-header">
            <h2>
              {editingId
                ? "✏️ تعديل بيانات البرج"
                : "➕ إضافة برج جديد"}
            </h2>

            <button
              type="button"
              className="tower-form-close"
              onClick={closeForm}
              aria-label="إغلاق"
            >
              ✕
            </button>
          </div>

          <div className="tower-form-grid">
            <div className="tower-form-field">
              <label>
                اسم البرج *
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) => {
                  setName(
                    event.target.value
                  );

                  setMessage("");
                }}
                placeholder="مثال: برج الدرباسية"
                className="tower-form-input"
                autoFocus
              />
            </div>

            <div className="tower-form-field">
              <label>
                رمز البرج
              </label>

              <input
                type="text"
                value={code}
                onChange={(event) =>
                  setCode(
                    event.target.value
                  )
                }
                placeholder="مثال: T-001"
                className="tower-form-input"
              />
            </div>

            <div className="tower-form-field">
              <label>
                الموقع
              </label>

              <input
                type="text"
                value={location}
                onChange={(event) =>
                  setLocation(
                    event.target.value
                  )
                }
                placeholder="المدينة أو عنوان الموقع"
                className="tower-form-input"
              />
            </div>

            <div className="tower-form-field">
              <label>
                حالة البرج
              </label>

              <select
                value={status}
                onChange={(event) =>
                  setStatus(
                    event.target.value
                  )
                }
                className="tower-form-input"
              >
                <option value="working">
                  ✅ يعمل
                </option>

                <option value="maintenance">
                  🔧 قيد الصيانة
                </option>

                <option value="stopped">
                  ⛔ متوقف
                </option>

                <option value="unknown">
                  ❔ غير محدد
                </option>
              </select>
            </div>

            <div className="tower-form-field">
              <label>
                اسم المسؤول
              </label>

              <input
                type="text"
                value={managerName}
                onChange={(event) =>
                  setManagerName(
                    event.target.value
                  )
                }
                placeholder="اسم مسؤول البرج"
                className="tower-form-input"
              />
            </div>

            <div className="tower-form-field">
              <label>
                رقم الهاتف
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(event) =>
                  setPhone(
                    event.target.value
                  )
                }
                placeholder="رقم هاتف المسؤول"
                className="tower-form-input"
                dir="ltr"
              />
            </div>

            <div className="tower-form-field tower-form-field-full">
              <label>
                ملاحظات
              </label>

              <textarea
                value={notes}
                onChange={(event) =>
                  setNotes(
                    event.target.value
                  )
                }
                placeholder="ملاحظات إضافية عن البرج"
                className="tower-form-input"
              />
            </div>
          </div>

          <div className="tower-form-actions">
            <button
              type="button"
              className="tower-save-button"
              onClick={saveTower}
            >
              {editingId
                ? "💾 حفظ التعديلات"
                : "💾 حفظ البرج"}
            </button>

            <button
              type="button"
              className="tower-cancel-button"
              onClick={closeForm}
            >
              إلغاء
            </button>
          </div>
        </section>
      )}

      <section className="towers-list-section">
        <div className="towers-list-header">
          <div className="towers-list-title">
            <div className="towers-list-icon">
              🗼
            </div>

            <div>
              <h2>
                قائمة الأبراج
              </h2>

              <p>
                يظهر {filteredTowers.length} من أصل{" "}
                {towers.length} برج
              </p>
            </div>
          </div>

          <div className="tower-filters">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="🔍 البحث عن برج..."
              className="tower-search"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
              className="tower-filter"
            >
              <option value="all">
                جميع الحالات
              </option>

              <option value="working">
                يعمل
              </option>

              <option value="maintenance">
                قيد الصيانة
              </option>

              <option value="stopped">
                متوقف
              </option>

              <option value="unknown">
                غير محدد
              </option>
            </select>
          </div>
        </div>

        {filteredTowers.length ===
        0 ? (
          <div className="towers-empty-state">
            <div className="towers-empty-icon">
              🗼
            </div>

            <h3>
              لا توجد أبراج مطابقة
            </h3>

            <p>
              أضف برجًا جديدًا أو غيّر
              خيارات البحث والتصفية.
            </p>
          </div>
        ) : (
          <div className="tower-cards-grid">
            {filteredTowers.map(
              (tower) => {
                const normalizedStatus =
                  normalizeStatus(
                    tower.status
                  );

                const statusInfo =
                  statusInformation[
                    normalizedStatus
                  ];

                const operationCount =
                  getTowerOperationCount(
                    tower.id
                  );

                const towerPartners =
                  partners.filter(
                    (partner) =>
                      String(
                        partner.towerId
                      ) ===
                      String(
                        tower.id
                      )
                  ).length;

                return (
                  <article
                    key={tower.id}
                    className="tower-card"
                  >
                    <div className="tower-card-header">
                      <div className="tower-card-name">
                        <div className="tower-card-logo">
                          🗼
                        </div>

                        <div>
                          <h3>
                            {tower.name}
                          </h3>

                          <p className="tower-card-code">
                            {tower.code
                              ? `الرمز: ${tower.code}`
                              : "لا يوجد رمز مسجل"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`tower-status ${statusInfo.className}`}
                      >
                        <span>
                          {statusInfo.icon}
                        </span>

                        <span>
                          {statusInfo.label}
                        </span>
                      </span>
                    </div>

                    <div className="tower-card-information">
                      <div className="tower-information-line">
                        <span>
                          📍 الموقع
                        </span>

                        <strong>
                          {tower.location ||
                            tower.address ||
                            "غير محدد"}
                        </strong>
                      </div>

                      <div className="tower-information-line">
                        <span>
                          👤 المسؤول
                        </span>

                        <strong>
                          {tower.managerName ||
                            tower.manager ||
                            "غير محدد"}
                        </strong>
                      </div>

                      <div className="tower-information-line">
                        <span>
                          👥 الشركاء
                        </span>

                        <strong>
                          {towerPartners}
                        </strong>
                      </div>

                      <div className="tower-information-line">
                        <span>
                          📊 الحركات المالية
                        </span>

                        <strong>
                          {operationCount}
                        </strong>
                      </div>

                      <div className="tower-information-line">
                        <span>
                          🕒 آخر تعديل
                        </span>

                        <strong>
                          {formatDate(
                            tower.updatedAt ||
                              tower.createdAt
                          )}
                        </strong>
                      </div>
                    </div>

                    <div className="tower-card-actions">
                      <Link
                        to={`/towers/${tower.id}`}
                        className="tower-action-link tower-details-link"
                      >
                        عرض التفاصيل
                      </Link>

                      <button
                        type="button"
                        className="tower-action-button tower-edit-button"
                        onClick={() =>
                          editTower(
                            tower
                          )
                        }
                      >
                        ✏️ تعديل
                      </button>

                      <button
                        type="button"
                        className="tower-action-button tower-delete-button"
                        onClick={() =>
                          deleteTower(
                            tower
                          )
                        }
                      >
                        🗑️ حذف
                      </button>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default Towers;