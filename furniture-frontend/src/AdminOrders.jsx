
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Package,
    Search,
    RefreshCw,
    Eye,
    X,
    ShoppingBag,
    MapPin,
    CalendarDays,
    IndianRupee
} from "lucide-react";
import api from "./api";
import "./AdminOrders.css";

const statuses = [
    "ALL",
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED"
];

const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount || 0);

const formatDate = (date) =>
    date
        ? new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        })
        : "N/A";

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/orders/admin/all");
            setOrders(response.data || []);
        } catch (err) {
            console.error("Error fetching orders:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load orders. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const updateStatus = async (orderId, status) => {
        try {
            setUpdatingId(orderId);

            await api.patch(`/orders/${orderId}/status`, {
                status
            });

            await fetchOrders();

            if (selectedOrder?.id === orderId) {
                setSelectedOrder((previous) =>
                    previous ? { ...previous, status } : null
                );
            }
        } catch (err) {
            console.error("Error updating order:", err);

            alert(
                err.response?.data?.message ||
                "Unable to update order status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredOrders = orders.filter((order) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            order.orderNumber?.toLowerCase().includes(searchText) ||
            order.deliveryAddress?.fullName?.toLowerCase().includes(searchText) ||
            order.items?.some((item) =>
                item.productName?.toLowerCase().includes(searchText)
            );

        const matchesStatus =
            selectedStatus === "ALL" ||
            order.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    const getStatusClass = (status) =>
        `order-status status-${status?.toLowerCase()}`;

    const getAddress = (address) => {
        if (!address) return "Address not available";

        return [
            address.houseNumber,
            address.street,
            address.landmark,
            address.city,
            address.state,
            address.pincode,
            address.country
        ]
            .filter(Boolean)
            .join(", ");
    };

    const totalRevenue = orders
        .filter((order) => order.status !== "CANCELLED")
        .reduce((total, order) => total + (order.totalAmount || 0), 0);

    const pendingCount = orders.filter(
        (order) => order.status === "PENDING"
    ).length;

    const deliveredCount = orders.filter(
        (order) => order.status === "DELIVERED"
    ).length;

    return (
        <div className="admin-orders-page">

            <div className="admin-orders-header">
                <div>
                    <Link to="/admin/dashboard" className="admin-orders-back">
                        <ArrowLeft size={17} />
                        Back to Dashboard
                    </Link>

                    <h1>Order Management</h1>
                    <p>Manage and track customer orders</p>
                </div>

                <button
                    className="admin-orders-refresh"
                    onClick={fetchOrders}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh Orders
                </button>
            </div>

            <div className="admin-orders-stats">

                <div className="admin-order-stat">
                    <span>Total Orders</span>
                    <strong>{orders.length}</strong>
                    <Package size={23} />
                </div>

                <div className="admin-order-stat">
                    <span>Pending Orders</span>
                    <strong>{pendingCount}</strong>
                    <CalendarDays size={23} />
                </div>

                <div className="admin-order-stat">
                    <span>Delivered Orders</span>
                    <strong>{deliveredCount}</strong>
                    <ShoppingBag size={23} />
                </div>

                <div className="admin-order-stat">
                    <span>Order Value</span>
                    <strong>{formatPrice(totalRevenue)}</strong>
                    <IndianRupee size={23} />
                </div>

            </div>

            <div className="admin-orders-content">

                <div className="admin-orders-toolbar">

                    <div className="admin-orders-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search order, customer or product..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                    >
                        {statuses.map((status) => (
                            <option key={status} value={status}>
                                {status === "ALL" ? "All Statuses" : status}
                            </option>
                        ))}
                    </select>

                </div>

                {loading ? (
                    <div className="admin-orders-message">
                        Loading orders...
                    </div>
                ) : error ? (
                    <div className="admin-orders-message error">
                        {error}
                        <button onClick={fetchOrders}>Try Again</button>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="admin-orders-message">
                        No orders found.
                    </div>
                ) : (
                    <div className="admin-orders-table-wrapper">
                        <table className="admin-orders-table">
                            <thead>
                            <tr>
                                <th>Order</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Items</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredOrders.map((order) => (
                                <tr key={order.id}>
                                    <td>
                                        <strong>#{order.id}</strong>
                                        <small>{order.orderNumber}</small>
                                    </td>

                                    <td>
                                        {order.deliveryAddress?.fullName || "N/A"}
                                        <small>
                                            {order.deliveryAddress?.city || ""}
                                        </small>
                                    </td>

                                    <td>{formatDate(order.createdAt)}</td>

                                    <td>
                                        {order.items?.reduce(
                                            (sum, item) => sum + item.quantity,
                                            0
                                        ) || 0} items
                                    </td>

                                    <td className="order-total">
                                        {formatPrice(order.totalAmount)}
                                    </td>

                                    <td>
                                            <span className={getStatusClass(order.status)}>
                                                {order.status}
                                            </span>
                                    </td>

                                    <td>
                                        <button
                                            className="order-view-button"
                                            onClick={() => setSelectedOrder(order)}
                                            title="View order details"
                                        >
                                            <Eye size={17} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="admin-orders-footer">
                    Showing {filteredOrders.length} of {orders.length} orders
                </div>

            </div>

            {selectedOrder && (
                <div
                    className="order-details-overlay"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="order-details-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="order-modal-header">
                            <div>
                                <h2>Order Details</h2>
                                <p>{selectedOrder.orderNumber}</p>
                            </div>

                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="order-modal-close"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="order-modal-body">

                            <div className="order-detail-section">
                                <h3>Customer Information</h3>

                                <strong>
                                    {selectedOrder.deliveryAddress?.fullName || "N/A"}
                                </strong>

                                <p>
                                    {selectedOrder.deliveryAddress?.phoneNumber || "N/A"}
                                </p>
                            </div>

                            <div className="order-detail-section">
                                <h3>
                                    <MapPin size={17} />
                                    Delivery Address
                                </h3>

                                <p>{getAddress(selectedOrder.deliveryAddress)}</p>
                            </div>

                            <div className="order-detail-section">
                                <h3>Products Ordered</h3>

                                {selectedOrder.items?.map((item) => (
                                    <div className="order-product-row" key={item.id}>
                                        <div>
                                            <strong>{item.productName}</strong>
                                            <p>
                                                Quantity: {item.quantity} ×{" "}
                                                {formatPrice(item.price)}
                                            </p>
                                        </div>

                                        <strong>
                                            {formatPrice(item.subtotal)}
                                        </strong>
                                    </div>
                                ))}
                            </div>

                            <div className="order-detail-section">
                                <h3>Payment Summary</h3>

                                <div className="order-summary-row">
                                    <span>Subtotal</span>
                                    <strong>
                                        {formatPrice(
                                            selectedOrder.subtotal ??
                                            selectedOrder.totalAmount +
                                            (selectedOrder.discountAmount || 0)
                                        )}
                                    </strong>
                                </div>

                                <div className="order-summary-row">
                                    <span>Discount</span>
                                    <strong>
                                        {formatPrice(selectedOrder.discountAmount)}
                                    </strong>
                                </div>

                                {selectedOrder.couponCode && (
                                    <div className="order-summary-row">
                                        <span>Coupon</span>
                                        <strong>{selectedOrder.couponCode}</strong>
                                    </div>
                                )}

                                <div className="order-summary-row grand-total">
                                    <span>Total Amount</span>
                                    <strong>
                                        {formatPrice(selectedOrder.totalAmount)}
                                    </strong>
                                </div>
                            </div>

                            <div className="order-detail-section">
                                <h3>Update Order Status</h3>

                                <span className={getStatusClass(selectedOrder.status)}>
                                    {selectedOrder.status}
                                </span>

                                <select
                                    value={selectedOrder.status}
                                    disabled={
                                        updatingId === selectedOrder.id ||
                                        ["CANCELLED", "DELIVERED"].includes(selectedOrder.status)
                                    }
                                    onChange={(e) =>
                                        updateStatus(selectedOrder.id, e.target.value)
                                    }
                                >
                                    <option value="PENDING">PENDING</option>
                                    <option value="CONFIRMED">CONFIRMED</option>
                                    <option value="PROCESSING">PROCESSING</option>
                                    <option value="SHIPPED">SHIPPED</option>
                                    <option value="DELIVERED">DELIVERED</option>
                                </select>

                                {["CANCELLED", "DELIVERED"].includes(selectedOrder.status) && (
                                    <p className="order-status-note">
                                        This order has reached a final status and cannot be updated.
                                    </p>
                                )}

                                {updatingId === selectedOrder.id && (
                                    <p className="order-status-note">
                                        Updating order status...
                                    </p>
                                )}
                            </div>

                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}

export default AdminOrders;
