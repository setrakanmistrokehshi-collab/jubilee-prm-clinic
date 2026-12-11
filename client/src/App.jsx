import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PatientFlowPage from './pages/PatientFlowPage.jsx';
import InboxPage from './pages/InboxPage.jsx';
import SchedulePage from './pages/SchedulePage.jsx';
import BillingPage from './pages/BillingPage.jsx';
import CampaignsPage from './pages/CampaignsPage.jsx';
import DoctorsPage from './pages/DoctorsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';

function HomeRoute() {
  const { user } = useAuth();
  return user && ['admin'].includes(user.role) ? <DashboardPage /> : <Navigate to="/flow" replace />;
}

export default function App() {
  return <AuthProvider><Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route element={<ProtectedRoute />}><Route element={<Layout />}>
      <Route index element={<HomeRoute />} />
      <Route path="admin" element={<ProtectedRoute roles={['admin']} />}><Route index element={<DashboardPage />} /></Route>
      <Route path="flow" element={<PatientFlowPage />} />
      <Route path="inbox" element={<InboxPage />} />
      <Route path="schedule" element={<SchedulePage />} />
      <Route path="billing" element={<ProtectedRoute roles={['admin', 'receptionist']} />}><Route index element={<BillingPage />} /></Route>
      <Route path="campaigns" element={<ProtectedRoute roles={['admin', 'receptionist']} />}><Route index element={<CampaignsPage />} /></Route>
      <Route path="doctors" element={<ProtectedRoute roles={['admin']} />}><Route index element={<DoctorsPage />} /></Route>
      <Route path="reports" element={<ProtectedRoute roles={['admin', 'doctor']} />}><Route index element={<ReportsPage />} /></Route>
    </Route></Route>
    <Route path="*" element={<LoginPage />} />
  </Routes></AuthProvider>;
}
