import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import HomePage from './pages/HomePage';
import SalesDashboard from './pages/sales/SalesDashboard';
import SalesRegister from './pages/sales/SalesRegister';
import SaleDetail from './pages/sales/SaleDetail';
import LorryDirectory from './pages/sales/LorryDirectory';
import SalesWorkbook from './pages/sales/SalesWorkbook';
import NewSalesOrderPage from './pages/sales/NewSalesOrderPage';
import PurchaseDashboard from './pages/purchases/PurchaseDashboard';
import PurchaseRegister from './pages/purchases/PurchaseRegister';
import NewPurchaseEntry from './pages/purchases/NewPurchaseEntry';
import ReceiptDetail from './pages/purchases/ReceiptDetail';
import ExpenseDashboard from './pages/expenses/ExpenseDashboard';
import ExpenseRegister from './pages/expenses/ExpenseRegister';
import NewExpenseEntry from './pages/expenses/NewExpenseEntry';
import StockDashboard from './pages/stocks/StockDashboard';
import StockLedger from './pages/stocks/StockLedger';
import NewStockEntry from './pages/stocks/NewStockEntry';
import ReportsDashboard from './pages/report/ReportsDashboard';
import OperationsDashboard from './pages/operations/OperationsDashboard';
import GateEntryNew from './pages/operations/GateEntryNew';
import CaptureCenter from './pages/operations/CaptureCenter';
import WeighbridgeDashboard from './pages/operations/WeighbridgeDashboard';
import WeighbridgePending from './pages/operations/WeighbridgePending';
import FirstWeightForm from './pages/operations/FirstWeightForm';
import SecondWeightForm from './pages/operations/SecondWeightForm';
import WeighbridgeCompleted from './pages/operations/WeighbridgeCompleted';
import WeighbridgeSettings from './pages/operations/WeighbridgeSettings';
import FoundationModulePage from './pages/operations/FoundationModulePage';
import UserManagement from './pages/admin/UserManagement';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-xs font-medium text-slate-500">
        Loading CrusherOps…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />

          {/* Sales */}
          <Route path="/sales/dashboard" element={<ProtectedRoute><SalesDashboard /></ProtectedRoute>} />
          <Route path="/sales/register" element={<ProtectedRoute><SalesRegister /></ProtectedRoute>} />
          <Route path="/sales/sale/:id" element={<ProtectedRoute><SaleDetail /></ProtectedRoute>} />
          <Route path="/sales/lorries" element={<ProtectedRoute><LorryDirectory /></ProtectedRoute>} />
          <Route path="/sales/customers" element={<ProtectedRoute><SalesWorkbook /></ProtectedRoute>} />
          <Route path="/sales/orders/new" element={<ProtectedRoute><NewSalesOrderPage /></ProtectedRoute>} />

          {/* Purchases */}
          <Route path="/purchases" element={<ProtectedRoute><PurchaseDashboard /></ProtectedRoute>} />
          <Route path="/purchases/register" element={<ProtectedRoute><PurchaseRegister /></ProtectedRoute>} />
          <Route path="/purchases/entry" element={<ProtectedRoute><NewPurchaseEntry /></ProtectedRoute>} />
          <Route path="/raw-materials/receipts/:id" element={<ProtectedRoute><ReceiptDetail /></ProtectedRoute>} />

          {/* Expenses */}
          <Route path="/expenses" element={<ProtectedRoute><ExpenseDashboard /></ProtectedRoute>} />
          <Route path="/expenses/register" element={<ProtectedRoute><ExpenseRegister /></ProtectedRoute>} />
          <Route path="/expenses/entry" element={<ProtectedRoute><NewExpenseEntry /></ProtectedRoute>} />

          {/* Stocks */}
          <Route path="/stocks" element={<ProtectedRoute><StockDashboard /></ProtectedRoute>} />
          <Route path="/stocks/ledger" element={<ProtectedRoute><StockLedger /></ProtectedRoute>} />
          <Route path="/stocks/entry" element={<ProtectedRoute><NewStockEntry /></ProtectedRoute>} />

          {/* Report */}
          <Route path="/report" element={<ProtectedRoute><ReportsDashboard /></ProtectedRoute>} />

          {/* Operations & Weighbridge */}
          <Route path="/operations" element={<ProtectedRoute><OperationsDashboard /></ProtectedRoute>} />
          <Route path="/gate/vehicle-entry" element={<ProtectedRoute><GateEntryNew /></ProtectedRoute>} />
          <Route path="/capture" element={<ProtectedRoute><CaptureCenter /></ProtectedRoute>} />
          <Route path="/gate/entry-history" element={<ProtectedRoute><FoundationModulePage title="Gate History" subtitle="Historical vehicle gate logs" /></ProtectedRoute>} />

          <Route path="/weighbridge" element={<ProtectedRoute><WeighbridgeDashboard /></ProtectedRoute>} />
          <Route path="/weighbridge/pending-first" element={<ProtectedRoute><WeighbridgePending stage="first" /></ProtectedRoute>} />
          <Route path="/weighbridge/pending-second" element={<ProtectedRoute><WeighbridgePending stage="second" /></ProtectedRoute>} />
          <Route path="/weighbridge/first-weight/:id" element={<ProtectedRoute><FirstWeightForm /></ProtectedRoute>} />
          <Route path="/weighbridge/second-weight/:id" element={<ProtectedRoute><SecondWeightForm /></ProtectedRoute>} />
          <Route path="/weighbridge/completed" element={<ProtectedRoute><WeighbridgeCompleted mode="completed" /></ProtectedRoute>} />
          <Route path="/weighbridge/history" element={<ProtectedRoute><WeighbridgeCompleted mode="history" /></ProtectedRoute>} />
          <Route path="/weighbridge/settings" element={<ProtectedRoute><WeighbridgeSettings /></ProtectedRoute>} />

          {/* Production, Fleet, Fuel, Machinery, Approvals */}
          <Route path="/production/new" element={<ProtectedRoute><FoundationModulePage title="Production Dashboard & Shift Log" subtitle="Crusher production shifts and output tracking" showProduction /></ProtectedRoute>} />
          <Route path="/production/history" element={<ProtectedRoute><FoundationModulePage title="Production History" subtitle="Historical production shifts" showProduction /></ProtectedRoute>} />
          <Route path="/production/wastage" element={<ProtectedRoute><FoundationModulePage title="Wastage & Loss" subtitle="Crushing wastage and yield analysis" showProduction /></ProtectedRoute>} />
          <Route path="/production/machine-hours" element={<ProtectedRoute><FoundationModulePage title="Machine Hours" subtitle="Equipment runtime and downtime tracking" showProduction /></ProtectedRoute>} />

          <Route path="/fleet/vehicles" element={<ProtectedRoute><FoundationModulePage title="Fleet Vehicles" subtitle="Company and hired tipper/dumper fleet" /></ProtectedRoute>} />
          <Route path="/fleet/drivers" element={<ProtectedRoute><FoundationModulePage title="Drivers" subtitle="Driver roster and license records" /></ProtectedRoute>} />
          <Route path="/fleet/trips" element={<ProtectedRoute><FoundationModulePage title="Trips" subtitle="Fleet trip logs and dispatch assignments" /></ProtectedRoute>} />
          <Route path="/fleet/kilometres" element={<ProtectedRoute><FoundationModulePage title="Kilometres Log" subtitle="Odometer and distance tracking" /></ProtectedRoute>} />
          <Route path="/fleet/fuel" element={<ProtectedRoute><FoundationModulePage title="Fuel Log" subtitle="Diesel consumption and bunk refills" /></ProtectedRoute>} />
          <Route path="/fleet/maintenance" element={<ProtectedRoute><FoundationModulePage title="Fleet Maintenance" subtitle="Vehicle servicing and tyre logs" /></ProtectedRoute>} />

          <Route path="/machinery/machines" element={<ProtectedRoute><FoundationModulePage title="Crusher Machines" subtitle="Primary Jaw, Secondary Cone, VSI & Screen units" /></ProtectedRoute>} />
          <Route path="/machinery/breakdown" element={<ProtectedRoute><FoundationModulePage title="Breakdown Log" subtitle="Unplanned stoppages and root-cause tracking" /></ProtectedRoute>} />
          <Route path="/machinery/maintenance" element={<ProtectedRoute><FoundationModulePage title="Preventive Maintenance" subtitle="Scheduled liner, mantle, and belt replacements" /></ProtectedRoute>} />

          <Route path="/approvals" element={<ProtectedRoute><FoundationModulePage title="Approvals & Tasks" subtitle="Pending purchase, financial, and operational approvals" moduleLabel="Tasks" backTo="/" showApprovals /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute><UserManagement /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
