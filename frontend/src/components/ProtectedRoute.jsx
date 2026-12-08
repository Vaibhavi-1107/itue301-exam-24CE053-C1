import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Wraps protected pages. No token -> straight back to the login page.
// If requiredRole is specified and doesn't match, redirect to /my-parcels.
export default function ProtectedRoute({ children, requiredRole }) {
    const { token, role } = useAuth();

    if (!token) {
        return <Navigate to="/" replace />;
    }

    if (requiredRole && role !== requiredRole) {
        return <Navigate to="/my-parcels" replace />;
    }

    return children;
}
