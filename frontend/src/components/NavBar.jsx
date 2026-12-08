import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
    const { token, customer, role, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <header className="navbar">
            <Link to={token ? "/my-parcels" : "/"} className="brand">
                <span className="brand-mark">SP</span>
                <span className="brand-text">
                    Swift<span>Parcel</span>
                </span>
            </Link>

            {token && (
                <nav className="nav-links">
                    <NavLink to="/book">Book Parcel</NavLink>
                    <NavLink to="/my-parcels">My Parcels</NavLink>
                    {role === "agent" && <NavLink to="/agent">Agent Panel</NavLink>}
                </nav>
            )}

            <div className="nav-user">
                {token ? (
                    <>
                        <span className="nav-name">
                            {customer ? customer.name : "Account"}
                        </span>
                        <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                            Logout
                        </button>
                    </>
                ) : (
                    <Link to="/register" className="btn btn-outline">
                        Register
                    </Link>
                )}
            </div>
        </header>
    );
}
