
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle
} from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import toast from "react-hot-toast";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);

        try {
            const user = await login(email, password);
            toast.success("Login successful");

            navigate(
                user.role === "MANAGER" ? "/manager" : "/developer"
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Login failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <div className="auth-heading">
                <h1>Welcome back</h1>
                <p>Enter your credentials to access your workspace.</p>
            </div>

            <form className="modern-auth-form" onSubmit={handleSubmit}>

                <label htmlFor="login-email">Email address</label>

                <div className="modern-input">
                    <Mail size={19} />

                    <input
                        id="login-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />
                </div>

                <label htmlFor="login-password">Password</label>

                <div className="modern-input">
                    <Lock size={19} />

                    <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete="current-password"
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

                <button
                    className="auth-submit"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <LoaderCircle size={18} className="spinner" />
                            Signing in...
                        </>
                    ) : (
                        <>
                            Sign in
                            <ArrowRight size={18} />
                        </>
                    )}
                </button>
            </form>

            <div className="auth-divider">
                <span>New to ProjectTrack?</span>
            </div>

            <Link to="/register" className="auth-secondary-link">
                Create an account
            </Link>

            <p className="auth-security-note">
                Sign in using your registered manager or developer account.
            </p>
        </AuthLayout>
    );
}
