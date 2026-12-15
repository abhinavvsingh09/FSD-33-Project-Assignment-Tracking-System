import { Layers, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            toast.success("Logged out successfully");
            navigate("/login");
        } catch {
            toast.error("Logout failed");
        }
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <Layers size={28} />
                <div>
                    <h2>ProjectTrack</h2>
                    <small>Assignment System</small>
                </div>
            </div>

            <div className="sidebar-profile">
                <div className="avatar">
                    {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                    <h4>{user?.name}</h4>
                    <small>{user?.role}</small>
                </div>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-item active">
                    <LayoutDashboard size={20} />
                    Dashboard
                </div>
            </nav>

            <button className="logout-btn" onClick={handleLogout}>
                <LogOut size={20} />
                Logout
            </button>
        </aside>
    );
}