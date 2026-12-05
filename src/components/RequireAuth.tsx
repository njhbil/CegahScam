import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LOGGED_OUT_KEY, useAuth } from "../context/auth";

// Halaman di dalam wrapper ini hanya bisa dibuka setelah login.
export default function RequireAuth() {
  const { IsLoggedIn } = useAuth();
  const location = useLocation();

  if (!IsLoggedIn) {
    // Penanda ini dihapus sendiri oleh AuthContext sesaat setelah keluar.
    if (sessionStorage.getItem(LOGGED_OUT_KEY)) {
      return <Navigate to="/" replace />;
    }
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, needLogin: true }}
      />
    );
  }

  return <Outlet />;
}
