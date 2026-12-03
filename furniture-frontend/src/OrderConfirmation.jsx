
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    CheckCircle2,
    Package,
    MapPin,
    CreditCard,
    ExternalLink
} from "lucide-react";import api from "./api";
import "./OrderConfirmation.css";

function OrderConfirmation() {
    const { orderId } = useParams();

    const [order, setOrder] = useState(null);
    const [payment, setPayment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrderDetails = async () => {
            try {
                const orderResponse = await api.get(`/orders/${orderId}`);
                setOrder(orderResponse.data);

                try {
                    const paymentResponse = await api.get(
                        `/payments/orders/${orderId}`
                    );
                    setPayment(paymentResponse.data);
                } catch {
                    setPayment(null);
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your order details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchOrderDetails();
    }, [orderId]);

    const formatPrice = (amount) =>
        Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    if (loading) {
        return (
            <div className="confirmation-loading">
                Loading your order details...
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="confirmation-error">
                <h2>Unable to load order</h2>
                <p>{error || "Order not found."}</p>
                <Link to="/">Return to Home</Link>
            </div>
        );
    }

    const address = order.deliveryAddress;

    return (
        <main className="confirmation-page">

            <section className="confirmation-header">
                <CheckCircle2 size={65} />

                <span>ORDER CONFIRMED</span>

                <h1>Thank You for Your Order!</h1>

                <p>
                    Your order has been successfully placed.
                    We appreciate you choosing Sri Durga Furniture.
                </p>

                <strong>{order.orderNumber}</strong>
            </section>

            <div className="confirmation-layout">

                <section className="confirmation-details">

                    <div className="confirmation-card">
                        <h2>
                            <Package size={21} />
                            Order Details
                        </h2>

                        <div className="confirmation-info-row">
                            <span>Order Number</span>
                            <strong>{order.orderNumber}</strong>
                        </div>

                        <div className="confirmation-info-row">
                            <span>Order Date</span>
                            <strong>{formatDate(order.createdAt)}</strong>
                        </div>

                        <div className="confirmation-info-row">
                            <span>Order Status</span>
                            <strong>{order.status}</strong>
                        </div>
                    </div>

                    <div className="confirmation-card">
                        <h2>
                            <MapPin size={21} />
                            Delivery Address
                        </h2>

                        {address ? (
                            <div className="confirmation-address">
                                <strong>{address.fullName}</strong>
                                <p>{address.houseNumber}, {address.street}</p>

                                {address.landmark && (
                                    <p>{address.landmark}</p>
                                )}

                                <p>
                                    {address.city}, {address.state} - {address.pincode}
                                </p>

                                <p>{address.country}</p>
                                <p>Phone: {address.phoneNumber}</p>

                                {address.googleMapsLink && (
                                    <a
                                        href={address.googleMapsLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="confirmation-location-link"
                                    >
                                        <MapPin size={16} />
                                        View Delivery Location
                                        <ExternalLink size={14} />
                                    </a>
                                )}
                            </div>
                        ) : (
                            <p>Delivery address unavailable.</p>
                        )}
                    </div>

                    <div className="confirmation-card">
                        <h2>
                            <CreditCard size={21} />
                            Payment Details
                        </h2>

                        {payment ? (
                            <>
                                <div className="confirmation-info-row">
                                    <span>Payment Method</span>
                                    <strong>{payment.paymentMethod}</strong>
                                </div>

                                <div className="confirmation-info-row">
                                    <span>Payment Status</span>
                                    <strong>{payment.paymentStatus}</strong>
                                </div>

                                <div className="confirmation-info-row">
                                    <span>Payment Amount</span>
                                    <strong>
                                        ₹{formatPrice(payment.amount)}
                                    </strong>
                                </div>
                            </>
                        ) : (
                            <p>Payment details are currently unavailable.</p>
                        )}
                    </div>

                </section>

                <aside className="confirmation-summary">
                    <h2>Purchased Items</h2>

                    {order.items?.map((item) => (
                        <div
                            className="confirmation-item"
                            key={item.id}
                        >
                            <div>
                                <strong>{item.productName}</strong>
                                <p>
                                    Quantity: {item.quantity}
                                </p>
                                <p>
                                    ₹{formatPrice(item.price)} each
                                </p>
                            </div>

                            <strong>
                                ₹{formatPrice(item.subtotal)}
                            </strong>
                        </div>
                    ))}

                    <div className="confirmation-info-row">
                        <span>Subtotal</span>
                        <strong>
                            ₹{formatPrice(order.subtotal)}
                        </strong>
                    </div>

                    {Number(order.discountAmount) > 0 && (
                        <div className="confirmation-info-row">
                            <span>Discount</span>
                            <strong>
                                -₹{formatPrice(order.discountAmount)}
                            </strong>
                        </div>
                    )}

                    {order.couponCode && (
                        <div className="confirmation-info-row">
                            <span>Coupon</span>
                            <strong>{order.couponCode}</strong>
                        </div>
                    )}

                    <div className="confirmation-grand-total">
                        <span>Total Paid / Payable</span>
                        <strong>
                            ₹{formatPrice(order.totalAmount)}
                        </strong>
                    </div>

                    <p className="confirmation-payment-note">
                        Payment status: {payment?.paymentStatus || "Unavailable"}.
                        No online payment has been collected by this application yet.
                    </p>
                </aside>

            </div>

            <div className="confirmation-footer">
                <Link to="/" className="confirmation-home-button">
                    Continue Shopping
                </Link>
            </div>

        </main>
    );
}

export default OrderConfirmation;
