
import { useEffect, useState } from "react";
import { UserRound, Mail, Phone, ShieldCheck, Save } from "lucide-react";
import api from "./api";
import "./MyProfile.css";

function MyProfile() {
    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        phoneNumber: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get("/users/profile");

                setProfile(response.data);
                setForm({
                    firstName: response.data.firstName || "",
                    lastName: response.data.lastName || "",
                    phoneNumber: response.data.phoneNumber || ""
                });
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setMessage("");

        if (!/^[0-9]{10}$/.test(form.phoneNumber)) {
            setError("Phone number must contain exactly 10 digits.");
            return;
        }

        setSaving(true);

        try {
            const response = await api.put("/users/profile", form);

            setProfile(response.data);
            setForm({
                firstName: response.data.firstName || "",
                lastName: response.data.lastName || "",
                phoneNumber: response.data.phoneNumber || ""
            });

            const savedUser = JSON.parse(
                localStorage.getItem("user") || "{}"
            );

            localStorage.setItem(
                "user",
                JSON.stringify({
                    ...savedUser,
                    firstName: response.data.firstName,
                    lastName: response.data.lastName,
                    email: response.data.email,
                    phoneNumber: response.data.phoneNumber
                })
            );

            setMessage("Your profile has been updated successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update your profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="my-profile-message">
                Loading your profile...
            </div>
        );
    }

    if (error && !profile) {
        return (
            <div className="my-profile-message">
                {error}
            </div>
        );
    }

    return (
        <main className="my-profile-page">
            <div className="my-profile-header">
                <span>YOUR ACCOUNT</span>
                <h1>My Profile</h1>
                <p>Manage your personal information.</p>
            </div>

            <section className="my-profile-card">
                <div className="my-profile-avatar">
                    <UserRound size={38} />
                </div>

                <h2>
                    {profile?.firstName} {profile?.lastName}
                </h2>
                <p>{profile?.email}</p>

                <form onSubmit={handleSubmit}>
                    <div className="my-profile-form-grid">
                        <div className="my-profile-field">
                            <label htmlFor="firstName">First Name</label>
                            <input
                                id="firstName"
                                name="firstName"
                                type="text"
                                value={form.firstName}
                                onChange={handleChange}
                                maxLength={50}
                                required
                            />
                        </div>

                        <div className="my-profile-field">
                            <label htmlFor="lastName">Last Name</label>
                            <input
                                id="lastName"
                                name="lastName"
                                type="text"
                                value={form.lastName}
                                onChange={handleChange}
                                maxLength={50}
                                required
                            />
                        </div>

                        <div className="my-profile-field">
                            <label>Email Address</label>
                            <div className="my-profile-readonly">
                                <Mail size={17} />
                                <span>{profile?.email}</span>
                            </div>
                        </div>

                        <div className="my-profile-field">
                            <label htmlFor="phoneNumber">Phone Number</label>
                            <div className="my-profile-input-icon">
                                <Phone size={17} />
                                <input
                                    id="phoneNumber"
                                    name="phoneNumber"
                                    type="tel"
                                    value={form.phoneNumber}
                                    onChange={handleChange}
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="my-profile-account-info">
                        <div>
                            <ShieldCheck size={18} />
                            <span>Account Role</span>
                            <strong>{profile?.role}</strong>
                        </div>

                        <div>
                            <span>Account Status</span>
                            <strong>
                                {profile?.active ? "Active" : "Inactive"}
                            </strong>
                        </div>
                    </div>

                    {error && (
                        <p className="my-profile-error">{error}</p>
                    )}

                    {message && (
                        <p className="my-profile-success">{message}</p>
                    )}

                    <button
                        type="submit"
                        className="my-profile-save"
                        disabled={saving}
                    >
                        <Save size={17} />
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </form>
            </section>
        </main>
    );
}

export default MyProfile;
