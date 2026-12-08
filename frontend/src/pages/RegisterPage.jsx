import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function RegisterPage() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        phone: "",
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!form.name || !form.email || !form.password) {
            setError("Name, email and password are required.");
            return;
        }
        if (form.password.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
        }

        setLoading(true);
        try {
            await api.post("/auth/register", form);
            // Straight to the login page after a successful registration.
            navigate("/", { state: { registered: true } });
        } catch (err) {
            const text =
                err.response && err.response.data && err.response.data.message
                    ? err.response.data.message
                    : "Registration failed. Please try again.";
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
                <p className="auth-subtitle">Create your SwiftParcel account.</p>

                {error && <p className="alert alert-error">{error}</p>}

                <form onSubmit={handleSubmit} className="form">
                    <label className="field">
                        <span>Name</span>
                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            placeholder="Your full name"
                            onChange={handleChange}
                        />
                    </label>

                    <label className="field">
                        <span>Email</span>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            placeholder="you@example.com"
                            onChange={handleChange}
                        />
                    </label>

                    <label className="field">
                        <span>Password</span>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            placeholder="At least 6 characters"
                            onChange={handleChange}
                        />
                    </label>

                    <label className="field">
                        <span>Phone</span>
                        <input
                            type="text"
                            name="phone"
                            value={form.phone}
                            placeholder="10-digit mobile number"
                            onChange={handleChange}
                        />
                    </label>

                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? "Creating account..." : "Register"}
                    </button>
                </form>

                <p className="auth-switch">
                    Already registered? <Link to="/">Log in</Link>
                </p>
            </div>
        </div>
    );
}
