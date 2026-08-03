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
      label: "الرئيسية",
      icon: "🏠",
      end: true,
    },
    {
      to: "/towers",
      label: "الأبراج",
      icon: "🗼",
    },
    {
      to: "/income",
      label: "الإيرادات",
      icon: "💰",
    },
    {
      to: "/expenses",
      label: "المصروفات",
      icon: "💸",
    },
    {
      to: "/partners",
      label: "الشركاء",
      icon: "👥",
    },
    {
      to: "/fund",
      label: "صندوق البرج",
      icon: "💼",
    },
    {
      to: "/reports",
      label: "التقارير",
      icon: "📊",
    },
    {
      to: "/receipts",
      label: "الإيصالات والسندات",
      icon: "🧾",
    },
    {
      to: "/settings",
      label: "الإعدادات",
      icon: "⚙️",
    },
  ];

  const linkStyle = ({ isActive }) => ({
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 14px",
    marginBottom: 6,
    borderRadius: 11,
    color: isActive
      ? "#ffffff"
      : "var(--text-secondary)",
    textDecoration: "none",
    fontSize: 15,
    fontWeight: isActive ? 700 : 500,
    background: isActive
      ? "linear-gradient(135deg, #2563eb, #3b82f6)"
      : "transparent",
    border: isActive
      ? "1px solid rgba(96, 165, 250, 0.5)"
      : "1px solid transparent",
    boxShadow: isActive
      ? "0 8px 20px rgba(37, 99, 235, 0.25)"
      : "none",
    transition:
      "background 0.18s ease, transform 0.18s ease, color 0.18s ease",
  });

  return (
    <>
      <style>
        {`
          .mobile-topbar {
            display: none;
          }

          .sidebar-panel {
            width: 270px;
            min-width: 270px;
            height: 100vh;
            position: sticky;
            top: 0;
            flex-shrink: 0;
            z-index: 1200;
            overflow-y: auto;
            padding: 18px 16px;

            background:
              linear-gradient(
                180deg,
                rgba(14, 30, 51, 0.98) 0%,
                rgba(9, 20, 36, 0.99) 100%
              );

            border-left:
              1px solid var(--border-main);

            box-shadow:
              -10px 0 35px rgba(0, 0, 0, 0.18);
          }

          .sidebar-brand {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px 8px 18px;
          }

          .sidebar-logo {
            width: 49px;
            height: 49px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;

            border-radius: 15px;
            font-size: 25px;

            background:
              linear-gradient(
                135deg,
                #2563eb,
                #38bdf8
              );

            box-shadow:
              0 10px 25px
              rgba(37, 99, 235, 0.28);
          }

          .sidebar-brand-text h2 {
            margin: 0;
            font-size: 19px;
            letter-spacing: 0.2px;
          }

          .sidebar-brand-text p {
            margin: 3px 0 0;
            color: var(--text-muted);
            font-size: 12px;
            line-height: 1.4;
          }

          .sidebar-section-title {
            margin:
              17px 10px 9px;

            color: var(--text-muted);
            font-size: 12px;
            font-weight: 700;
          }

          .sidebar-nav-link:hover {
            background:
              rgba(59, 130, 246, 0.1) !important;

            color:
              var(--text-main) !important;

            transform:
              translateX(-2px);
          }

          .sidebar-link-icon {
            width: 28px;
            height: 28px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;

            border-radius: 8px;
            background:
              rgba(148, 163, 184, 0.08);

            font-size: 17px;
          }

          .sidebar-footer {
            margin-top: 25px;
            padding: 14px;
            border-radius: 13px;

            background:
              rgba(59, 130, 246, 0.08);

            border:
              1px solid
              rgba(59, 130, 246, 0.15);
          }

          .sidebar-footer-status {
            display: flex;
            align-items: center;
            gap: 8px;
            color: var(--text-secondary);
            font-size: 13px;
          }

          .sidebar-status-dot {
            width: 9px;
            height: 9px;
            border-radius: 50%;
            background: var(--success);

            box-shadow:
              0 0 0 4px
              rgba(34, 197, 94, 0.12);
          }

          .sidebar-version {
            margin: 10px 0 0;
            color: var(--text-muted);
            font-size: 11px;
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
              height: 64px;
              z-index: 1100;

              padding:
                0 13px;

              align-items: center;
              justify-content:
                space-between;

              background:
                rgba(10, 24, 42, 0.94);

              backdrop-filter:
                blur(16px);

              border-bottom:
                1px solid
                var(--border-main);

              box-shadow:
                0 8px 25px
                rgba(0, 0, 0, 0.22);
            }

            .mobile-brand {
              display: flex;
              align-items: center;
              gap: 10px;
            }

            .mobile-logo {
              width: 40px;
              height: 40px;
              border-radius: 12px;

              display: flex;
              align-items: center;
              justify-content: center;

              background:
                linear-gradient(
                  135deg,
                  #2563eb,
                  #38bdf8
                );

              font-size: 21px;
            }

            .mobile-app-title {
              margin: 0;
              font-size: 17px;
            }

            .mobile-app-subtitle {
              margin: 2px 0 0;
              font-size: 10px;
              color: var(--text-muted);
            }

            .mobile-menu-button {
              width: 44px;
              height: 42px;

              border:
                1px solid
                var(--border-main);

              border-radius: 11px;

              background:
                rgba(59, 130, 246, 0.12);

              color: white;
              font-size: 24px;
              cursor: pointer;
            }

            .sidebar-panel {
              width:
                min(84vw, 310px);

              min-width: 0;
              height: 100vh;
              position: fixed;
              top: 0;
              right: 0;
              z-index: 1200;

              transform:
                translateX(105%);

              transition:
                transform 0.25s ease;

              box-shadow:
                -18px 0 45px
                rgba(0, 0, 0, 0.45);
            }

            .sidebar-panel.open {
              transform:
                translateX(0);
            }

            .sidebar-overlay {
              display: block;
              position: fixed;
              inset: 0;
              z-index: 1150;

              border: none;
              padding: 0;
              cursor: pointer;

              background:
                rgba(2, 8, 18, 0.68);

              backdrop-filter:
                blur(3px);
            }

            .sidebar-close-button {
              display: inline-flex;
              width: 39px;
              height: 39px;

              align-items: center;
              justify-content: center;

              border:
                1px solid
                var(--border-main);

              border-radius: 10px;

              background:
                rgba(148, 163, 184, 0.1);

              color: white;
              font-size: 19px;
              cursor: pointer;
            }

            .sidebar-brand {
              justify-content:
                space-between;
            }

            .sidebar-brand-main {
              display: flex;
              align-items: center;
              gap: 11px;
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
        <div className="mobile-brand">
          <div className="mobile-logo">
            🗼
          </div>

          <div>
            <h2 className="mobile-app-title">
              TowerManager
            </h2>

            <p className="mobile-app-subtitle">
              إدارة ومراقبة الأبراج
            </p>
          </div>
        </div>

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
        <div className="sidebar-brand">
          <div className="sidebar-brand-main">
            <div className="sidebar-logo">
              🗼
            </div>

            <div className="sidebar-brand-text">
              <h2>TowerManager</h2>

              <p>
                الإدارة المالية والتشغيلية
              </p>
            </div>
          </div>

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

        <hr />

        <p className="sidebar-section-title">
          القائمة الرئيسية
        </p>

        <nav>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              style={linkStyle}
              className="sidebar-nav-link"
            >
              <span className="sidebar-link-icon">
                {link.icon}
              </span>

              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-status">
            <span className="sidebar-status-dot" />

            <span>
              البرنامج يعمل بشكل طبيعي
            </span>
          </div>

          <p className="sidebar-version">
            TowerManager — الإصدار التجريبي
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;