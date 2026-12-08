import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";
import "./App.css";

// AgentPanel is split into its own chunk and only downloaded when needed.
const AgentPanel = lazy(() => import("./pages/AgentPanel"));

export default function App() {
    return (
        <div className="app-shell">
            <NavBar />

            <main className="app-main">
                <Suspense
                    fallback={
                        <div className="state-box">
                            <div className="spinner" />
                            <p>Loading agent tools…</p>
                        </div>
                    }
                >
                    <Routes>
                        <Route path="/" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route
                            path="/book"
                            element={
                                <ProtectedRoute>
                                    <BookParcelPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/my-parcels"
                            element={
                                <ProtectedRoute>
                                    <MyParcelsPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/agent"
                            element={
                                <ProtectedRoute requiredRole="agent">
                                    <AgentPanel />
                                </ProtectedRoute>
                            }
                        />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Suspense>
            </main>

            <footer className="app-footer">
                <span>SwiftParcel</span> — Courier Booking &amp; Tracking System
            </footer>
        </div>
    );
}
