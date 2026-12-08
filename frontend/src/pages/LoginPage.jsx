import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState(
        location.state && location.state.registered
            ? "Registration successful. Please log in."
            : ""
    );
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setMessage("");

        if (!email || !password) {
            setError("Please enter your email and password.");
            return;
        }

        setLoading(true);
        try {
            const response = await api.post("/auth/login", { email, password });
            const { token, customer } = response.data.data;

            login(customer, token);

            if (customer.role === "agent") {
                navigate("/agent");
            } else {
                navigate("/my-parcels");
            }
        } catch (err) {
            const text =
                err.response && err.response.data && err.response.data.message
                    ? err.response.data.message
                    : "Unable to log in. Please check your details and try again.";
            setError(text);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrap">
            <div className="auth-card">
                <div className="auth-logo">
                    <span className="brand-mark">SP</span>
                    <h1>
                        Swift<span>Parcel</span>
                    </h1>
                </div>
                <p className="auth-subtitle">
                    Courier booking &amp; tracking, all in one place.
                </p>

                {message && <p className="alert alert-success">{message}</p>}
                {error && <p className="alert alert-error">{error}</p>}

                <form onSubmit={handleSubmit} className="form">
                    <label className="field">
                        <span>Email</span>
                        <input
                            type="email"
                            value={email}
                            placeholder="you@example.com"
                            onChange={(event) => setEmail(event.target.value)}
                        />
                    </label>

                    <label className="field">
                        <span>Password</span>
                        <input
                            type="password"
                            value={password}
                            placeholder="Enter your password"
                            onChange={(event) => setPassword(event.target.value)}
                        />
                    </label>

                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="auth-switch">
                    New to SwiftParcel? <Link to="/register">Create an account</Link>
                </p>
            </div>
        </div>
    );
}
