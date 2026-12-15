
import { useEffect, useState } from "react";
import {
    FolderKanban,
    CalendarDays,
    CheckCircle,
    Clock,
    Search,
    ArrowUpRight,
    Calendar
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import toast from "react-hot-toast";

const formatDate = date =>
    new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });

const getStatus = project => {
    const now = new Date();

    const today = `${now.getFullYear()}-${String(
        now.getMonth() + 1
    ).padStart(2, "0")}-${String(
        now.getDate()
    ).padStart(2, "0")}`;

    if (project.startDate.slice(0, 10) > today)
        return "Upcoming";

    if (project.endDate.slice(0, 10) < today)
        return "Completed";

    return "Active";
};

export default function DeveloperDashboard() {
    const { user } = useAuth();

    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    useEffect(() => {
        API.get("/assignments/my")
            .then(res => setAssignments(res.data.assignments))
            .catch(() => toast.error("Failed to load assignments"))
            .finally(() => setLoading(false));
    }, []);

    const validAssignments = assignments.filter(a => a.project);

    const activeProjects = validAssignments.filter(
        a => getStatus(a.project) === "Active"
    );

    const upcomingProjects = validAssignments.filter(
        a => getStatus(a.project) === "Upcoming"
    );

    const completedProjects = validAssignments.filter(
        a => getStatus(a.project) === "Completed"
    );

    const filteredAssignments = validAssignments.filter(({ project }) => {
        const matchesSearch =
            `${project.name} ${project.description || ""}`
                .toLowerCase()
                .includes(search.toLowerCase());

        return matchesSearch &&
            (filter === "All" || getStatus(project) === filter);
    });

    const stats = [
        {
            label: "Total assignments",
            value: validAssignments.length,
            icon: FolderKanban,
            color: "purple"
        },
        {
            label: "Active projects",
            value: activeProjects.length,
            icon: CalendarDays,
            color: "green"
        },
        {
            label: "Upcoming projects",
            value: upcomingProjects.length,
            icon: Clock,
            color: "orange"
        },
        {
            label: "Completed projects",
            value: completedProjects.length,
            icon: CheckCircle,
            color: "blue"
        }
    ];

    const timelineStart = validAssignments.length
        ? Math.min(...validAssignments.map(
            a => new Date(a.project.startDate).getTime()
        ))
        : 0;

    const timelineEnd = validAssignments.length
        ? Math.max(...validAssignments.map(
            a => new Date(a.project.endDate).getTime()
        )) + 86400000
        : 86400000;

    const timelineRange = timelineEnd - timelineStart;

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main modern-dashboard">

                <div className="workspace-breadcrumb">
                    Workspace / Overview
                </div>

                <header className="modern-header" id="overview">
                    <div>
                        <h1>Overview</h1>
                        <p>
                            Welcome back, {user?.name}.
                            Track your assigned projects and schedules.
                        </p>
                    </div>

                    <div className="developer-role-label">
                        <span className="role-dot" />
                        Developer workspace
                    </div>
                </header>

                {loading && (
                    <p className="empty-state">Loading workspace...</p>
                )}

                {/* STATISTICS */}

                <div className="modern-stats">
                    {stats.map(({ label, value, icon: Icon, color }) => (
                        <div className="modern-stat" key={label}>
                            <div className="stat-top">
                                <div className={`stat-icon ${color}`}>
                                    <Icon size={21} />
                                </div>
                                <ArrowUpRight size={16} />
                            </div>
                            <p>{label}</p>
                            <h2>{value}</h2>
                        </div>
                    ))}
                </div>

                {/* ASSIGNED PROJECTS */}

                <section className="modern-section" id="projects">
                    <div className="section-heading">
                        <div>
                            <h2>My projects</h2>
                            <p>
                                View and track your assigned projects.
                            </p>
                        </div>

                        <span className="count-label">
                            {validAssignments.length} projects
                        </span>
                    </div>

                    <div className="table-toolbar">
                        <div className="search-box">
                            <Search size={18} />
                            <input
                                placeholder="Search projects..."
                                aria-label="Search projects"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            className="filter-select"
                            value={filter}
                            aria-label="Filter project status"
                            onChange={e => setFilter(e.target.value)}
                        >
                            <option>All</option>
                            <option>Active</option>
                            <option>Upcoming</option>
                            <option>Completed</option>
                        </select>
                    </div>

                    <div className="assigned-project-grid">
                        {filteredAssignments.map(({ _id, project, assignedBy }) => (
                            <article
                                className="assigned-project-card"
                                key={_id}
                            >
                                <div className="assigned-card-top">
                                    <div className="project-icon">
                                        <FolderKanban size={20} />
                                    </div>

                                    <span className={`status-pill ${
                                        getStatus(project).toLowerCase()
                                    }`}>
                                        {getStatus(project)}
                                    </span>
                                </div>

                                <h3>{project.name}</h3>

                                <p className="assigned-description">
                                    {project.description ||
                                        "No description provided."}
                                </p>

                                <div className="assigned-dates">
                                    <div>
                                        <span>
                                            <Calendar size={14} />
                                            Start date
                                        </span>
                                        <strong>
                                            {formatDate(project.startDate)}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            <CalendarDays size={14} />
                                            Due date
                                        </span>
                                        <strong>
                                            {formatDate(project.endDate)}
                                        </strong>
                                    </div>
                                </div>

                                <div className="assigned-card-footer">
                                    <div className="manager-avatar">
                                        {assignedBy?.name?.charAt(0)
                                            .toUpperCase() || "M"}
                                    </div>

                                    <div>
                                        <small>Assigned by</small>
                                        <p>
                                            {assignedBy?.name || "Project Manager"}
                                        </p>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                    {!loading && filteredAssignments.length === 0 && (
                        <p className="empty-state">
                            {validAssignments.length === 0
                                ? "No projects assigned yet."
                                : "No matching projects found."}
                        </p>
                    )}
                </section>

                {/* PROJECT TIMELINE */}

                <section className="modern-section" id="timeline">
                    <div className="section-heading">
                        <div>
                            <h2>My timeline</h2>
                            <p>
                                Your project schedules at a glance.
                            </p>
                        </div>

                        <CalendarDays size={21} />
                    </div>

                    {validAssignments.length > 0 ? (
                        <div className="timeline-content">
                            <div className="timeline-dates">
                                <span>{formatDate(timelineStart)}</span>
                                <span>
                                    {formatDate(timelineEnd - 86400000)}
                                </span>
                            </div>

                            {validAssignments.map(({ _id, project }) => {
                                const start = new Date(
                                    project.startDate
                                ).getTime();

                                const end = new Date(
                                    project.endDate
                                ).getTime();

                                const left =
                                    (start - timelineStart) /
                                    timelineRange * 100;

                                const width =
                                    (end - start + 86400000) /
                                    timelineRange * 100;

                                return (
                                    <div className="timeline-row" key={_id}>
                                        <span className="timeline-name">
                                            {project.name}
                                        </span>

                                        <div className="timeline-track">
                                            <div
                                                className={`timeline-bar ${
                                                    getStatus(project).toLowerCase()
                                                }`}
                                                style={{
                                                    left: `${left}%`,
                                                    width: `${width}%`
                                                }}
                                                title={`${project.name}: ${
                                                    formatDate(project.startDate)
                                                } - ${
                                                    formatDate(project.endDate)
                                                }`}
                                            />
                                        </div>
                                    </div>
                                );
                            })}

                            <div className="timeline-legend">
                                <span>
                                    <i className="legend-active" />
                                    Active
                                </span>

                                <span>
                                    <i className="legend-upcoming" />
                                    Upcoming
                                </span>

                                <span>
                                    <i className="legend-completed" />
                                    Completed
                                </span>
                            </div>
                        </div>
                    ) : (
                        <p className="empty-state">
                            No projects scheduled.
                        </p>
                    )}
                </section>
            </main>
        </div>
    );
}
