import { useState } from "react";
import {
    Layers,
    LayoutDashboard,
    FolderKanban,
    Users,
    ClipboardList,
    CalendarDays,
    LogOut,
    PanelLeftClose,
    PanelLeftOpen
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import ThemeToggle from "./ThemeToggle";

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [collapsed, setCollapsed] = useState(false);
    const [active, setActive] = useState("Overview");

    const managerItems = [
        { name: "Overview", icon: LayoutDashboard, id: "overview" },
        { name: "Projects", icon: FolderKanban, id: "projects" },
        { name: "Developers", icon: Users, id: "developers" },
        { name: "Assignments", icon: ClipboardList, id: "assignments" },
        { name: "Timeline", icon: CalendarDays, id: "timeline" }
    ];

    const developerItems = [
        { name: "Overview", icon: LayoutDashboard, id: "overview" },
        { name: "My Projects", icon: FolderKanban, id: "projects" },
        { name: "Timeline", icon: CalendarDays, id: "timeline" }
    ];

    const items = user?.role === "MANAGER"
        ? managerItems
        : developerItems;

    const handleNavigation = item => {
        const section = document.getElementById(item.id);

        if (section) {
            setActive(item.name);
            section.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        } else {
            toast("This section will be available soon");
        }
    };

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
        <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>

            <div className="sidebar-brand">
                <div className="brand-icon">
                    <Layers size={23} />
                </div>

                <div className="brand-text">
                    <h2>ProjectTrack</h2>
                    <small>Workspace</small>
                </div>
            </div>

            <button
                className="collapse-btn"
                onClick={() => setCollapsed(!collapsed)}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!collapsed}
            >
                {collapsed
                    ? <PanelLeftOpen size={19} />
                    : <PanelLeftClose size={19} />
                }
                <span>Collapse sidebar</span>
            </button>

            <nav className="sidebar-nav">
                <p className="nav-label">WORKSPACE</p>

                {items.map(item => {
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.name}
                            className={`nav-item ${
                                active === item.name ? "active" : ""
                            }`}
                            onClick={() => handleNavigation(item)}
                            title={item.name}
                            aria-label={item.name}
                        >
                            <Icon size={19} />
                            <span>{item.name}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="sidebar-bottom">

                <div className="sidebar-settings">
                    <p className="nav-label">PREFERENCES</p>

                    <ThemeToggle />

                    <button
                        className="logout-btn"
                        onClick={handleLogout}
                        title="Logout"
                        aria-label="Logout"
                    >
                        <LogOut size={19} />
                        <span>Logout</span>
                    </button>
                </div>

                <div className="sidebar-profile">
                    <div className="avatar">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>

                    <div className="profile-info">
                        <h4>{user?.name}</h4>
                        <small>
                            {user?.role === "MANAGER"
                                ? "Project Manager"
                                : "Developer"}
                        </small>
                    </div>
                </div>

            </div>
        </aside>
    );
}