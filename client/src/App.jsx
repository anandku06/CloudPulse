import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import IncidentDetailPage from "./pages/IncidentDetailPage";
import ServiceDetailPage from "./pages/ServiceDetailPage";
import PublicStatusPage from "./pages/PublicStatusPage";

function PageTitle() {
  const { pathname } = useLocation();
  const titles = {
    "/": "CloudPulse",
    "/dashboard": "Dashboard | CloudPulse",
    "/login": "Log in | CloudPulse",
    "/register": "Create account | CloudPulse",
  };
  document.title = pathname.startsWith("/incidents/")
    ? "Incident | CloudPulse"
    : pathname.startsWith("/services/")
      ? "Service | CloudPulse"
      : titles[pathname] || "CloudPulse";
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <PageTitle />
        <Navbar />
        <Routes>
          <Route path="/" element={<PublicStatusPage />} />
          <Route path="/status" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/incidents/:id" element={<IncidentDetailPage />} />
          <Route path="/services/:id" element={<ServiceDetailPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
        <Toaster position="top-right" />
      </BrowserRouter>
    </AuthProvider>
  );
}
