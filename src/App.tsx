import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { I18nProvider } from "./lib/i18n";
import { isLoggedIn } from "./lib/store";
import Layout from "./components/Layout";
import Login from "./pages/Login";

// Entry gate: signed-in users get the panel, everyone else (including
// /sub/<token> style links) lands on the product-key login screen.
function Gate() {
  const loc = useLocation();
  const authed = isLoggedIn();
  if (!authed) {
    if (loc.pathname !== "/") return <Navigate to="/" replace />;
    return <Login />;
  }
  if (loc.pathname === "/") return <Navigate to="/home" replace />;
  return <Layout />;
}

export default function App() {
  return (
    <I18nProvider>
      <HashRouter>
        <Routes>
          <Route path="*" element={<Gate />} />
        </Routes>
      </HashRouter>
    </I18nProvider>
  );
}
