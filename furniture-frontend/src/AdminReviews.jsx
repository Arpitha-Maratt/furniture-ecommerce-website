
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Star,
    Search,
    RefreshCw,
    Eye,
    Trash2,
    X,
    MessageSquare,
    UserRound,
    Package,
    CalendarDays,
    AlertTriangle
} from "lucide-react";
import api from "./api";
import "./AdminReviews.css";

function AdminReviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [ratingFilter, setRatingFilter] = useState("ALL");
    const [selectedReview, setSelectedReview] = useState(null);
    const [productDetails, setProductDetails] = useState(null);
    const [message, setMessage] = useState("");

    const fetchReviews = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/reviews/admin/all");
            setReviews(response.data || []);
        } catch (err) {
            console.error("Reviews error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load customer reviews."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    // Fetch product details when a review is selected
    useEffect(() => {
        let cancelled = false;

        const fetchProductDetails = async () => {
            if (!selectedReview?.productId) {
                setProductDetails(null);
                return;
            }

            setProductDetails(null);

            try {
                const response = await api.get(
                    `/products/${selectedReview.productId}`
                );

                if (!cancelled) {
                    setProductDetails(response.data);
                }
            } catch (err) {
                console.error("Error fetching product details:", err);

                if (!cancelled) {
                    setProductDetails(null);
                }
            }
        };

        fetchProductDetails();

        return () => {
            cancelled = true;
        };
    }, [selectedReview?.productId]);

    const formatDate = (date) => {
        if (!date) return "—";

        const parsedDate = new Date(date);

        return Number.isNaN(parsedDate.getTime())
            ? "—"
            : parsedDate.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });
    };

    const averageRating = reviews.length
        ? (
            reviews.reduce(
                (total, review) => total + Number(review.rating || 0),
                0
            ) / reviews.length
        ).toFixed(1)
        : "0.0";

    const filteredReviews = useMemo(() => {
        return reviews.filter((review) => {
            const customerName = review.userName || "";
            const comment = review.comment || "";

            const searchMatch =
                customerName.toLowerCase().includes(search.toLowerCase()) ||
                comment.toLowerCase().includes(search.toLowerCase()) ||
                String(review.productId || "").includes(search) ||
                String(review.id || "").includes(search);

            const ratingMatch =
                ratingFilter === "ALL" ||
                String(review.rating) === ratingFilter;

            return searchMatch && ratingMatch;
        });
    }, [reviews, search, ratingFilter]);

    const deleteReview = async (reviewId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this review? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            await api.delete(`/reviews/admin/${reviewId}`);

            setReviews((previousReviews) =>
                previousReviews.filter(
                    (review) => review.id !== reviewId
                )
            );

            setSelectedReview(null);
            setMessage("Review deleted successfully.");

            setTimeout(() => {
                setMessage("");
            }, 3000);

        } catch (err) {
            console.error("Delete review error:", err);

            setMessage(
                err.response?.data?.message ||
                "Unable to delete review."
            );

            setTimeout(() => {
                setMessage("");
            }, 3000);
        }
    };

    const renderStars = (rating) => {
        return (
            <div className="admin-review-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        size={15}
                        fill={star <= Number(rating) ? "currentColor" : "none"}
                    />
                ))}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="admin-reviews-loading">
                <RefreshCw className="admin-spinner" size={30} />
                <p>Loading customer reviews...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-reviews-error">
                <AlertTriangle size={35} />
                <h2>Reviews unavailable</h2>
                <p>{error}</p>
                <button onClick={fetchReviews}>
                    <RefreshCw size={16} />
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="admin-reviews-page">

            <div className="admin-reviews-header">
                <div>
                    <Link
                        to="/admin/dashboard"
                        className="admin-reviews-back"
                    >
                        <ArrowLeft size={17} />
                        Back to Dashboard
                    </Link>

                    <p className="admin-reviews-eyebrow">
                        SRI DURGA FURNITURE
                    </p>

                    <h1>Customer Reviews</h1>

                    <p>
                        Manage and monitor customer feedback and ratings.
                    </p>
                </div>

                <button
                    className="admin-reviews-refresh"
                    onClick={fetchReviews}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {message && (
                <div className="admin-reviews-message">
                    {message}
                </div>
            )}

            <div className="admin-reviews-stats">

                <div className="admin-review-stat-card">
                    <div className="admin-review-stat-icon">
                        <MessageSquare size={22} />
                    </div>
                    <p>Total Reviews</p>
                    <h2>{reviews.length}</h2>
                </div>

                <div className="admin-review-stat-card">
                    <div className="admin-review-stat-icon">
                        <Star size={22} />
                    </div>
                    <p>Average Rating</p>
                    <h2>{averageRating} / 5</h2>
                </div>

                <div className="admin-review-stat-card">
                    <div className="admin-review-stat-icon">
                        <UserRound size={22} />
                    </div>
                    <p>Five Star Reviews</p>
                    <h2>
                        {reviews.filter(
                            (review) => Number(review.rating) === 5
                        ).length}
                    </h2>
                </div>

                <div className="admin-review-stat-card">
                    <div className="admin-review-stat-icon">
                        <Star size={22} />
                    </div>
                    <p>Low Ratings</p>
                    <h2>
                        {reviews.filter(
                            (review) => Number(review.rating) <= 2
                        ).length}
                    </h2>
                </div>

            </div>

            <div className="admin-reviews-toolbar">

                <div className="admin-reviews-search">
                    <Search size={19} />
                    <input
                        type="text"
                        placeholder="Search customer, comment, product ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={ratingFilter}
                    onChange={(e) => setRatingFilter(e.target.value)}
                >
                    <option value="ALL">All Ratings</option>
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                </select>

            </div>

            <div className="admin-reviews-table-wrapper">
                <table className="admin-reviews-table">
                    <thead>
                    <tr>
                        <th>Review</th>
                        <th>Customer</th>
                        <th>Product ID</th>
                        <th>Rating</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                    </thead>

                    <tbody>
                    {filteredReviews.map((review) => (
                        <tr key={review.id}>

                            <td>
                                <div className="admin-review-comment">
                                    {review.comment || "No comment provided"}
                                </div>
                            </td>

                            <td>
                                <div className="admin-review-customer">
                                    <UserRound size={17} />
                                    <span>
                                            {review.userName || "Unknown"}
                                        </span>
                                </div>
                            </td>

                            <td>
                                    <span className="admin-review-product-id">
                                        #{review.productId}
                                    </span>
                            </td>

                            <td>
                                <div className="admin-review-rating">
                                    {renderStars(review.rating)}
                                    <span>{review.rating}/5</span>
                                </div>
                            </td>

                            <td>
                                {formatDate(review.createdAt)}
                            </td>

                            <td>
                                <div className="admin-review-actions">
                                    <button
                                        className="admin-review-view"
                                        title="View review"
                                        onClick={() =>
                                            setSelectedReview(review)
                                        }
                                    >
                                        <Eye size={17} />
                                    </button>

                                    <button
                                        className="admin-review-delete"
                                        title="Delete review"
                                        onClick={() =>
                                            deleteReview(review.id)
                                        }
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                            </td>

                        </tr>
                    ))}

                    {filteredReviews.length === 0 && (
                        <tr>
                            <td colSpan="6">
                                <div className="admin-reviews-empty">
                                    <MessageSquare size={30} />
                                    <p>No reviews found.</p>
                                </div>
                            </td>
                        </tr>
                    )}

                    </tbody>
                </table>
            </div>

            {selectedReview && (
                <div
                    className="admin-review-modal-overlay"
                    onClick={() => setSelectedReview(null)}
                >
                    <div
                        className="admin-review-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="admin-review-modal-header">
                            <div>
                                <p>REVIEW DETAILS</p>
                                <h2>Customer Feedback</h2>
                            </div>

                            <button
                                onClick={() => setSelectedReview(null)}
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="admin-review-modal-body">

                            <div className="admin-review-detail">
                                <UserRound size={19} />
                                <div>
                                    <span>Customer</span>
                                    <strong>
                                        {selectedReview.userName || "Unknown"}
                                    </strong>
                                </div>
                            </div>

                            {/* Product Image and Name */}
                            <div className="admin-review-detail">
                                <Package size={19} />

                                <div style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "12px"
                                }}>
                                    {(() => {
                                        const productImage =
                                            productDetails?.images?.find(
                                                (image) => image.primaryImage
                                            )?.imageUrl ||
                                            productDetails?.images?.[0]?.imageUrl;

                                        return productImage ? (
                                            <img
                                                src={productImage}
                                                alt={productDetails?.name || "Product"}
                                                style={{
                                                    width: "65px",
                                                    height: "65px",
                                                    objectFit: "cover",
                                                    borderRadius: "6px",
                                                    background: "#f3eee8"
                                                }}
                                            />
                                        ) : (
                                            <div style={{
                                                width: "65px",
                                                height: "65px",
                                                background: "#f3eee8",
                                                borderRadius: "6px",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center"
                                            }}>
                                                <Package size={22} />
                                            </div>
                                        );
                                    })()}

                                    <div>
                                        <span>Product</span>
                                        <strong>
                                            {productDetails?.name || "Loading product..."}
                                        </strong>
                                        <small style={{
                                            display: "block",
                                            color: "#999",
                                            marginTop: "5px"
                                        }}>
                                            Product ID: #{selectedReview.productId}
                                        </small>
                                    </div>
                                </div>
                            </div>

                            <div className="admin-review-detail">
                                <CalendarDays size={19} />
                                <div>
                                    <span>Review Date</span>
                                    <strong>
                                        {formatDate(selectedReview.createdAt)}
                                    </strong>
                                </div>
                            </div>

                            <div className="admin-review-detail">
                                <Star size={19} />
                                <div>
                                    <span>Rating</span>
                                    <div className="admin-review-modal-rating">
                                        {renderStars(selectedReview.rating)}
                                        <strong>
                                            {selectedReview.rating}/5
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            <div className="admin-review-full-comment">
                                <span>Customer Comment</span>
                                <p>
                                    {selectedReview.comment ||
                                        "No comment provided."}
                                </p>
                            </div>

                            {selectedReview.updatedAt && (
                                <p className="admin-review-updated">
                                    Last updated:{" "}
                                    {formatDate(selectedReview.updatedAt)}
                                </p>
                            )}

                        </div>

                        <div className="admin-review-modal-footer">
                            <button
                                className="admin-review-modal-close"
                                onClick={() => setSelectedReview(null)}
                            >
                                Close
                            </button>

                            <button
                                className="admin-review-modal-delete"
                                onClick={() =>
                                    deleteReview(selectedReview.id)
                                }
                            >
                                <Trash2 size={16} />
                                Delete Review
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}

export default AdminReviews;
