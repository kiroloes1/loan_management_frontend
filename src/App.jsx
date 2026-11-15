import { BrowserRouter, Route, Routes } from "react-router-dom";
import SuperAdminLayout from "./Layout/SuperAdmin";
import NotFound from "./pages/404Page";
import ScrollToTop from "./services/scrollToTop";
import ProtectedRoute from "./services/protectRoutes";
import ProtectedAccess from "./services/protectAccess";

import Login from "./pages/auth/login";
import Footer from "./pages/footer";

import ForgetPassword from "./pages/auth/forgetPassword";
import ResetPassword from "./pages/auth/resetPassword";
import { FaAngleUp } from "react-icons/fa";



import SettingsPage  from "./pages/settings/informations"


import BackupSettings from "./pages/settings/backupSystem";


function App() {
   const upToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const savedSettings = JSON.parse(localStorage.getItem("settings"));

if (savedSettings?.theme) {
  const root = document.documentElement;

  root.style.setProperty("--primary", savedSettings.theme.primary);
  root.style.setProperty("--secondary", savedSettings.theme.secondary);
  root.style.setProperty("--accent", savedSettings.theme.accent);
  root.style.setProperty("--background", savedSettings.theme.background);

  root.style.setProperty("--system-font", savedSettings.systemFont);
  root.style.setProperty("--invoice-font", savedSettings.invoiceFont);

}

return (
  <div className="">


    <BrowserRouter>
     {/* <BackButton /> */}
      <ScrollToTop />
  

      

      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/forget-Password" element={<ForgetPassword />} />
        <Route path="/reset-Password" element={<ResetPassword />} />

        {/* Super Admin */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <ProtectedAccess role="superadmin">
                <SuperAdminLayout />
              </ProtectedAccess>
            </ProtectedRoute>
          }
        >

             {/* Dashboard */}
           <Route path="/" element={    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <h1 className="text-4xl font-bold text-white">
        Hello Tailwind!
      </h1>
    </div>} />













        {/* settings */}
        <Route path="/settings/info" element={<SettingsPage />} />
        {/* <Route path="/settings/ActivityLogs" element={<ActivityLogs />} /> */}
        <Route path="/BackupSettings" element={<BackupSettings />} />

        
          

        </Route>



        {/* Not Found */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* UI Elements - Scroll To Top */}
      <div
        onClick={upToTop}
        className="no-print fixed bottom-8 left-8 z-50 
                  bg-accent text-ligth 
                  p-4 rounded-[20px] 
                  shadow-2xl
                  hover:bg-brown hover:-translate-y-2 
                  active:scale-90 
                  transition-all duration-300 cursor-pointer 
                   flex items-center justify-center"
        title="العودة للأعلى"
      >

        <FaAngleUp className="text-2xl text-light font-black relative z-10" />
       
      </div>

      <Footer />
    </BrowserRouter>
   
  </div>
);
}

export default App
