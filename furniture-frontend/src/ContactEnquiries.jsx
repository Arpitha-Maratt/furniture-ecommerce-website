
import { useEffect, useState } from "react";
import {
    MessageSquare,
    Mail,
    CalendarDays,
    RefreshCw,
    ArrowLeft,
    UserRound,
    Inbox,
    AlertCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "./api";
import "./ContactEnquiries.css";

function ContactEnquiries() {
    const [enquiries, setEnquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchEnquiries = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/contact");
            setEnquiries(response.data || []);

        } catch (err) {
            console.error("Contact enquiries error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load customer enquiries. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEnquiries();
    }, []);

    const formatDate = (date) => {
        if (!date) return "—";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "—";
        }

        return parsedDate.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const handleReply = (enquiry) => {
        const subject = `Re: ${enquiry.subject}`;

        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
            enquiry.email
        )}&su=${encodeURIComponent(subject)}`;

        window.open(gmailUrl, "_blank", "noopener,noreferrer");
    };

    return (
        <div className="contact-enquiries-page">

            <div className="contact-enquiries-header">

                <div>
                    <Link
                        to="/admin/dashboard"
                        className="contact-back-link"
                    >
                        <ArrowLeft size={17} />
                        Back to Dashboard
                    </Link>

                    <p className="contact-admin-eyebrow">
                        SRI DURGA FURNITURE
                    </p>

                    <h1>Contact Enquiries</h1>

                    <p>
                        Manage messages and questions received from your customers.
                    </p>
                </div>

                <div className="contact-header-actions">
                    <button
                        className="contact-refresh-button"
                        onClick={fetchEnquiries}
                        disabled={loading}
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "contact-refresh-spinner" : ""}
                        />
                        Refresh
                    </button>
                </div>

            </div>

            <div className="contact-enquiries-summary">

                <div className="contact-summary-icon">
                    <MessageSquare size={24} />
                </div>

                <div>
                    <span>Total Enquiries</span>
                    <h2>{enquiries.length}</h2>
                </div>

            </div>

            {loading ? (

                <div className="contact-enquiries-loading">
                    <RefreshCw className="contact-refresh-spinner" size={30} />
                    <p>Loading customer enquiries...</p>
                </div>

            ) : error ? (

                <div className="contact-enquiries-error">
                    <AlertCircle size={32} />
                    <h2>Unable to load enquiries</h2>
                    <p>{error}</p>

                    <button onClick={fetchEnquiries}>
                        Try Again
                    </button>
                </div>

            ) : enquiries.length === 0 ? (

                <div className="contact-enquiries-empty">
                    <Inbox size={45} />
                    <h2>No enquiries yet</h2>
                    <p>
                        Customer messages submitted through your website
                        will appear here.
                    </p>
                </div>

            ) : (

                <div className="contact-enquiries-list">

                    {enquiries.map((enquiry) => (

                        <div
                            className="contact-enquiry-card"
                            key={enquiry.id}
                        >

                            <div className="contact-enquiry-top">

                                <div className="contact-enquiry-subject">
                                    <div className="contact-enquiry-icon">
                                        <MessageSquare size={19} />
                                    </div>

                                    <div>
                                        <h3>{enquiry.subject}</h3>
                                        <span>
                                            Enquiry #{enquiry.id}
                                        </span>
                                    </div>
                                </div>

                                <div className="contact-enquiry-date">
                                    <CalendarDays size={15} />
                                    {formatDate(enquiry.createdAt)}
                                </div>

                            </div>

                            <div className="contact-enquiry-customer">

                                <div className="contact-customer-detail">
                                    <UserRound size={17} />
                                    <span>{enquiry.name}</span>
                                </div>

                                <div className="contact-customer-detail">
                                    <Mail size={17} />
                                    <span>{enquiry.email}</span>
                                </div>

                            </div>

                            <div className="contact-enquiry-message">
                                <span>Customer Message</span>
                                <p>{enquiry.message}</p>
                            </div>

                            <div className="contact-enquiry-footer">

                                <span className="contact-enquiry-label">
                                    Customer enquiry
                                </span>

                                <button
                                    className="contact-reply-button"
                                    onClick={() => handleReply(enquiry)}
                                >
                                    <Mail size={16} />
                                    Reply to Customer
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default ContactEnquiries;
