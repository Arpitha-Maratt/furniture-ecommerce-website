import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import api from "./api";
import "./Register.css";

function Register() {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleRegister = async (event) => {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            await api.post("/auth/register", formData);
            navigate("/login");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please check your details."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">
            <div className="register-image">
                <div className="register-image-content">
                    <p>THE ART OF BEAUTIFUL LIVING</p>
                    <h1>A home that tells your story.</h1>
                </div>
            </div>

            <div className="register-form-section">
                <Link to="/" className="register-brand">
                    SRI DURGA
                    <span>F U R N I T U R E</span>
                </Link>

                <div className="register-form-container">
                    <p className="register-eyebrow">JOIN OUR COMMUNITY</p>
                    <h2>Create your <em>account</em></h2>
                    <p className="register-description">
                        Create an account to discover beautiful furniture
                        and enjoy a personalized shopping experience.
                    </p>

                    {error && (
                        <div className="register-error">{error}</div>
                    )}

                    <form onSubmit={handleRegister}>
                        <div className="register-name-fields">
                            <input
                                type="text"
                                name="firstName"
                                placeholder="First name"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                            />

                            <input
                                type="text"
                                name="lastName"
                                placeholder="Last name"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <input
                            type="email"
                            name="email"
                            placeholder="Email address"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />

                        <input
                            type="tel"
                            name="phoneNumber"
                            placeholder="Phone number"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            required
                        />

                        <div className="register-password">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Create password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label="Toggle password visibility"
                            >
                                {showPassword ? <EyeOff /> : <Eye />}
                            </button>
                        </div>

                        <button
                            type="submit"
                            className="register-submit"
                            disabled={loading}
                        >
                            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
                            {!loading && <ArrowRight size={17} />}
                        </button>
                    </form>

                    <p className="register-login-link">
                        Already have an account?{" "}
                        <Link to="/login">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;