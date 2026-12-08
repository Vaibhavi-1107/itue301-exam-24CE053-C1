import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

// Save the session in localStorage so a page refresh keeps the user logged in.
function readStoredUser() {
    try {
        const raw = localStorage.getItem("swiftparcel_user");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const storedUser = readStoredUser();

    const [customer, setCustomer] = useState(storedUser);
    const [token, setToken] = useState(localStorage.getItem("swiftparcel_token"));
    const [role, setRole] = useState(storedUser ? storedUser.role : null);

    // login() is unchanged in behaviour: it stores customer, token and role.
    const login = (customerData, authToken) => {
        setCustomer(customerData);
        setToken(authToken);
        setRole(customerData.role);

        localStorage.setItem("swiftparcel_token", authToken);
        localStorage.setItem("swiftparcel_user", JSON.stringify(customerData));
    };

    const logout = () => {
        setCustomer(null);
        setToken(null);
        setRole(null);

        localStorage.removeItem("swiftparcel_token");
        localStorage.removeItem("swiftparcel_user");
    };

    return (
        <AuthContext.Provider
            value={{ customer, token, role, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
