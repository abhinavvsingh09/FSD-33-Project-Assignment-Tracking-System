
import {
    Layers,
    FolderKanban,
    Users,
    CalendarDays,
    ShieldCheck
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function AuthLayout({ children }) {
    const features = [
        {
            icon: FolderKanban,
            title: "Project management",
            description: "Organize and manage projects in one workspace."
        },
        {
            icon: Users,
            title: "Smart assignments",
            description: "Allocate developers without scheduling conflicts."
        },
        {
            icon: CalendarDays,
            title: "Visual timelines",
            description: "Stay informed about project schedules."
        }
    ];

    return (
        <div className="modern-auth">

            <aside className="auth-showcase">
                <div className="showcase-brand">
                    <div className="showcase-logo">
                        <Layers size={27} />
                    </div>
                    <div>
                        <h2>ProjectTrack</h2>
                        <small>Assignment Management System</small>
                    </div>
                </div>

                <div className="showcase-content">
                    <div className="showcase-tag">
                        PROJECT MANAGEMENT WORKSPACE
                    </div>

                    <h1>
                        Manage projects.
                        <br />
                        Empower teams.
                        <br />
                        <span>Deliver better.</span>
                    </h1>

                    <p className="showcase-description">
                        A unified workspace for project managers
                        and developers to collaborate, organize
                        assignments and track project schedules.
                    </p>

                    <div className="showcase-features">
                        {features.map(({ icon: Icon, title, description }) => (
                            <div className="showcase-feature" key={title}>
                                <div className="feature-icon">
                                    <Icon size={22} />
                                </div>
                                <div>
                                    <h3>{title}</h3>
                                    <p>{description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="showcase-footer">
                    <ShieldCheck size={18} />
                    Secure authentication and role-based access
                </div>
            </aside>

            <main className="auth-form-panel">
                <div className="auth-theme-control">
                    <ThemeToggle />
                </div>

                <div className="auth-form-container">
                    <div className="auth-modern-logo">
                        <Layers size={28} />
                    </div>

                    {children}
                </div>

                <footer className="auth-copyright">
                    © {new Date().getFullYear()} ProjectTrack.
                    Project Assignment Management System.
                </footer>
            </main>
        </div>
    );
}
