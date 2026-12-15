import { useEffect, useState } from "react";
import { FolderKanban, CalendarDays, CheckCircle } from "lucide-react";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import toast from "react-hot-toast";

export default function DeveloperDashboard() {
    const { user } = useAuth();
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        API.get("/assignments/my")
            .then(res => setAssignments(res.data.assignments))
            .catch(() => toast.error("Failed to load assignments"))
            .finally(() => setLoading(false));
    }, []);

    const activeProjects = assignments.filter(({ project }) =>
        project &&
        new Date(project.startDate) <= new Date() &&
        new Date(project.endDate) >= new Date()
    );

    const completedProjects = assignments.filter(({ project }) =>
        project && new Date(project.endDate) < new Date()
    );

    const formatDate = date =>
        new Date(date).toLocaleDateString("en-IN");

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <h1>Developer Dashboard</h1>
                    <p>Welcome back, {user?.name}!</p>
                </header>

                <div className="stats-grid">
                    <div className="stat-card">
                        <FolderKanban color="#2563eb" />
                        <p>Total Assignments</p>
                        <h2>{assignments.length}</h2>
                    </div>

                    <div className="stat-card">
                        <CalendarDays color="#f59e0b" />
                        <p>Active Projects</p>
                        <h2>{activeProjects.length}</h2>
                    </div>

                    <div className="stat-card">
                        <CheckCircle color="#16a34a" />
                        <p>Completed Projects</p>
                        <h2>{completedProjects.length}</h2>
                    </div>
                </div>

                <section className="dashboard-section">
                    <h2>My Assigned Projects</h2>

                    {loading ? (
                        <p>Loading projects...</p>
                    ) : assignments.length === 0 ? (
                        <p>No projects assigned yet.</p>
                    ) : (
                        <div className="project-grid">
                            {assignments.map(({ _id, project }) =>
                                project && (
                                    <div className="project-card" key={_id}>
                                        <h3>{project.name}</h3>
                                        <p>{project.description}</p>

                                        <div className="project-dates">
                                            <p>
                                                <strong>Start:</strong>{" "}
                                                {formatDate(project.startDate)}
                                            </p>
                                            <p>
                                                <strong>End:</strong>{" "}
                                                {formatDate(project.endDate)}
                                            </p>
                                        </div>
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}