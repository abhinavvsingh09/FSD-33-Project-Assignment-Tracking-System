import { useEffect, useState } from "react";
import { FolderKanban, Users, ClipboardList, Pencil, Trash2 } from "lucide-react";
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

export default function ManagerDashboard() {
    const { user } = useAuth();

    const [projects, setProjects] = useState([]);
    const [developers, setDevelopers] = useState([]);
    const [assignments, setAssignments] = useState([]);

    const [form, setForm] = useState(emptyProject);
    const [editingId, setEditingId] = useState(null);

    const [assignment, setAssignment] = useState({
        projectId: "",
        developerId: ""
    });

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
        } catch (error) {
            toast.error("Failed to load dashboard data");
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleChange = e => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const saveProject = async e => {
        e.preventDefault();

        try {
            if (editingId) {
                await API.put(`/projects/${editingId}`, form);
                toast.success("Project updated successfully");
            } else {
                await API.post("/projects", form);
                toast.success("Project created successfully");
            }

            setForm(emptyProject);
            setEditingId(null);
            await loadData();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Operation failed"
            );
        }
    };

    const editProject = project => {
        setEditingId(project._id);

        setForm({
            name: project.name,
            description: project.description || "",
            startDate: project.startDate.slice(0, 10),
            endDate: project.endDate.slice(0, 10)
        });
    };

    const deleteProject = async id => {
        if (!window.confirm("Delete this project?")) return;

        try {
            await API.delete(`/projects/${id}`);
            toast.success("Project deleted");
            await loadData();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Delete failed"
            );
        }
    };

    const assignDeveloper = async e => {
        e.preventDefault();

        try {
            await API.post("/assignments", assignment);
            toast.success("Developer assigned successfully");

            setAssignment({
                projectId: "",
                developerId: ""
            });

            await loadData();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Assignment failed"
            );
        }
    };

    const formatDate = date =>
        new Date(date).toLocaleDateString("en-IN");

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <h1>Manager Dashboard</h1>
                    <p>Welcome back, {user?.name}!</p>
                </header>

                <div className="stats-grid">
                    <div className="stat-card">
                        <FolderKanban color="#2563eb" />
                        <p>Total Projects</p>
                        <h2>{projects.length}</h2>
                    </div>

                    <div className="stat-card">
                        <Users color="#16a34a" />
                        <p>Developers</p>
                        <h2>{developers.length}</h2>
                    </div>

                    <div className="stat-card">
                        <ClipboardList color="#f59e0b" />
                        <p>Total Assignments</p>
                        <h2>{assignments.length}</h2>
                    </div>
                </div>

                <div className="manager-forms">
                    <section className="dashboard-section">
                        <h2>
                            {editingId ? "Edit Project" : "Create Project"}
                        </h2>

                        <form className="dashboard-form" onSubmit={saveProject}>
                            <label>Project Name</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />

                            <label>Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={3}
                            />

                            <label>Start Date</label>
                            <input
                                type="date"
                                name="startDate"
                                value={form.startDate}
                                onChange={handleChange}
                                required
                            />

                            <label>End Date</label>
                            <input
                                type="date"
                                name="endDate"
                                value={form.endDate}
                                min={form.startDate}
                                onChange={handleChange}
                                required
                            />

                            <button className="primary-btn">
                                {editingId ? "Update Project" : "Create Project"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={() => {
                                        setEditingId(null);
                                        setForm(emptyProject);
                                    }}
                                >
                                    Cancel
                                </button>
                            )}
                        </form>
                    </section>

                    <section className="dashboard-section">
                        <h2>Assign Developer</h2>

                        <form
                            className="dashboard-form"
                            onSubmit={assignDeveloper}
                        >
                            <label>Select Project</label>
                            <select
                                value={assignment.projectId}
                                onChange={e =>
                                    setAssignment({
                                        ...assignment,
                                        projectId: e.target.value
                                    })
                                }
                                required
                            >
                                <option value="">Choose a project</option>

                                {projects.map(project => (
                                    <option
                                        key={project._id}
                                        value={project._id}
                                    >
                                        {project.name}
                                    </option>
                                ))}
                            </select>

                            <label>Select Developer</label>
                            <select
                                value={assignment.developerId}
                                onChange={e =>
                                    setAssignment({
                                        ...assignment,
                                        developerId: e.target.value
                                    })
                                }
                                required
                            >
                                <option value="">Choose a developer</option>

                                {developers.map(developer => (
                                    <option
                                        key={developer._id}
                                        value={developer._id}
                                    >
                                        {developer.name} ({developer.email})
                                    </option>
                                ))}
                            </select>

                            <button className="primary-btn">
                                Assign Developer
                            </button>
                        </form>
                    </section>
                </div>

                <section className="dashboard-section">
                    <h2>All Projects</h2>

                    <div className="table-wrapper">
                        <table className="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Project</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {projects.map(project => (
                                    <tr key={project._id}>
                                        <td>{project.name}</td>
                                        <td>{formatDate(project.startDate)}</td>
                                        <td>{formatDate(project.endDate)}</td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className="edit-btn"
                                                    title="Edit project"
                                                    onClick={() => editProject(project)}
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className="delete-btn"
                                                    title="Delete project"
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
                    </div>
                </section>

                <section className="dashboard-section">
                    <h2>All Assignments</h2>

                    <div className="table-wrapper">
                        <table className="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Project</th>
                                    <th>Developer</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {assignments
                                    .filter(a => a.project && a.developer)
                                    .map(a => (
                                        <tr key={a._id}>
                                            <td>{a.project.name}</td>
                                            <td>{a.developer.name}</td>
                                            <td>{formatDate(a.project.startDate)}</td>
                                            <td>{formatDate(a.project.endDate)}</td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}