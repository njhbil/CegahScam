import { useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { NAVIGATE_EVENT } from "./utils/popup";
import "./App.css";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Emergency from "./pages/Emergency";
import Analysis from "./pages/Analysis";
import Education from "./pages/Education";
import DataBreach from "./pages/EmergencyCase/DataBreach";
import Financial from "./pages/EmergencyCase/Financial";
import EmergencyReportView from "./pages/Report/EmergencyReportView";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Chat from "./pages/Analysis/Chat";
import Phone from "./pages/Analysis/Phone";
import Screenshot from "./pages/Analysis/Screenshot";
import ResultAnalysisChat from "./pages/ResultAnalysis/ResultChat";
import ResultAnalysiPhone from "./pages/ResultAnalysis/ResultPhone";
import ResultAnalysisScreenshot from "./pages/ResultAnalysis/ResultScreenshot";
import NotFound from "./pages/NotFound";
import Profile from "./pages/Profile";
import History from "./pages/History";
import GuestOnly from "./components/GuestOnly";
import Legal from "./pages/Legal";
import RequireAuth from "./components/RequireAuth";
import Premium from "./pages/Premium";
import Admin from "./pages/Admin";
import useVisitCounter from "./hooks/useVisitCounter";

function ScrollToTop() {
  const { key } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [key]);

  return null;
}

// Pop-up di luar React (SweetAlert) memindahkan halaman lewat event ini.
function PopupNavigation() {
  const navigate = useNavigate();

  useEffect(() => {
    const go = (event: Event) => navigate((event as CustomEvent<string>).detail);
    window.addEventListener(NAVIGATE_EVENT, go);
    return () => window.removeEventListener(NAVIGATE_EVENT, go);
  }, [navigate]);

  return null;
}

function App() {
  const pageLocation = useLocation();
  useVisitCounter();
  const hideFooter = ["/login", "/register"].includes(pageLocation.pathname);

  return (
    <div className="relative flex min-h-screen flex-col bg-linear-to-br from-[#F5F7FA] to-[#C3CFE2]">
      <ScrollToTop />
      <PopupNavigation />
      <Navbar />

      <Routes>
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route path="/" element={<Home />} />
        <Route path="/analysis" element={<Analysis />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/education" element={<Education />} />
        <Route path="/premium" element={<Premium />} />
        <Route path="/syarat-ketentuan" element={<Legal doc="terms" />} />
        <Route path="/kebijakan-privasi" element={<Legal doc="privacy" />} />
        <Route element={<RequireAuth />}>
          <Route path="/analysis/chat" element={<Chat />} />
          <Route path="/analysis/screenshot" element={<Screenshot />} />
          <Route path="/analysis/resultchat" element={<ResultAnalysisChat />} />
          <Route path="/analysis/resultphone" element={<ResultAnalysiPhone />} />
          <Route path="/analysis/resultscreenshot" element={<ResultAnalysisScreenshot />} />
          <Route path="/analysis/phone" element={<Phone />} />
          <Route path="/emergency/data" element={<DataBreach />} />
          <Route path="/emergency/financial" element={<Financial />} />
          <Route path="/report/data" element={<EmergencyReportView kind="data" />} />
          <Route path="/report/financial" element={<EmergencyReportView kind="financial" />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/history" element={<History />} />
          <Route path="/admin" element={<Admin />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>

      {!hideFooter && <Footer />}
    </div>
  );
}

export default App;
