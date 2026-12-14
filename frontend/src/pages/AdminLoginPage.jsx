import React, { useState } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { Lock, AlertCircle } from "lucide-react";
import { useAuth } from "../auth/AuthContext";

export default function AdminLoginPage() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/admin";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (admin) return <Navigate to={redirectTo} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await login(username.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.userMessage || "Login failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-md w-full mx-auto px-4 py-16">
      <div className="bg-white rounded-md border border-slate-200 p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-[#4D148C]">
            <Lock className="w-5 h-5" />
            <h1 className="text-xl font-bold">Admin Sign In</h1>
          </div>
          <p className="text-sm text-slate-500">
            Only authorized staff can access the operations dashboard.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <input
            required
            type="text"
            placeholder="Username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
          />
          <input
            required
            type="password"
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#4D148C] hover:bg-[#3d0f70] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider px-5 py-3 rounded transition cursor-pointer"
          >
            {submitting ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </section>
  );
}
