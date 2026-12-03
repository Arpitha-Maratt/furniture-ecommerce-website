import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Package,
    CalendarDays,
    ArrowRight,
    XCircle,
    RefreshCw,
    ShoppingBag,
    ClipboardCheck,
    Truck,
    Check,
    PackageCheck
} from "lucide-react";
import api from "./api";
import "./MyOrders.css";

const trackingSteps = [
    {
        status: "PENDING",
        label: "Order Placed",
        description: "Your order has been received.",
        icon: ShoppingBag
    },
    {
        status: "CONFIRMED",
        label: "Confirmed",
        description: "Your order has been confirmed.",
        icon: ClipboardCheck
    },
    {
        status: "PROCESSING",
        label: "Processing",
        description: "Your furniture is being prepared.",
        icon: Package
    },
    {
        status: "SHIPPED",
        label: "Shipped",
        description: "Your order is on its way.",
        icon: Truck
    },
    {
        status: "DELIVERED",
        label: "Delivered",
        description: "Your order has been delivered.",
        icon: PackageCheck
    }
];

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [cancellingId, setCancellingId] = useState(null);

    const fetchOrders = async (showLoading = true) => {
        try {
            if (showLoading) {
                setLoading(true);
            }

            setError("");

            const response = await api.get("/orders");
            setOrders(response.data || []);
        } catch (err) {
            console.error("Orders error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your orders."
            );
        } finally {
            if (showLoading) {
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        fetchOrders();

        // Automatically check for order status updates every 30 seconds.
        const interval = setInterval(() => {
            fetchOrders(false);
        }, 30000);

        return () => clearInterval(interval);
    }, []);

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm("Are you sure you want to cancel this order?")) {
            return;
        }

        try {
            setCancellingId(orderId);
            setError("");
            setMessage("");

            await api.patch(`/orders/${orderId}/cancel`);

            setMessage("Your order has been cancelled successfully.");

            await fetchOrders(false);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to cancel this order."
            );
        } finally {
            setCancellingId(null);
        }
    };

    const formatPrice = (price) =>
        Number(price || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        });

    const formatDate = (date) => {
        if (!date) return "—";

        const parsedDate = new Date(date);

        return Number.isNaN(parsedDate.getTime())
            ? "—"
            : parsedDate.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric"
            });
    };

    const getCurrentStep = (status) => {
        return trackingSteps.findIndex(
            (step) => step.status === String(status || "").toUpperCase()
        );
    };

    if (loading) {
        return (
            <div className="my-orders-message">
                <RefreshCw className="my-orders-spinner" size={24} />
                Loading your orders...
            </div>
        );
    }

    return (
        <main className="my-orders-page">

            <div className="my-orders-header">
                <span>YOUR ACCOUNT</span>
                <h1>My Orders</h1>
                <p>View and track your furniture orders.</p>
            </div>

            {error && (
                <p className="my-orders-error">{error}</p>
            )}

            {message && (
                <p className="my-orders-success">{message}</p>
            )}

            <div className="my-orders-toolbar">
                <span>{orders.length} orders</span>

                <button onClick={() => fetchOrders()}>
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {orders.length === 0 ? (
                <section className="my-orders-empty">
                    <Package size={48} />
                    <h2>No orders yet</h2>
                    <p>Your furniture orders will appear here.</p>

                    <Link to="/" className="my-orders-shop-link">
                        Explore Collection <ArrowRight size={16} />
                    </Link>
                </section>
            ) : (
                <div className="my-orders-list">

                    {orders.map((order) => {
                        const currentStep = getCurrentStep(order.status);
                        const isCancelled =
                            String(order.status).toUpperCase() === "CANCELLED";

                        const progress =
                            currentStep >= 0
                                ? (currentStep / (trackingSteps.length - 1)) * 100
                                : 0;

                        return (
                            <section className="my-order-card" key={order.id}>

                                <div className="my-order-top">
                                    <div>
                                        <span>ORDER NUMBER</span>
                                        <h3>
                                            {order.orderNumber || `#${order.id}`}
                                        </h3>
                                    </div>

                                    <span className={`my-order-status ${order.status?.toLowerCase()}`}>
                                        {order.status}
                                    </span>
                                </div>

                                <div className="my-order-date">
                                    <CalendarDays size={16} />
                                    {formatDate(order.createdAt)}
                                </div>

                                {/* ORDER TRACKING */}
                                <div className="my-order-tracking">

                                    <div className="my-order-tracking-heading">
                                        <div>
                                            <span>DELIVERY JOURNEY</span>
                                            <h3>
                                                {isCancelled
                                                    ? "Order Cancelled"
                                                    : currentStep === 4
                                                        ? "Your order has arrived!"
                                                        : currentStep >= 0
                                                            ? trackingSteps[currentStep].label
                                                            : "Order Status"}
                                            </h3>
                                        </div>

                                        {!isCancelled && currentStep >= 0 && (
                                            <span className="my-tracking-progress-text">
                                                {currentStep + 1} of {trackingSteps.length} stages
                                            </span>
                                        )}
                                    </div>

                                    {isCancelled ? (
                                        <div className="my-order-cancelled-tracker">
                                            <XCircle size={27} />
                                            <div>
                                                <strong>This order was cancelled</strong>
                                                <p>
                                                    The delivery process has been stopped.
                                                </p>
                                            </div>
                                        </div>
                                    ) : currentStep >= 0 ? (
                                        <>
                                            <div className="my-tracking-progress">
                                                <div
                                                    className="my-tracking-progress-fill"
                                                    style={{
                                                        width: `${progress}%`
                                                    }}
                                                />
                                            </div>

                                            <div className="my-tracking-steps">
                                                {trackingSteps.map((step, index) => {
                                                    const StepIcon = step.icon;
                                                    const completed =
                                                        index < currentStep;
                                                    const active =
                                                        index === currentStep;

                                                    return (
                                                        <div
                                                            className={`my-tracking-step ${
                                                                completed ? "completed" : ""
                                                            } ${
                                                                active ? "active" : ""
                                                            }`}
                                                            key={step.status}
                                                        >
                                                            <div className="my-tracking-icon">
                                                                {completed ? (
                                                                    <Check size={19} />
                                                                ) : (
                                                                    <StepIcon size={19} />
                                                                )}
                                                            </div>

                                                            <strong>{step.label}</strong>

                                                            <span>
                                                                {completed
                                                                    ? "Completed"
                                                                    : active
                                                                        ? "Current status"
                                                                        : "Pending"}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <div className="my-tracking-description">
                                                <span className="my-tracking-pulse" />
                                                {trackingSteps[currentStep].description}
                                            </div>
                                        </>
                                    ) : (
                                        <div className="my-order-cancelled-tracker">
                                            <Package size={25} />
                                            <div>
                                                <strong>
                                                    {order.status || "Status unavailable"}
                                                </strong>
                                                <p>
                                                    Please refresh to check the latest order status.
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                </div>

                                {/* ORDER ITEMS */}
                                <div className="my-order-items">
                                    {order.items?.map((item) => (
                                        <div className="my-order-item" key={item.id}>
                                            <div>
                                                <strong>{item.productName}</strong>
                                                <p>Quantity: {item.quantity}</p>
                                            </div>

                                            <span>{formatPrice(item.subtotal)}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* ORDER TOTAL AND ACTIONS */}
                                <div className="my-order-bottom">
                                    <div>
                                        <span>ORDER TOTAL</span>
                                        <strong>
                                            {formatPrice(order.totalAmount)}
                                        </strong>
                                    </div>

                                    <div className="my-order-actions">

                                        {(order.status === "PENDING" ||
                                            order.status === "CONFIRMED") && (
                                            <button
                                                className="my-order-cancel"
                                                onClick={() =>
                                                    handleCancelOrder(order.id)
                                                }
                                                disabled={cancellingId === order.id}
                                            >
                                                <XCircle size={16} />

                                                {cancellingId === order.id
                                                    ? "Cancelling..."
                                                    : "Cancel Order"}
                                            </button>
                                        )}

                                        <Link
                                            to={`/order-confirmation/${order.id}`}
                                            className="my-order-details"
                                        >
                                            View Details
                                            <ArrowRight size={16} />
                                        </Link>

                                    </div>
                                </div>

                            </section>
                        );
                    })}

                </div>
            )}

        </main>
    );
}

export default MyOrders;