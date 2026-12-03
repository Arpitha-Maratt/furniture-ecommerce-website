
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import api from "./api";
import "./Wishlist.css";

function Wishlist() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const fetchWishlist = async () => {
        try {
            const response = await api.get("/wishlist");
            setItems(response.data);
            setError("");
        } catch (err) {
            setError("Unable to load your wishlist. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        fetchWishlist();
    }, []);

    const removeItem = async (productId) => {
        try {
            await api.delete(`/wishlist/${productId}`);
            setItems((previousItems) =>
                previousItems.filter((item) => item.productId !== productId)
            );
            setMessage("Item removed from your wishlist.");
        } catch (err) {
            setError("Unable to remove this item.");
        }
    };

    const addToCart = async (productId) => {
        try {
            await api.post("/cart/items", {
                productId,
                quantity: 1
            });

            setMessage("Product added to your cart successfully!");

// Update the header cart count instantly
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (err) {
            console.error("Wishlist add-to-cart error:", err.response || err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to add this product to your cart."
            );
        }
    };

    if (loading) {
        return <div className="wishlist-loading">Loading your wishlist...</div>;
    }

    return (
        <div className="wishlist-page">
            <div className="wishlist-heading">
                <span className="wishlist-eyebrow">YOUR COLLECTION</span>
                <h1>My Wishlist</h1>
                <p>Your favourite pieces, all in one place.</p>
            </div>

            {message && <p className="wishlist-message">{message}</p>}
            {error && <p className="wishlist-error">{error}</p>}

            {items.length === 0 ? (
                <div className="wishlist-empty">
                    <Heart size={42} strokeWidth={1.2} />
                    <h2>Your wishlist is waiting</h2>
                    <p>Save the furniture pieces you love and find them here.</p>
                    <Link to="/" className="wishlist-shop-button">
                        Explore Furniture
                    </Link>
                </div>
            ) : (
                <div className="wishlist-grid">
                    {items.map((item) => (
                        <div className="wishlist-card" key={item.id}>
                            <Link to={`/products/${item.productId}`}>
                                <div className="wishlist-image">
                                    {item.productImage ? (
                                        <img
                                            src={item.productImage}
                                            alt={item.productName}
                                        />
                                    ) : (
                                        <div className="wishlist-no-image">
                                            <ShoppingBag size={32} />
                                        </div>
                                    )}
                                </div>
                            </Link>

                            <div className="wishlist-card-details">
                                <h3>{item.productName}</h3>
                                <p className="wishlist-price">
                                    ₹{Number(item.price || 0).toLocaleString("en-IN")}
                                </p>

                                <button
                                    className="wishlist-cart-button"
                                    onClick={() => addToCart(item.productId)}
                                >
                                    <ShoppingBag size={16} />
                                    Add to Bag
                                </button>

                                <button
                                    className="wishlist-remove-button"
                                    onClick={() => removeItem(item.productId)}
                                >
                                    <Trash2 size={15} />
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Wishlist;
