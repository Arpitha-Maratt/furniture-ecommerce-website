import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "./api";
import "./ForgotPassword.css";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setMessage("");
        setLoading(true);

        try {
            const response = await api.post("/auth/forgot-password", {
                email
            });

            setMessage(
                response.data.message || "Password reset instructions have been sent."
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to process your request. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="forgot-page">
            <div className="forgot-card">
                <Link to="/" className="forgot-brand">
                    SRI DURGA
                    <span>F U R N I T U R E</span>
                </Link>

                <p className="forgot-eyebrow">ACCOUNT RECOVERY</p>
                <h1>Forgot your <em>password?</em></h1>

                <p className="forgot-description">
                    Enter your registered email address. We'll help you
                    reset your password.
                </p>

                {error && <div className="forgot-error">{error}</div>}
                {message && <div className="forgot-success">{message}</div>}

                <form onSubmit={handleSubmit}>
                    <label htmlFor="forgot-email">Email address</label>

                    <input
                        id="forgot-email"
                        type="email"
                        placeholder="Enter your registered email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "PLEASE WAIT..." : "SEND RESET INSTRUCTIONS"}
                        {!loading && <ArrowRight size={17} />}
                    </button>
                </form>

                <Link to="/login" className="forgot-back">
                    Back to Login
                </Link>
            </div>
        </div>
    );
}

export default ForgotPassword;