
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    ShoppingBag,
    Star,
    Pencil,
    Trash2,
    Send,
    X,
    ChevronLeft,
    ChevronRight,
    ZoomIn,
    ArrowRight
} from "lucide-react";
import api from "./api";
import "./ProductDetails.css";

function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [recommendedProducts, setRecommendedProducts] = useState([]);
    const [recommendationsLoading, setRecommendationsLoading] = useState(true);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [addingToCart, setAddingToCart] = useState(false);
    const [cartMessage, setCartMessage] = useState("");

    const [reviews, setReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [reviewError, setReviewError] = useState("");
    const [reviewMessage, setReviewMessage] = useState("");

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [editingReviewId, setEditingReviewId] = useState(null);
    const [submittingReview, setSubmittingReview] = useState(false);

    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [imageZoomOpen, setImageZoomOpen] = useState(false);

    const currentUser = JSON.parse(
        localStorage.getItem("user") || "null"
    );

    const isLoggedIn = Boolean(localStorage.getItem("token"));

    // Fetch recommended products from the same category

    const fetchRecommendedProducts = async (currentProduct) => {
        try {
            setRecommendationsLoading(true);

            const response = await api.get("/products");

            const allProducts = Array.isArray(response.data)
                ? response.data
                : [];

            const otherProducts = allProducts.filter(
                (item) => Number(item.id) !== Number(currentProduct.id)
            );

            const sameCategoryProducts = otherProducts.filter(
                (item) =>
                    item.category?.trim().toLowerCase() ===
                    currentProduct.category?.trim().toLowerCase()
            );

            const otherCategoryProducts = otherProducts.filter(
                (item) =>
                    item.category?.trim().toLowerCase() !==
                    currentProduct.category?.trim().toLowerCase()
            );

            const recommendations = [
                ...sameCategoryProducts,
                ...otherCategoryProducts
            ].slice(0, 4);

            setRecommendedProducts(recommendations);

        } catch (error) {
            console.error("Error fetching recommended products:", error);
            setRecommendedProducts([]);
        } finally {
            setRecommendationsLoading(false);
        }
    };

    // Fetch product and save it to Recently Viewed Products
    const fetchProduct = async () => {
        try {
            const response = await api.get(`/products/${id}`);

            const productData = response.data;

            setProduct(productData);
            setSelectedImageIndex(0);
            setImageZoomOpen(false);

            // Fetch recommended products
            fetchRecommendedProducts(productData);

            // Save recently viewed product
            try {
                const savedProducts = JSON.parse(
                    localStorage.getItem("recentlyViewedProducts") || "[]"
                );

                const existingProducts = Array.isArray(savedProducts)
                    ? savedProducts
                    : [];

                const recentlyViewedProduct = {
                    id: productData.id,
                    name: productData.name,
                    category: productData.category,
                    price: productData.price,
                    images: productData.images || []
                };

                const updatedProducts = [
                    recentlyViewedProduct,
                    ...existingProducts.filter(
                        (item) => Number(item.id) !== Number(productData.id)
                    )
                ].slice(0, 6);

                localStorage.setItem(
                    "recentlyViewedProducts",
                    JSON.stringify(updatedProducts)
                );

            } catch (storageError) {
                console.error(
                    "Unable to save recently viewed product:",
                    storageError
                );
            }

        } catch (err) {
            console.error("Error fetching product:", err);
            setError("Unable to load product details.");
        } finally {
            setLoading(false);
        }
    };

    const fetchReviews = async () => {
        try {
            setReviewsLoading(true);
            setReviewError("");

            const response = await api.get(`/reviews/products/${id}`);
            setReviews(response.data);
        } catch (err) {
            setReviewError("Unable to load customer reviews.");
        } finally {
            setReviewsLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        setError("");
        setReviewsLoading(true);
        setRecommendedProducts([]);
        setRecommendationsLoading(true);

        fetchProduct();
        fetchReviews();
    }, [id]);

    const handleAddToCart = async () => {
        if (!isLoggedIn) {
            navigate("/login");
            return;
        }

        try {
            setAddingToCart(true);
            setCartMessage("");

            await api.post("/cart/items", {
                productId: product.id,
                quantity: 1
            });

            setCartMessage("Product added to your cart successfully!");

            window.dispatchEvent(new Event("cartUpdated"));
        } catch (error) {
            setCartMessage(
                error.response?.data?.message ||
                "Unable to add product to cart."
            );
        } finally {
            setAddingToCart(false);
        }
    };

    const handleReviewSubmit = async (event) => {
        event.preventDefault();

        if (!isLoggedIn) {
            navigate("/login");
            return;
        }

        try {
            setSubmittingReview(true);
            setReviewError("");
            setReviewMessage("");

            const requestData = {
                rating,
                comment: comment.trim()
            };

            if (editingReviewId) {
                await api.put(
                    `/reviews/${editingReviewId}`,
                    requestData
                );

                setReviewMessage("Your review has been updated!");
            } else {
                await api.post("/reviews", {
                    productId: Number(id),
                    ...requestData
                });

                setReviewMessage("Your review has been submitted!");
            }

            setRating(5);
            setComment("");
            setEditingReviewId(null);

            await fetchReviews();
        } catch (err) {
            setReviewError(
                err.response?.data?.message ||
                "Unable to submit your review. You may need to purchase and receive this product before reviewing it."
            );
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleEditReview = (review) => {
        setEditingReviewId(review.id);
        setRating(review.rating);
        setComment(review.comment || "");
        setReviewMessage("");
        setReviewError("");

        document.getElementById("customer-review-form")?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    };

    const handleCancelEdit = () => {
        setEditingReviewId(null);
        setRating(5);
        setComment("");
        setReviewError("");
        setReviewMessage("");
    };

    const handleDeleteReview = async (reviewId) => {
        if (!window.confirm("Are you sure you want to delete this review?")) {
            return;
        }

        try {
            setReviewError("");
            setReviewMessage("");

            await api.delete(`/reviews/${reviewId}`);

            setReviewMessage("Your review has been deleted.");

            await fetchReviews();
        } catch (err) {
            setReviewError(
                err.response?.data?.message ||
                "Unable to delete your review."
            );
        }
    };

    const formatDate = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    const averageRating = reviews.length
        ? reviews.reduce(
        (total, review) => total + review.rating,
        0
    ) / reviews.length
        : 0;

    if (loading) {
        return <p>Loading product details...</p>;
    }

    if (error || !product) {
        return (
            <div>
                <p>{error || "Product not found."}</p>
                <Link to="/">Back to Home</Link>
            </div>
        );
    }

    // PRODUCT IMAGE GALLERY

    const image =
        product.images?.find((item) => item.primaryImage)?.imageUrl ||
        product.images?.[0]?.imageUrl;

    const productImages = [...(product.images || [])].sort((a, b) => {
        if (Boolean(a.primaryImage) !== Boolean(b.primaryImage)) {
            return (
                Number(Boolean(b.primaryImage)) -
                Number(Boolean(a.primaryImage))
            );
        }

        return (a.displayOrder || 0) - (b.displayOrder || 0);
    });

    const displayImages = productImages.length > 0
        ? productImages
        : image
            ? [{ imageUrl: image, primaryImage: true }]
            : [];

    const selectedImage = displayImages[selectedImageIndex]?.imageUrl;

    const showPreviousImage = () => {
        setSelectedImageIndex((previous) =>
            previous === 0
                ? displayImages.length - 1
                : previous - 1
        );
    };

    const showNextImage = () => {
        setSelectedImageIndex((previous) =>
            previous === displayImages.length - 1
                ? 0
                : previous + 1
        );
    };

    return (
        <div className="product-details-page">

            <Link to="/" className="back-link">
                <ArrowLeft size={18} />
                Back to Shop
            </Link>

            <div className="product-details-container">

                {/* PRODUCT IMAGE GALLERY */}

                <div className="product-gallery">

                    <div className="product-details-image">

                        {selectedImage ? (
                            <>
                                <img
                                    src={selectedImage}
                                    alt={product.name}
                                    onClick={() => setImageZoomOpen(true)}
                                />

                                <button
                                    type="button"
                                    className="product-image-zoom-button"
                                    onClick={() => setImageZoomOpen(true)}
                                    aria-label="Zoom product image"
                                >
                                    <ZoomIn size={20} />
                                </button>

                                {displayImages.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            className="product-image-arrow previous"
                                            onClick={showPreviousImage}
                                            aria-label="Previous image"
                                        >
                                            <ChevronLeft size={24} />
                                        </button>

                                        <button
                                            type="button"
                                            className="product-image-arrow next"
                                            onClick={showNextImage}
                                            aria-label="Next image"
                                        >
                                            <ChevronRight size={24} />
                                        </button>
                                    </>
                                )}
                            </>
                        ) : (
                            <div>No product image available</div>
                        )}

                    </div>

                    {/* IMAGE THUMBNAILS */}

                    {displayImages.length > 1 && (
                        <div className="product-image-thumbnails">

                            {displayImages.map((item, index) => (
                                <button
                                    type="button"
                                    key={item.id || index}
                                    className={`product-thumbnail ${
                                        selectedImageIndex === index
                                            ? "active"
                                            : ""
                                    }`}
                                    onClick={() => setSelectedImageIndex(index)}
                                    aria-label={`View product image ${index + 1}`}
                                >
                                    <img
                                        src={item.imageUrl}
                                        alt={`${product.name} view ${index + 1}`}
                                    />
                                </button>
                            ))}

                        </div>
                    )}

                </div>

                {/* PRODUCT IMAGE LIGHTBOX */}

                {imageZoomOpen && selectedImage && (
                    <div
                        className="product-image-lightbox"
                        onClick={() => setImageZoomOpen(false)}
                    >

                        <button
                            type="button"
                            className="product-lightbox-close"
                            onClick={() => setImageZoomOpen(false)}
                            aria-label="Close image"
                        >
                            <X size={28} />
                        </button>

                        {displayImages.length > 1 && (
                            <button
                                type="button"
                                className="product-lightbox-arrow previous"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    showPreviousImage();
                                }}
                                aria-label="Previous image"
                            >
                                <ChevronLeft size={32} />
                            </button>
                        )}

                        <img
                            src={selectedImage}
                            alt={product.name}
                            onClick={(event) => event.stopPropagation()}
                        />

                        {displayImages.length > 1 && (
                            <button
                                type="button"
                                className="product-lightbox-arrow next"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    showNextImage();
                                }}
                                aria-label="Next image"
                            >
                                <ChevronRight size={32} />
                            </button>
                        )}

                    </div>
                )}

                {/* PRODUCT INFORMATION */}

                <div className="product-details-info">

                    <p>{product.category}</p>

                    <h1>{product.name}</h1>

                    <h2>
                        ₹{Number(product.price).toLocaleString("en-IN")}
                    </h2>

                    {product.originalPrice > product.price && (
                        <p>
                            <s>
                                ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                            </s>
                        </p>
                    )}

                    <p>{product.description}</p>

                    <div className="product-specifications">
                        <p>
                            <strong>Brand:</strong> {product.brand}
                        </p>

                        <p>
                            <strong>Material:</strong> {product.material}
                        </p>

                        <p>
                            <strong>Colour:</strong> {product.color}
                        </p>

                        <p>
                            <strong>Stock:</strong> {product.stock}
                        </p>

                        <p>
                            <strong>Warranty:</strong> {product.warrantyMonths} months
                        </p>

                        <p>
                            <strong>Dimensions:</strong>{" "}
                            {product.width} × {product.height} × {product.depth}
                        </p>
                    </div>

                    <button
                        className="add-to-cart-button"
                        onClick={handleAddToCart}
                        disabled={product.stock <= 0 || addingToCart}
                    >
                        <ShoppingBag size={18} />

                        {product.stock <= 0
                            ? "OUT OF STOCK"
                            : addingToCart
                                ? "ADDING..."
                                : "ADD TO CART"}
                    </button>

                    {cartMessage && (
                        <p className="cart-message">
                            {cartMessage}
                        </p>
                    )}

                </div>

            </div>

            {/* YOU MAY ALSO LIKE */}

            <section className="recommended-products-section">

                <div className="recommended-products-heading">
                    <span>CURATED FOR YOU</span>

                    <h2>
                        You may also <em>like.</em>
                    </h2>

                    <p>
                        Discover more pieces that complement your style.
                    </p>
                </div>

                {recommendationsLoading ? (
                    <p>Finding products for you...</p>
                ) : recommendedProducts.length > 0 ? (

                    <div className="recommended-products-grid">

                        {recommendedProducts.map((item) => {

                            const recommendedImage =
                                item.images?.find(
                                    (image) => image.primaryImage
                                )?.imageUrl ||
                                item.images?.[0]?.imageUrl ||
                                item.images?.[0]?.url ||
                                "";

                            return (
                                <article
                                    className="recommended-product-card"
                                    key={item.id}
                                >

                                    <Link
                                        to={`/products/${item.id}`}
                                        className="recommended-product-image"
                                    >
                                        {recommendedImage ? (
                                            <img
                                                src={recommendedImage}
                                                alt={item.name}
                                            />
                                        ) : (
                                            <div className="recommended-no-image">
                                                Image unavailable
                                            </div>
                                        )}
                                    </Link>

                                    <p>{item.category}</p>

                                    <h3>{item.name}</h3>

                                    <div className="recommended-product-bottom">

                                        <strong>
                                            ₹{Number(item.price).toLocaleString("en-IN")}
                                        </strong>

                                        <Link
                                            to={`/products/${item.id}`}
                                            aria-label={`View ${item.name}`}
                                        >
                                            <ArrowRight size={18} />
                                        </Link>

                                    </div>

                                </article>
                            );
                        })}

                    </div>

                ) : (
                    <p className="no-recommendations">
                        More products are coming soon. Explore our collections!
                    </p>
                )}

            </section>

            {/* CUSTOMER REVIEWS */}

            <section className="customer-reviews-section">

                <div className="customer-reviews-heading">

                    <span>WHAT CUSTOMERS SAY</span>

                    <h2>Customer Reviews</h2>

                    <div className="reviews-overview">

                        <div className="average-rating">

                            <strong>{averageRating.toFixed(1)}</strong>

                            <div>

                                <div className="review-stars">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            size={17}
                                            fill={
                                                star <= Math.round(averageRating)
                                                    ? "#bd995f"
                                                    : "none"
                                            }
                                            color="#bd995f"
                                        />
                                    ))}
                                </div>

                                <span>
                                    {reviews.length} customer reviews
                                </span>

                            </div>

                        </div>

                    </div>

                </div>

                {/* WRITE OR EDIT REVIEW */}

                {isLoggedIn && (
                    <form
                        id="customer-review-form"
                        className="customer-review-form"
                        onSubmit={handleReviewSubmit}
                    >

                        <h3>
                            {editingReviewId
                                ? "Edit Your Review"
                                : "Write a Review"}
                        </h3>

                        <label>Your Rating</label>

                        <div className="review-rating-input">

                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    aria-label={`Rate ${star} stars`}
                                >
                                    <Star
                                        size={27}
                                        fill={
                                            star <= rating
                                                ? "#bd995f"
                                                : "none"
                                        }
                                        color="#bd995f"
                                    />
                                </button>
                            ))}

                        </div>

                        <label htmlFor="reviewComment">
                            Your Experience
                        </label>

                        <textarea
                            id="reviewComment"
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            placeholder="Share your experience with this product..."
                            maxLength={1000}
                            rows={4}
                        />

                        <span className="review-character-count">
                            {comment.length}/1000 characters
                        </span>

                        <div className="review-form-actions">

                            <button
                                type="submit"
                                className="submit-review-button"
                                disabled={submittingReview}
                            >
                                <Send size={16} />

                                {submittingReview
                                    ? "Submitting..."
                                    : editingReviewId
                                        ? "Update Review"
                                        : "Submit Review"}
                            </button>

                            {editingReviewId && (
                                <button
                                    type="button"
                                    className="cancel-review-button"
                                    onClick={handleCancelEdit}
                                >
                                    <X size={16} />
                                    Cancel
                                </button>
                            )}

                        </div>

                    </form>
                )}

                {!isLoggedIn && (
                    <p className="review-login-message">
                        <Link to="/login">Login</Link> to write a review.
                    </p>
                )}

                {reviewError && (
                    <p className="review-error">
                        {reviewError}
                    </p>
                )}

                {reviewMessage && (
                    <p className="review-success">
                        {reviewMessage}
                    </p>
                )}

                {/* REVIEW LIST */}

                <div className="customer-reviews-list">

                    {reviewsLoading ? (
                        <p>Loading reviews...</p>
                    ) : reviews.length === 0 ? (
                        <div className="no-reviews-message">
                            <Star size={35} />
                            <h3>No reviews yet</h3>
                            <p>Be the first to share your experience!</p>
                        </div>
                    ) : (
                        reviews.map((review) => {

                            const isOwner =
                                currentUser &&
                                Number(currentUser.id) === Number(review.userId);

                            return (
                                <article
                                    className="customer-review-card"
                                    key={review.id}
                                >

                                    <div className="customer-review-top">

                                        <div className="reviewer-avatar">
                                            {review.userName?.charAt(0)?.toUpperCase() || "C"}
                                        </div>

                                        <div className="reviewer-info">
                                            <h4>{review.userName}</h4>
                                            <span>
                                                {formatDate(review.createdAt)}
                                            </span>
                                        </div>

                                        <div className="review-stars">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Star
                                                    key={star}
                                                    size={15}
                                                    fill={
                                                        star <= review.rating
                                                            ? "#bd995f"
                                                            : "none"
                                                    }
                                                    color="#bd995f"
                                                />
                                            ))}
                                        </div>

                                    </div>

                                    <p className="customer-review-comment">
                                        {review.comment || "No written comment."}
                                    </p>

                                    {review.updatedAt &&
                                        review.createdAt !== review.updatedAt && (
                                            <span className="review-edited-label">
                                                Edited
                                            </span>
                                        )}

                                    {isOwner && (
                                        <div className="review-owner-actions">

                                            <button
                                                onClick={() => handleEditReview(review)}
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => handleDeleteReview(review.id)}
                                            >
                                                <Trash2 size={14} />
                                                Delete
                                            </button>

                                        </div>
                                    )}

                                </article>
                            );
                        })
                    )}

                </div>

            </section>

        </div>
    );
}

export default ProductDetails;
