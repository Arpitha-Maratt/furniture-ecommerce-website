
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Minus,
    Plus,
    Trash2,
    ShoppingBag
} from "lucide-react";
import api from "./api";
import "./Cart.css";

function Cart() {
    const navigate = useNavigate();

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingItem, setUpdatingItem] = useState(null);

    const fetchCart = async () => {
        try {
            const response = await api.get("/cart");
            setCart(response.data);
            setError("");
        } catch (err) {
            console.error("Error fetching cart:", err);
            setError("Unable to load your cart.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        fetchCart();
    }, [navigate]);

    const updateQuantity = async (itemId, quantity) => {
        if (quantity < 1) return;

        try {
            setUpdatingItem(itemId);

            const response = await api.put(`/cart/items/${itemId}`, {
                quantity
            });

            setCart(response.data);
            setError("");
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (err) {
            console.error("Error updating cart:", err);
            setError(
                err.response?.data?.message || "Unable to update quantity."
            );
        } finally {
            setUpdatingItem(null);
        }
    };

    const removeItem = async (itemId) => {
        console.log("DELETE BUTTON CLICKED:", itemId);

        try {
            setUpdatingItem(itemId);

            const response = await api.delete(`/cart/items/${itemId}`);

            console.log("Updated cart after deletion:", response.data);

            console.log(
                "PRODUCTS REMAINING:",
                response.data.items.map(item => ({
                    id: item.id,
                    name: item.productName
                }))
            );

            setCart(response.data);
            setError("");
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (err) {
            console.error("Error removing cart item:", err);
            setError("Unable to remove this product.");
        } finally {
            setUpdatingItem(null);
        }
    };

    const clearCart = async () => {
        try {
            const response = await api.delete("/cart");
            setCart(response.data);
            setError("");
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (err) {
            console.error("Error clearing cart:", err);
            setError("Unable to clear your cart.");
        }
    };

    if (loading) {
        return <p className="cart-loading">Loading your cart...</p>;
    }

    if (!cart) {
        return (
            <div className="cart-page">
                <p>{error || "Unable to load your cart."}</p>
                <Link to="/">Continue Shopping</Link>
            </div>
        );
    }

    const items = cart.items || [];
    console.log("ITEMS DISPLAYED IN CART:", items);

    return (
        <div className="cart-page">
            <Link to="/" className="cart-back-link">
                <ArrowLeft size={18} /> Continue Shopping
            </Link>

            <div className="cart-heading">
                <p className="cart-eyebrow">YOUR SELECTION</p>
                <h1>Shopping <em>Bag</em></h1>
                <p>{cart.totalItems || 0} item(s) in your bag</p>
            </div>

            {error && <p className="cart-error">{error}</p>}

            {items.length === 0 ? (
                <div className="empty-cart">
                    <ShoppingBag size={45} strokeWidth={1.2} />
                    <h2>Your bag is waiting</h2>
                    <p>Discover something beautiful for your home.</p>
                    <Link to="/" className="continue-shopping-button">
                        EXPLORE COLLECTION
                    </Link>
                </div>
            ) : (
                <div className="cart-layout">
                    <div className="cart-items-section">
                        <div className="cart-items-heading">
                            <h2>Your Items</h2>

                            <button onClick={clearCart}>
                                Clear Bag
                            </button>
                        </div>

                        {items.map((item) => (
                            <div className="cart-item" key={item.id}>
                                <div className="cart-item-image">
                                    {item.productImage ? (
                                        <img
                                            src={item.productImage}
                                            alt={item.productName}
                                        />
                                    ) : (
                                        <ShoppingBag size={30} />
                                    )}
                                </div>

                                <div className="cart-item-details">
                                    <h3>{item.productName}</h3>

                                    <p>
                                        ₹{Number(item.price).toLocaleString("en-IN")}
                                    </p>

                                    <div className="cart-quantity">
                                        <button
                                            onClick={() =>
                                                updateQuantity(
                                                    item.id,
                                                    item.quantity - 1
                                                )
                                            }
                                            disabled={
                                                updatingItem === item.id ||
                                                item.quantity <= 1
                                            }
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus size={15} />
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button
                                            onClick={() =>
                                                updateQuantity(
                                                    item.id,
                                                    item.quantity + 1
                                                )
                                            }
                                            disabled={updatingItem === item.id}
                                            aria-label="Increase quantity"
                                        >
                                            <Plus size={15} />
                                        </button>
                                    </div>
                                </div>

                                <div className="cart-item-actions">
                                    <strong>
                                        ₹{Number(item.subtotal).toLocaleString("en-IN")}
                                    </strong>

                                    <button
                                        onClick={() => removeItem(item.id)}
                                        disabled={updatingItem === item.id}
                                        aria-label="Remove item"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="cart-summary">
                        <h2>Order Summary</h2>

                        <div>
                            <span>Total Items</span>
                            <span>{cart.totalItems}</span>
                        </div>

                        <div className="cart-total">
                            <strong>Total</strong>
                            <strong>
                                ₹{Number(cart.totalAmount).toLocaleString("en-IN")}
                            </strong>
                        </div>

                        <button
                            className="checkout-button"
                            onClick={() => navigate("/checkout")}
                        >
                            PROCEED TO CHECKOUT
                        </button>

                        <p>Secure checkout · Quality furniture</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Cart;
