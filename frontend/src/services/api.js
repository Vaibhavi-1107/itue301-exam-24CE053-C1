import axios from "axios";

// One Axios instance that every page uses.
// The base URL comes from frontend/.env -> VITE_API_URL
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
    headers: { "Content-Type": "application/json" },
});

// Helper to build the Authorization header for protected requests.
export function authHeader(token) {
    return { Authorization: `Bearer ${token}` };
}

export default api;
