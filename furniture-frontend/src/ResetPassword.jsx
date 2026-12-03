import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import api from "./api";
import "./ResetPassword.css";

function ResetPassword() {
    const [token, setToken] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/auth/reset-password", {
                token,
                newPassword
            });

            setSuccess(
                response.data.message || "Password reset successfully!"
            );

            setTimeout(() => navigate("/login"), 2000);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Password reset failed. Please check your token."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="reset-page">
            <div className="reset-card">
                <Link to="/" className="reset-brand">
                    SRI DURGA
                    <span>F U R N I T U R E</span>
                </Link>

                <p className="reset-eyebrow">SECURE YOUR ACCOUNT</p>
                <h1>Reset your <em>password</em></h1>

                <p className="reset-description">
                    Enter the reset token you received and choose a new password.
                </p>

                {error && <div className="reset-error">{error}</div>}
                {success && <div className="reset-success">{success}</div>}

                <form onSubmit={handleSubmit}>
                    <label htmlFor="reset-token">Reset token</label>
                    <input
                        id="reset-token"
                        type="text"
                        placeholder="Enter your reset token"
                        value={token}
                        onChange={(event) => setToken(event.target.value)}
                        required
                    />

                    <label htmlFor="new-password">New password</label>
                    <div className="reset-password">
                        <input
                            id="new-password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter new password"
                            value={newPassword}
                            onChange={(event) => setNewPassword(event.target.value)}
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

                    <label htmlFor="confirm-password">Confirm password</label>
                    <input
                        id="confirm-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        required
                    />

                    <button
                        type="submit"
                        className="reset-submit"
                        disabled={loading}
                    >
                        {loading ? "RESETTING..." : "RESET PASSWORD"}
                        {!loading && <ArrowRight size={17} />}
                    </button>
                </form>

                <Link to="/login" className="reset-back">
                    Back to Login
                </Link>
            </div>
        </div>
    );
}

export default ResetPassword;