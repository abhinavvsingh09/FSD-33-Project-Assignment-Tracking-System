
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
    LoaderCircle
} from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import toast from "react-hot-toast";

export default function Register() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = e => {
        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);

        try {
            await register(form);
            toast.success("Registration successful");
            navigate("/login");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Registration failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <div className="auth-heading">
                <h1>Create your account</h1>
                <p>Get started with your ProjectTrack workspace.</p>
            </div>

            <form className="modern-auth-form" onSubmit={handleSubmit}>

                <label htmlFor="register-name">Full name</label>

                <div className="modern-input">
                    <User size={19} />

                    <input
                        id="register-name"
                        name="name"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={handleChange}
                        autoComplete="name"
                        required
                    />
                </div>

                <label htmlFor="register-email">Email address</label>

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

                <label htmlFor="register-password">Password</label>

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
                        aria-label={showPassword
                            ? "Hide password"
                            : "Show password"}
                    >
                        {showPassword
                            ? <EyeOff size={18} />
                            : <Eye size={18} />}
                    </button>
                </div>

                <p className="password-hint">
                    Your password must contain at least 8 characters.
                </p>

                <button
                    className="auth-submit"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <LoaderCircle size={18} className="spinner" />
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

            <Link to="/login" className="auth-secondary-link">
                Sign in to your workspace
            </Link>

            <p className="auth-security-note">
                New accounts are currently registered as developers.
            </p>
        </AuthLayout>
    );
}
