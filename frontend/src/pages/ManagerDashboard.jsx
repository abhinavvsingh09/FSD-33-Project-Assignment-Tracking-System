
import { useEffect, useState } from "react";
import {
    FolderKanban, Users, ClipboardList, Pencil, Trash2,
    Plus, Search, X, CalendarDays, UserPlus, ArrowUpRight
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import toast from "react-hot-toast";

const emptyProject = {
    name: "",
    description: "",
    startDate: "",
    endDate: ""
};

const emptyAssignment = {
    projectId: "",
    developerId: ""
};

const dateOnly = date => date.slice(0, 10);

const formatDate = date =>
    new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });

const getStatus = project => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    if (dateOnly(project.startDate) > today) return "Upcoming";
    if (dateOnly(project.endDate) < today) return "Completed";
    return "Active";
};

function Modal({ title, onClose, children }) {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <section
                className="modal-panel"
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={e => e.stopPropagation()}
            >
                <div className="modal-header">
                    <h2>{title}</h2>
                    <button
                        className="icon-btn"
                        onClick={onClose}
                        aria-label="Close dialog"
                    >
                        <X size={21} />
                    </button>
                </div>
                {children}
            </section>
        </div>
    );
}

export default function ManagerDashboard() {
    const { user } = useAuth();

    const [projects, setProjects] = useState([]);
    const [developers, setDevelopers] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState(emptyProject);
    const [editingId, setEditingId] = useState(null);
    const [assignment, setAssignment] = useState(emptyAssignment);

    const [modal, setModal] = useState(null);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const loadData = async () => {
        try {
            const [p, d, a] = await Promise.all([
                API.get("/projects"),
                API.get("/users/developers"),
                API.get("/assignments")
            ]);

            setProjects(p.data.projects);
            setDevelopers(d.data.developers);
            setAssignments(a.data.assignments);
        } catch {
            toast.error("Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        const handleEscape = e => {
            if (e.key === "Escape" && !saving) setModal(null);
        };

        window.addEventListener("keydown", handleEscape);
        return () => window.removeEventListener("keydown", handleEscape);
    }, [saving]);

    const openNewProject = () => {
        setEditingId(null);
        setForm(emptyProject);
        setModal("project");
    };

    const openAssignment = () => {
        setAssignment(emptyAssignment);
        setModal("assignment");
    };

    const closeModal = () => {
        if (!saving) setModal(null);
    };

    const handleChange = e => {
        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const saveProject = async e => {
        e.preventDefault();
        setSaving(true);

        try {
            if (editingId) {
                await API.put(`/projects/${editingId}`, form);
                toast.success("Project updated successfully");
            } else {
                await API.post("/projects", form);
                toast.success("Project created successfully");
            }

            setModal(null);
            setForm(emptyProject);
            setEditingId(null);
            await loadData();
        } catch (error) {
            toast.error(error.response?.data?.message || "Operation failed");
        } finally {
            setSaving(false);
        }
    };

    const editProject = project => {
        setEditingId(project._id);
        setForm({
            name: project.name,
            description: project.description || "",
            startDate: dateOnly(project.startDate),
            endDate: dateOnly(project.endDate)
        });
        setModal("project");
    };

    const deleteProject = async id => {
        if (!window.confirm(
            "Delete this project and its associated assignments?"
        )) return;

        try {
            await API.delete(`/projects/${id}`);
            toast.success("Project deleted");
            await loadData();
        } catch (error) {
            toast.error(error.response?.data?.message || "Delete failed");
        }
    };

    const assignDeveloper = async e => {
        e.preventDefault();
        setSaving(true);

        try {
            await API.post("/assignments", assignment);
            toast.success("Developer assigned successfully");
            setAssignment(emptyAssignment);
            setModal(null);
            await loadData();
        } catch (error) {
            toast.error(error.response?.data?.message || "Assignment failed");
        } finally {
            setSaving(false);
        }
    };

    const activeProjects = projects.filter(
        p => getStatus(p) === "Active"
    );

    const validAssignments = assignments.filter(
        a => a.project && a.developer
    );

    const filteredProjects = projects.filter(project => {
        const matchesSearch = `${project.name} ${project.description || ""}`
            .toLowerCase()
            .includes(search.toLowerCase());

        return matchesSearch &&
            (filter === "All" || getStatus(project) === filter);
    });

    const stats = [
        {
            label: "Total projects",
            value: projects.length,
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
            label: "Developers",
            value: developers.length,
            icon: Users,
            color: "blue"
        },
        {
            label: "Assignments",
            value: validAssignments.length,
            icon: ClipboardList,
            color: "orange"
        }
    ];

    const timelineStart = projects.length
        ? Math.min(...projects.map(p => new Date(p.startDate).getTime()))
        : 0;

    const timelineEnd = projects.length
        ? Math.max(...projects.map(p => new Date(p.endDate).getTime()))
            + 86400000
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
                            Here's what's happening in your workspace.
                        </p>
                    </div>

                    <div className="header-actions">
                        <button
                            className="outline-action"
                            onClick={openAssignment}
                        >
                            <UserPlus size={17} />
                            Assign developer
                        </button>

                        <button
                            className="accent-action"
                            onClick={openNewProject}
                        >
                            <Plus size={18} />
                            New project
                        </button>
                    </div>
                </header>

                {loading && <p className="empty-state">Loading workspace...</p>}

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

                {/* PROJECTS */}
                <section className="modern-section" id="projects">
                    <div className="section-heading">
                        <div>
                            <h2>Projects</h2>
                            <p>Manage and track your project portfolio.</p>
                        </div>
                        <button
                            className="accent-action"
                            onClick={openNewProject}
                        >
                            <Plus size={17} />
                            New project
                        </button>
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
                            aria-label="Filter project status"
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                        >
                            <option>All</option>
                            <option>Active</option>
                            <option>Upcoming</option>
                            <option>Completed</option>
                        </select>
                    </div>

                    <div className="table-wrapper">
                        <table className="dashboard-table modern-table">
                            <thead>
                                <tr>
                                    <th>Project name</th>
                                    <th>Status</th>
                                    <th>Start date</th>
                                    <th>Due date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProjects.map(project => (
                                    <tr key={project._id}>
                                        <td>
                                            <div className="project-name-cell">
                                                <div className="project-icon">
                                                    <FolderKanban size={18} />
                                                </div>
                                                <div>
                                                    <strong>{project.name}</strong>
                                                    <small>
                                                        {project.description || "No description"}
                                                    </small>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`status-pill ${getStatus(project).toLowerCase()}`}>
                                                {getStatus(project)}
                                            </span>
                                        </td>
                                        <td>{formatDate(project.startDate)}</td>
                                        <td>{formatDate(project.endDate)}</td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className="icon-btn"
                                                    title="Edit project"
                                                    aria-label={`Edit ${project.name}`}
                                                    onClick={() => editProject(project)}
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    className="icon-btn danger"
                                                    title="Delete project"
                                                    aria-label={`Delete ${project.name}`}
                                                    onClick={() => deleteProject(project._id)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {!loading && filteredProjects.length === 0 && (
                            <p className="empty-state">No projects found.</p>
                        )}
                    </div>
                </section>

                {/* TIMELINE */}
                <section className="modern-section" id="timeline">
                    <div className="section-heading">
                        <div>
                            <h2>Project timeline</h2>
                            <p>Visual overview of project schedules.</p>
                        </div>
                        <CalendarDays size={21} />
                    </div>

                    {projects.length > 0 ? (
                        <div className="timeline-content">
                            <div className="timeline-dates">
                                <span>{formatDate(timelineStart)}</span>
                                <span>{formatDate(timelineEnd - 86400000)}</span>
                            </div>

                            {projects.map(project => {
                                const start = new Date(project.startDate).getTime();
                                const end = new Date(project.endDate).getTime();

                                const left =
                                    (start - timelineStart) / timelineRange * 100;

                                const width =
                                    (end - start + 86400000) / timelineRange * 100;

                                return (
                                    <div className="timeline-row" key={project._id}>
                                        <span className="timeline-name">
                                            {project.name}
                                        </span>
                                        <div className="timeline-track">
                                            <div
                                                className={`timeline-bar ${getStatus(project).toLowerCase()}`}
                                                style={{
                                                    left: `${left}%`,
                                                    width: `${width}%`
                                                }}
                                                title={`${project.name}: ${formatDate(project.startDate)} - ${formatDate(project.endDate)}`}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="empty-state">No projects scheduled.</p>
                    )}
                </section>

                {/* DEVELOPERS */}
                <section className="modern-section" id="developers">
                    <div className="section-heading">
                        <div>
                            <h2>Developers</h2>
                            <p>People in your project workspace.</p>
                        </div>
                        <span className="count-label">{developers.length} members</span>
                    </div>

                    <div className="developer-grid">
                        {developers.map(developer => (
                            <div className="developer-card" key={developer._id}>
                                <div className="developer-avatar">
                                    {developer.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="developer-info">
                                    <h3>{developer.name}</h3>
                                    <p>{developer.email}</p>
                                    <small>
                                        {validAssignments.filter(
                                            a => a.developer._id === developer._id
                                        ).length} assignments in your workspace
                                    </small>
                                </div>
                            </div>
                        ))}
                    </div>

                    {!loading && developers.length === 0 && (
                        <p className="empty-state">No developers registered.</p>
                    )}
                </section>

                {/* ASSIGNMENTS */}
                <section className="modern-section" id="assignments">
                    <div className="section-heading">
                        <div>
                            <h2>Assignments</h2>
                            <p>Track developer allocations and schedules.</p>
                        </div>
                        <button
                            className="outline-action"
                            onClick={openAssignment}
                        >
                            <UserPlus size={17} />
                            Assign developer
                        </button>
                    </div>

                    <div className="table-wrapper">
                        <table className="dashboard-table modern-table">
                            <thead>
                                <tr>
                                    <th>Project</th>
                                    <th>Developer</th>
                                    <th>Start date</th>
                                    <th>Due date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {validAssignments.map(a => (
                                    <tr key={a._id}>
                                        <td>{a.project.name}</td>
                                        <td>{a.developer.name}</td>
                                        <td>{formatDate(a.project.startDate)}</td>
                                        <td>{formatDate(a.project.endDate)}</td>
                                        <td>
                                            <span className={`status-pill ${getStatus(a.project).toLowerCase()}`}>
                                                {getStatus(a.project)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {!loading && validAssignments.length === 0 && (
                            <p className="empty-state">No assignments yet.</p>
                        )}
                    </div>
                </section>

            </main>

            {/* CREATE / EDIT PROJECT MODAL */}
            {modal === "project" && (
                <Modal
                    title={editingId ? "Edit project" : "Create new project"}
                    onClose={closeModal}
                >
                    <p className="modal-description">
                        Enter your project details and schedule.
                    </p>

                    <form className="dashboard-form" onSubmit={saveProject}>
                        <label htmlFor="project-name">Project name</label>
                        <input
                            id="project-name"
                            name="name"
                            placeholder="Enter project name"
                            value={form.name}
                            onChange={handleChange}
                            required
                            autoFocus
                        />

                        <label htmlFor="project-description">Description</label>
                        <textarea
                            id="project-description"
                            name="description"
                            placeholder="What is this project about?"
                            value={form.description}
                            onChange={handleChange}
                            rows={4}
                        />

                        <div className="date-fields">
                            <div>
                                <label htmlFor="start-date">Start date</label>
                                <input
                                    id="start-date"
                                    type="date"
                                    name="startDate"
                                    value={form.startDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="end-date">End date</label>
                                <input
                                    id="end-date"
                                    type="date"
                                    name="endDate"
                                    min={form.startDate}
                                    value={form.endDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="outline-action"
                                onClick={closeModal}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                className="accent-action"
                                disabled={saving}
                            >
                                {saving ? "Saving..." :
                                    editingId ? "Save changes" : "Create project"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* ASSIGN DEVELOPER MODAL */}
            {modal === "assignment" && (
                <Modal title="Assign developer" onClose={closeModal}>
                    <p className="modal-description">
                        Allocate a developer to an existing project.
                    </p>

                    <form className="dashboard-form" onSubmit={assignDeveloper}>
                        <label htmlFor="assign-project">Project</label>
                        <select
                            id="assign-project"
                            value={assignment.projectId}
                            onChange={e => setAssignment({
                                ...assignment,
                                projectId: e.target.value
                            })}
                            required
                            autoFocus
                        >
                            <option value="">Choose a project</option>
                            {projects.map(project => (
                                <option key={project._id} value={project._id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>

                        <label htmlFor="assign-developer">Developer</label>
                        <select
                            id="assign-developer"
                            value={assignment.developerId}
                            onChange={e => setAssignment({
                                ...assignment,
                                developerId: e.target.value
                            })}
                            required
                        >
                            <option value="">Choose a developer</option>
                            {developers.map(developer => (
                                <option key={developer._id} value={developer._id}>
                                    {developer.name} ({developer.email})
                                </option>
                            ))}
                        </select>

                        <div className="assignment-notice">
                            <CalendarDays size={19} />
                            Developers cannot be assigned to overlapping projects.
                        </div>

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="outline-action"
                                onClick={closeModal}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                            <button className="accent-action" disabled={saving}>
                                {saving ? "Assigning..." : "Assign developer"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
}
