import { useCallback, useState } from "react";
import { Route, Routes } from "react-router-dom";

import AboutDrawer from "./components/layout/AboutDrawer";
import Footer from "./components/layout/Footer";
import Navbar from "./components/layout/Navbar";

import HomePage from "./pages/HomePage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import TermsOfServicePage from "./pages/TermsOfServicePage";


function App() {
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const openAbout = useCallback(() => setIsAboutOpen(true), []);
  const closeAbout = useCallback(() => setIsAboutOpen(false), []);


  return (
    <>
      <div
        className="flex min-h-screen flex-col"
        aria-hidden={isAboutOpen}
        inert={isAboutOpen}
      >
        <Navbar onAboutClick={openAbout} />

        <div className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsOfServicePage />} />
          </Routes>
        </div>

        <Footer />
      </div>

      <AboutDrawer
        isOpen={isAboutOpen}
        onClose={closeAbout}
      />
    </>
  );
}

export default App;
