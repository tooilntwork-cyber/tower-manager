import { Routes, Route } from "react-router-dom";

import AppLock from "./components/AppLock";
import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import Towers from "./pages/Towers";
import TowerDetails from "./pages/TowerDetails";
import Income from "./pages/Income";
import Expenses from "./pages/Expenses";
import Partners from "./pages/Partners";
import Fund from "./pages/Fund";
import Reports from "./pages/Reports";
import Receipts from "./pages/Receipts";
import Settings from "./pages/Settings";

function App() {
  return (
    <AppLock>
      <style>
        {`
          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            background: #0f172a;
          }

          .tower-app {
            display: flex;
            min-height: 100vh;
            background: #0f172a;
          }

          .tower-main {
            flex: 1;
            min-width: 0;
            padding: 30px;
            font-family: Arial, sans-serif;
            background: #0f172a;
            color: white;
            overflow-x: hidden;
          }

          input,
          select,
          textarea,
          button {
            font-family: inherit;
          }

          img,
          table {
            max-width: 100%;
          }

          @media (max-width: 800px) {
            .tower-app {
              display: block;
            }

            .tower-main {
              padding: 75px 14px 25px;
              width: 100%;
            }

            .tower-main h1 {
              font-size: 26px;
            }

            .tower-main h2 {
              font-size: 21px;
            }

            .tower-main h3 {
              font-size: 18px;
            }

            .tower-main button {
              max-width: 100%;
            }
          }

          @media print {
            .tower-main {
              padding: 0;
              overflow: visible;
            }
          }
        `}
      </style>

      <div className="tower-app">
        <Sidebar />

        <main className="tower-main">
          <Routes>
            <Route
              path="/"
              element={<Dashboard />}
            />

            <Route
              path="/towers"
              element={<Towers />}
            />

            <Route
              path="/towers/:towerId"
              element={<TowerDetails />}
            />

            <Route
              path="/income"
              element={<Income />}
            />

            <Route
              path="/expenses"
              element={<Expenses />}
            />

            <Route
              path="/partners"
              element={<Partners />}
            />

            <Route
              path="/fund"
              element={<Fund />}
            />

            <Route
              path="/reports"
              element={<Reports />}
            />

            <Route
              path="/receipts"
              element={<Receipts />}
            />

            <Route
              path="/settings"
              element={<Settings />}
            />
          </Routes>
        </main>
      </div>
    </AppLock>
  );
}

export default App;