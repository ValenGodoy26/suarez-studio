import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api, { clearAdminSession, getAdminToken } from "../api/axios.js";

export default function ProtectedRoute({ children }) {
  const token = getAdminToken();
  const [status, setStatus] = useState(token ? "checking" : "unauthenticated");

  useEffect(() => {
    let cancelled = false;

    async function verifySession() {
      if (!token) {
        setStatus("unauthenticated");
        return;
      }

      try {
        await api.get("/auth/me");
        if (!cancelled) setStatus("authenticated");
      } catch (error) {
        console.error("verifySession:", error);
        clearAdminSession();
        if (!cancelled) setStatus("unauthenticated");
      }
    }

    verifySession();

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (status === "checking") {
    return <div className="admin-empty-state">Verificando sesión...</div>;
  }

  if (status !== "authenticated") {
    return <Navigate to="/admin/login?expired=1" replace />;
  }

  return children;
}
