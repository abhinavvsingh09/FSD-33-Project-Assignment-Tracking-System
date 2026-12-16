
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle,
    ShieldCheck
} from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import toast from "react-hot-toast";

export default function Register() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role: "DEVELOPER",
        managerInviteCode: ""
    });

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showInviteCode, setShowInviteCode] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const payload = {
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password,
                role: form.role
            };

            if (form.role === "MANAGER") {
                payload.managerInviteCode = form.managerInviteCode;
            }

            await register(payload);

            toast.success("Registration successful! Please sign in.");
            navigate("/login");

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <div className="auth-heading">
                <h1>Create your account</h1>
                <p>
                    Join ProjectTrack and get started with your workspace.
                </p>
            </div>

            <form
                className="modern-auth-form"
                onSubmit={handleSubmit}
            >
                {/* ACCOUNT ROLE */}

                <label htmlFor="register-role">
                    Account type
                </label>

                <div className="modern-input">
                    <ShieldCheck size={19} />

                    <select
                        id="register-role"
                        name="role"
                        value={form.role}
                        onChange={handleChange}
                        required
                    >
                        <option value="DEVELOPER">
                            Developer
                        </option>

                        <option value="MANAGER">
                            Manager
                        </option>
                    </select>
                </div>

                {/* FULL NAME */}

                <label htmlFor="register-name">
                    Full name
                </label>

                <div className="modern-input">
                    <User size={19} />

                    <input
                        id="register-name"
                        type="text"
                        name="name"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={handleChange}
                        autoComplete="name"
                        required
                    />
                </div>

                {/* EMAIL */}

                <label htmlFor="register-email">
                    Email address
                </label>

                <div className="modern-input">
                    <Mail size={19} />

                    <input
                        id="register-email"
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                    />
                </div>

                {/* PASSWORD */}

                <label htmlFor="register-password">
                    Password
                </label>

                <div className="modern-input">
                    <Lock size={19} />

                    <input
                        id="register-password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Create a password"
                        value={form.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                        minLength={8}
                        required
                    />

                    <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={
                            showPassword
                                ? "Hide password"
                                : "Show password"
                        }
                    >
                        {showPassword ? (
                            <EyeOff size={18} />
                        ) : (
                            <Eye size={18} />
                        )}
                    </button>
                </div>

                <p className="password-hint">
                    Password must contain at least 8 characters.
                </p>

                {/* MANAGER INVITATION CODE */}

                {form.role === "MANAGER" && (
                    <>
                        <label htmlFor="manager-invite">
                            Manager invitation code
                        </label>

                        <div className="modern-input">
                            <ShieldCheck size={19} />

                            <input
                                id="manager-invite"
                                type={
                                    showInviteCode
                                        ? "text"
                                        : "password"
                                }
                                name="managerInviteCode"
                                placeholder="Enter invitation code"
                                value={form.managerInviteCode}
                                onChange={handleChange}
                                autoComplete="off"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowInviteCode(!showInviteCode)
                                }
                                aria-label={
                                    showInviteCode
                                        ? "Hide invitation code"
                                        : "Show invitation code"
                                }
                            >
                                {showInviteCode ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                            </button>
                        </div>

                        <p className="password-hint">
                            Manager accounts require a valid invitation code.
                        </p>
                    </>
                )}

                {/* SUBMIT BUTTON */}

                <button
                    type="submit"
                    className="auth-submit"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <LoaderCircle
                                size={18}
                                className="spinner"
                            />
                            Creating account...
                        </>
                    ) : (
                        <>
                            Create account
                            <ArrowRight size={18} />
                        </>
                    )}
                </button>
            </form>

            <div className="auth-divider">
                <span>Already have an account?</span>
            </div>

            <Link
                to="/login"
                className="auth-secondary-link"
            >
                Sign in to your workspace
            </Link>

            <p className="auth-security-note">
                {form.role === "MANAGER"
                    ? "Manager registration is protected by an invitation code."
                    : "Register as a developer to view your assigned projects."}
            </p>
        </AuthLayout>
    );
}
