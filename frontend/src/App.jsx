import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/common/ProtectedRoute";
import {
  AuthProvider,
  getDashboardPathForRole,
  useAuth,
} from "./context/AuthContext";
import AdminLayout from "./layouts/AdminLayout";
import PublicLayout from "./layouts/PublicLayout";
import StaffLayout from "./layouts/StaffLayout";
import StudentLayout from "./layouts/StudentLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AllComplaints from "./pages/admin/AllComplaints";
import Analytics from "./pages/admin/Analytics";
import AssignComplaint from "./pages/admin/AssignComplaint";
import PendingVerification from "./pages/admin/PendingVerification";
import StaffManagement from "./pages/admin/StaffManagement";
import StudentManagement from "./pages/admin/StudentManagement";
import VerificationDetails from "./pages/admin/VerificationDetails";
import LoginPage from "./pages/public/LoginPage";
import RegisterPage from "./pages/public/RegisterPage";
import AssignedComplaints from "./pages/staff/AssignedComplaints";
import StaffComplaintDetails from "./pages/staff/ComplaintDetails";
import ResolutionUpdate from "./pages/staff/ResolutionUpdate";
import StaffDashboard from "./pages/staff/StaffDashboard";
import StudentComplaintDetails from "./pages/student/ComplaintDetails";
import ComplaintHistory from "./pages/student/ComplaintHistory";
import MyComplaints from "./pages/student/MyComplaints";
import Notifications from "./pages/student/Notifications";
import StudentDashboard from "./pages/student/StudentDashboard";
import SubmitComplaint from "./pages/student/SubmitComplaint";
import { useEffect, useState } from "react";
import { apiRequest } from "./services/api";

function HomeRedirect() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading...</span>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return <Navigate to="/login" replace />;
}

export default function App() {
  const [serverReady, setServerReady] = useState(false);

useEffect(() => {
  apiRequest("/api/health", { skipAuth: true })
    .then(() => setServerReady(true))
    .catch(() => setServerReady(true));
}, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        {!serverReady && (
          <div style={{ background: "#fff3cd", padding: "8px", textAlign: "center" }}>
            Starting server, please wait up to a minute...
          </div>
        )}
        <Routes>
          <Route path="/" element={<HomeRedirect />} />

          {/* Public Auth Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Student Portal Routes */}
          <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
            <Route path="/student" element={<StudentLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="submit-complaint" element={<SubmitComplaint />} />
              <Route path="complaints" element={<MyComplaints />} />
              <Route path="complaints/:id" element={<StudentComplaintDetails />} />
              <Route path="history" element={<ComplaintHistory />} />
              <Route path="notifications" element={<Notifications />} />
            </Route>
          </Route>

          {/* Administrator / HOD Portal Routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route
                path="pending-verification"
                element={<PendingVerification />}
              />
              <Route path="complaints" element={<AllComplaints />} />
              <Route path="complaints/:id" element={<VerificationDetails />} />
              <Route path="assign" element={<AssignComplaint />} />
              <Route path="staff" element={<StaffManagement />} />
              <Route path="students" element={<StudentManagement />} />
              <Route path="analytics" element={<Analytics />} />
            </Route>
          </Route>

          {/* Staff Member Portal Routes */}
          <Route element={<ProtectedRoute allowedRoles={["staff"]} />}>
            <Route path="/staff" element={<StaffLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<StaffDashboard />} />
              <Route path="complaints" element={<AssignedComplaints />} />
              <Route path="complaints/:id" element={<StaffComplaintDetails />} />
              <Route path="resolution" element={<ResolutionUpdate />} />
              <Route path="notifications" element={<Notifications />} />
            </Route>
          </Route>

          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
