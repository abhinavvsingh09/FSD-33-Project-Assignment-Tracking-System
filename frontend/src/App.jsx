import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DeveloperDashboard from "./pages/DeveloperDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";

export default function App() {
    return (
        <ThemeProvider>
            <BrowserRouter>
                <AuthProvider>
                    <Toaster position="top-right" />

                    <Routes>
                        <Route path="/" element={<Navigate to="/login" replace />} />

                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        <Route
                            path="/manager"
                            element={
                                <ProtectedRoute role="MANAGER">
                                    <ManagerDashboard />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/developer"
                            element={
                                <ProtectedRoute role="DEVELOPER">
                                    <DeveloperDashboard />
                                </ProtectedRoute>
                            }
                        />

                        <Route path="*" element={<Navigate to="/login" replace />} />
                    </Routes>
                </AuthProvider>
            </BrowserRouter>
        </ThemeProvider>
    );
}