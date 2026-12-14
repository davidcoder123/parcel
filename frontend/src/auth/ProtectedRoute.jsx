import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute({ children }) {
  const { admin, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-sm text-slate-500">
        Verifying session…
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
}
