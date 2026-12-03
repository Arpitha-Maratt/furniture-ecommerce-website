
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import api from "./api";
import "./Login.css";

function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email,
                password
            });

            const { token, user } = response.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            if (user.role === "ROLE_ADMIN" || user.role === "ADMIN") {
                navigate("/admin/dashboard");
            } else {
                navigate("/");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Invalid email or password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-image">
                <img
                    src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=90"
                    alt="Luxury furniture interior"
                />
                <div className="login-image-content">
                    <p>THE ART OF BEAUTIFUL LIVING</p>
                    <h2>Come home to comfort and elegance.</h2>
                </div>
            </div>

            <div className="login-content">
                <Link to="/" className="login-brand">
                    <span>SRI DURGA</span>
                    <small>F U R N I T U R E</small>
                </Link>

                <div className="login-form-container">
                    <p className="login-eyebrow">WELCOME BACK</p>
                    <h1>Sign in to your <em>account.</em></h1>

                    <p className="login-description">
                        Enter your details to continue your shopping experience.
                    </p>

                    <form onSubmit={handleLogin}>
                        <label htmlFor="email">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />

                        <label htmlFor="password">Password</label>

                        <div className="password-input">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label="Toggle password visibility"
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />}
                            </button>
                        </div>

                        <div className="forgot-password">
                            <Link to="/forgot-password" className="forgot-password-link">
                                Forgot Password?
                            </Link>
                        </div>

                        {error && (
                            <p className="login-error">{error}</p>
                        )}

                        {success && (
                            <p className="login-success">{success}</p>
                        )}

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={loading}
                        >
                            {loading ? "SIGNING IN..." : "SIGN IN"}
                            {!loading && <ArrowRight size={17} />}
                        </button>
                    </form>

                    <p className="register-prompt">
                        Don't have an account?{" "}
                        <Link to="/register">Create Account</Link>
                    </p>
                </div>

                <p className="login-footer">
                    © 2026 Sri Durga Furniture. All rights reserved.
                </p>
            </div>
        </div>
    );
}

export default Login;
