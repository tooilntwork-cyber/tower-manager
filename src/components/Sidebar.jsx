import { useEffect, useState } from "react";
import {
  NavLink,
  useLocation,
} from "react-router-dom";

function Sidebar() {
  const [menuOpen, setMenuOpen] =
    useState(false);

  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const links = [
    {
      to: "/",
      label: "🏠 الرئيسية",
      end: true,
    },
    {
      to: "/towers",
      label: "🗼 الأبراج",
    },
    {
      to: "/income",
      label: "💰 الإيرادات",
    },
    {
      to: "/expenses",
      label: "💸 المصروفات",
    },
    {
      to: "/partners",
      label: "👥 الشركاء",
    },
    {
      to: "/fund",
      label: "💼 صندوق البرج",
    },
    {
      to: "/reports",
      label: "📊 التقارير",
    },
    {
      to: "/receipts",
      label: "🧾 الإيصالات والسندات",
    },
    {
      to: "/settings",
      label: "⚙️ الإعدادات",
    },
  ];

  const linkStyle = ({
    isActive,
  }) => ({
    display: "block",
    padding: "12px 14px",
    marginBottom: 7,
    borderRadius: 8,
    color: "white",
    textDecoration: "none",
    fontSize: 16,
    background: isActive
      ? "#2563eb"
      : "transparent",
    transition: "background 0.2s",
  });

  return (
    <>
      <style>
        {`
          .mobile-topbar {
            display: none;
          }

          .sidebar-panel {
            width: 250px;
            min-width: 250px;
            min-height: 100vh;
            height: 100vh;
            position: sticky;
            top: 0;
            overflow-y: auto;
            background: #1e293b;
            color: white;
            padding: 20px;
            flex-shrink: 0;
            z-index: 1200;
          }

          .sidebar-overlay {
            display: none;
          }

          .sidebar-close-button {
            display: none;
          }

          @media (max-width: 800px) {
            .mobile-topbar {
              display: flex;
              position: fixed;
              top: 0;
              right: 0;
              left: 0;
              height: 60px;
              padding: 0 14px;
              background: #1e293b;
              color: white;
              align-items: center;
              justify-content: space-between;
              z-index: 1100;
              box-shadow:
                0 3px 12px rgba(0, 0, 0, 0.35);
            }

            .mobile-menu-button {
              width: 44px;
              height: 42px;
              border: none;
              border-radius: 8px;
              background: #334155;
              color: white;
              font-size: 25px;
              cursor: pointer;
            }

            .mobile-app-title {
              margin: 0;
              font-size: 19px;
            }

            .sidebar-panel {
              width: min(82vw, 300px);
              min-width: 0;
              height: 100vh;
              min-height: 100vh;
              position: fixed;
              top: 0;
              right: 0;
              padding: 18px;
              transform: translateX(105%);
              transition: transform 0.25s ease;
              box-shadow:
                -8px 0 25px rgba(0, 0, 0, 0.4);
            }

            .sidebar-panel.open {
              transform: translateX(0);
            }

            .sidebar-overlay {
              display: block;
              position: fixed;
              inset: 0;
              border: none;
              padding: 0;
              background: rgba(0, 0, 0, 0.55);
              z-index: 1150;
              cursor: pointer;
            }

            .sidebar-close-button {
              display: inline-flex;
              width: 40px;
              height: 40px;
              align-items: center;
              justify-content: center;
              border: none;
              border-radius: 8px;
              background: #334155;
              color: white;
              font-size: 22px;
              cursor: pointer;
            }

            .sidebar-heading-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 10px;
            }
          }

          @media print {
            .mobile-topbar,
            .sidebar-panel,
            .sidebar-overlay {
              display: none !important;
            }
          }
        `}
      </style>

      <header
        className="mobile-topbar"
        dir="rtl"
      >
        <h2 className="mobile-app-title">
          🏢 TowerManager
        </h2>

        <button
          type="button"
          className="mobile-menu-button"
          onClick={() =>
            setMenuOpen(true)
          }
          aria-label="فتح القائمة"
        >
          ☰
        </button>
      </header>

      {menuOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={() =>
            setMenuOpen(false)
          }
          aria-label="إغلاق القائمة"
        />
      )}

      <aside
        className={`sidebar-panel ${
          menuOpen ? "open" : ""
        }`}
        dir="rtl"
      >
        <div className="sidebar-heading-row">
          <h2>🏢 TowerManager</h2>

          <button
            type="button"
            className="sidebar-close-button"
            onClick={() =>
              setMenuOpen(false)
            }
            aria-label="إغلاق القائمة"
          >
            ✕
          </button>
        </div>

        <hr
          style={{
            borderColor: "#475569",
            marginBottom: 18,
          }}
        />

        <nav>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              style={linkStyle}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;