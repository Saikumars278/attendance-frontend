import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ErrorBoundary from "./ErrorBoundary";

import AttendanceDashboard from "./components/Attendancepage";
import LoginPage from "./components/LoginPage";
import AttendanceHistory from "./components/AttendanceHistory";
import HalfDayPermissionForm from "./components/Permission";
import Dashboard from "./components/AttendanceDashboard";
import ForgotPasswordPage from "./components/ForgotPassword";
import ProtectedRoute from "./components/ProtectedRoute";

import RequestLeave from "./components/RequestLeave";
import LeaveHistory from "./components/LeaveHistory";
import Notifications from "./components/Notifications";
import LeaveApproval from "./components/LeaveApproval";
import AdminNotifications from "./components/AdminNotifications";



import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import InstallPopup from "./components/InstallPopup";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <Router>
        <InstallPopup />
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute><AttendanceDashboard /></ProtectedRoute>} />
          <Route path="/attendance-history" element={<ProtectedRoute><AttendanceHistory /></ProtectedRoute>} />
          <Route path="/half-day-permission" element={<ProtectedRoute><HalfDayPermissionForm /></ProtectedRoute>} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} /> {/* ✅ new */}

          <Route path="/request-leave" element={<ProtectedRoute><RequestLeave /></ProtectedRoute>} /> {/* ✅ new */}
          <Route path="/leave-history" element={<ProtectedRoute><LeaveHistory /></ProtectedRoute>} /> {/* ✅ new */}
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} /> {/* ✅ new */}
          <Route path="/leave-approval" element={<ProtectedRoute><LeaveApproval /></ProtectedRoute>} /> {/* ✅ new */}
          <Route path="/admin-notifications" element={<ProtectedRoute><AdminNotifications /></ProtectedRoute>} /> {/* ✅ new */}


          {/* Fallback Catch-All Route */}
          <Route path="*" element={<div className="d-flex flex-column align-items-center justify-content-center min-vh-100 bg-light">
            <h1 className="fw-bold text-danger mb-3">404 - Page Not Found</h1>
            <p className="text-muted mb-4">The route you requested does not exist or Vercel routing failed.</p>
            <a href="/" className="btn btn-primary px-4 py-2 rounded-pill">Return to Login</a>
          </div>} />
        </Routes>
      </Router>
    </ErrorBoundary>
  </React.StrictMode>
);

// Register service worker for PWA capabilities
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(registration => {
      console.log('SW registered: ', registration);
    }).catch(registrationError => {
      console.log('SW registration failed: ', registrationError);
    });
  });
}
