import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import CatalogueNavigation from "../layout/Navbar";

export default function ProtectedRoute() {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();
    const isDashboardRoute =
        location.pathname === "/dashboard" ||
        location.pathname.startsWith("/dashboard/");
    const hideCatalogueNavigation =
        isDashboardRoute ||
        location.pathname === "/movies" ||
        location.pathname === "/series";

    if (loading) {
        return (
            <div className="min-h-screen bg-[#08080D] flex items-center justify-center text-white">
                <p>Checking authentication...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    return (
        <>
            {!hideCatalogueNavigation && (
                <header className="border-b border-white/10 bg-gray-950 px-5 py-4 text-white">
                    <CatalogueNavigation />
                </header>
            )}
            <Outlet />
        </>
    );
}