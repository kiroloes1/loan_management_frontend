
import { BrowserRouter, Route, Routes } from "react-router-dom";

import SuperAdminLayout from "./Layout/SuperAdmin";
import NotFound from "./pages/404Page";
import ScrollToTop from "./services/scrollToTop";
import ProtectedRoute from "./services/protectRoutes";

import Login from "./pages/auth/Login";
import Footer from "./pages/footer";

import ForgetPassword from "./pages/auth/forgetPassword";
import ResetPassword from "./pages/auth/resetPassword";

import SettingsPage from "./pages/settings/informations";
import BackupSettings from "./pages/settings/backupSystem";

import RolesManagement from "./pages/user/RolesManagement";
import UsersManagement from "./pages/user/UsersManagement";

import { FaAngleUp } from "react-icons/fa";
import CustomerManagement from "./pages/customer/customer";
import ServiceManagement from "./pages/service/service";
import Profile from "./pages/auth/profile";
import GuarantorManagement from "./pages/customer/guraduator";
import CreateLoan from "./pages/loan/loan";
import InfoLogs from "./pages/logs/InfoLogs";
import ErrorLogs from "./pages/logs/ErrorLogs";
import LoanManagement from "./pages/loan/managementLoan";
import LoanDetails from "./pages/loan/loanDetils";
import LoanInvoice from "./pages/loan/printLoan";
import CreateLoanPayment from "./pages/loan/payment/CreateLoanPayment";
import CustomerLoans from "./pages/customer/allLoansPerCustomer";
import GuarantorLoans from "./pages/customer/GuarantorLoans";
import AllExpenses from "./pages/expense/AllExpenses";
import TreasuryTransactions from "./pages/Treasury/TreasuryTransactions";
import TreasuryManagement from "./pages/Treasury/TreasuryManagement";
import Reports from "./pages/reports/reports";
import Dashboard from "./pages/reports/dashboard";
import PaidInstallmentsReport from "./pages/reports/PaidInstallmentsReport";
import UnpaidInstallmentsReport from "./pages/reports/UnpaidInstallmentsReport";
import AdministrativeExpensesReport from "./pages/reports/AdministrativeExpensesReport";
import DisbursedLoansReport from "./pages/reports/DisbursedLoansReport";
import LoanComplete from "./pages/reports/loanComplete";
import ServiceTransactions from "./pages/reports/ServiceTransactions";
import CustomersReport from "./pages/reports/CustomersReport";

function App() {
  const upToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Apply saved system settings
  const savedSettings = JSON.parse(localStorage.getItem("settings") || "null");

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
    <BrowserRouter>
      <ScrollToTop />

      <Routes>
        {/* ==================== Public Routes ==================== */}

        <Route path="/login" element={<Login />} />

        <Route
          path="/forget-Password"
          element={<ForgetPassword />}
        />

        <Route
          path="/reset-Password"
          element={<ResetPassword />}
        />

        {/* ==================== Super Admin Routes ==================== */}

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <SuperAdminLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard */}
          <Route
            index
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* ==================== Settings ==================== */}

          <Route path="settings/info" element={<SettingsPage />} />

          <Route path="BackupSettings" element={<BackupSettings />} />

          {/* ==================== Users & Roles ==================== */}

          <Route
            path="users"
            element={<UsersManagement />}
          />

          <Route
            path="roles"
            element={<RolesManagement />}
          />

            <Route
            path="customers"
            element={<CustomerManagement />}
          />

          <Route
              path="/customers/:customerId/loans"
              element={<CustomerLoans />}
            />
            <Route
              path="/gurantors/:customerId/guaranteed-loans"
              element={<GuarantorLoans />}
            />
           <Route
            path="gurantors"
            element={<GuarantorManagement />}
          />

                     <Route
            path="report/paid-installments-report"
            element={<PaidInstallmentsReport />}
          />


                               <Route
            path="report/unpaid-installments-report"
            element={<UnpaidInstallmentsReport />}
          />

<Route
  path="/report/administrative-expenses"
  element={<AdministrativeExpensesReport />}
/>



<Route
  path="/report/disbursed-loans"
  element={<DisbursedLoansReport />}
/>



<Route
  path="/report/service-transactions"
  element={<ServiceTransactions />}
/>



<Route
  path="/report/loan-completed"
  element={<LoanComplete />}
/>


<Route
  path="/report/customers-report"
  element={<CustomersReport />}
/>










            <Route
            path="services"
            element={<ServiceManagement />}
          />

          
            <Route
            path="loans/add"
            element={<CreateLoan />}
          />

        <Route
            path="loans"
            element={<LoanManagement />}
          />
          


          <Route
            path="loans/:id"
            element={<LoanDetails />}
          />
                    <Route
            path="loans/invoice/:id"
            element={<LoanInvoice />}
          />

          <Route
            path="/loans/payments/create"
            element={<CreateLoanPayment />}
          />


          <Route
            path="/expenses"
            element={<AllExpenses />}
          />
          
          

<Route
    path="/treasury"
    element={<TreasuryTransactions />}
/>
<Route
    path="/treasury/manage"
    element={<TreasuryManagement />}
/>

<Route
    path="/reports"
    element={<Reports />}
/>



          


{/* logs */}
        <Route path="/infoLogs" element={<InfoLogs />} />
        <Route path="/errorLogs" element={<ErrorLogs />} />  


            <Route
            path="profile"
            element={<Profile />}
          />
          
          

        </Route>

        

        {/* ==================== Not Found ==================== */}

        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* Scroll To Top */}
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
  );
}

export default App;
