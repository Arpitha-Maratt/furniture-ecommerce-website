
import { useEffect, useState } from "react";
import {
    Users,
    Package,
    ShoppingCart,
    IndianRupee,
    TrendingUp,
    AlertTriangle,
    RefreshCw,
    BarChart3,
    Star,
    House,
    MessageSquare
} from "lucide-react";
import api from "./api";
import "./AdminDashboard.css";
import { Link } from "react-router-dom";

function AdminDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/dashboard");
            setDashboard(response.data);
        } catch (err) {
            console.error("Dashboard error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const formatCurrency = (amount) =>
        Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        });

    const formatDate = (date) => {
        if (!date) return "—";

        const parsedDate = new Date(date);

        return Number.isNaN(parsedDate.getTime())
            ? "—"
            : parsedDate.toLocaleDateString("en-IN");
    };

    if (loading) {
        return (
            <div className="admin-loading">
                <RefreshCw className="admin-spinner" size={30} />
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-error">
                <AlertTriangle size={35} />
                <h2>Dashboard unavailable</h2>
                <p>{error}</p>
                <button onClick={fetchDashboard}>
                    Try Again
                </button>
            </div>
        );
    }

    if (!dashboard) return null;

    const stats = [
        {
            title: "Total Customers",
            value: dashboard.totalUsers,
            icon: Users
        },
        {
            title: "Total Products",
            value: dashboard.totalProducts,
            icon: Package
        },
        {
            title: "Total Orders",
            value: dashboard.totalOrders,
            icon: ShoppingCart
        },
        {
            title: "Total Revenue",
            value: formatCurrency(dashboard.totalRevenue),
            icon: IndianRupee
        }
    ];

    const orderStatuses = [
        ["Pending", dashboard.pendingOrders],
        ["Confirmed", dashboard.confirmedOrders],
        ["Processing", dashboard.processingOrders],
        ["Shipped", dashboard.shippedOrders],
        ["Delivered", dashboard.deliveredOrders],
        ["Cancelled", dashboard.cancelledOrders]
    ];

    const monthlyRevenue = dashboard.monthlyRevenue || [];

    const maxRevenue = Math.max(
        ...monthlyRevenue.map(item => Number(item.revenue || 0)),
        1
    );

    const categorySales = dashboard.categorySales || [];

    const maxCategoryRevenue = Math.max(
        ...categorySales.map(item => Number(item.totalRevenue || 0)),
        1
    );

    return (
        <div className="admin-dashboard">

            <div className="admin-header">
                <div>
                    <p className="admin-eyebrow">SRI DURGA FURNITURE</p>
                    <h1>Admin Dashboard</h1>
                    <p>Welcome back! Here's your business overview.</p>
                </div>

                <div className="admin-header-actions">

                    <Link
                        to="/"
                        className="admin-view-store"
                    >
                        <House size={16} />
                        View Store
                    </Link>

                    <Link
                        to="/admin/orders"
                        className="admin-manage-orders"
                    >
                        <ShoppingCart size={16} />
                        Manage Orders
                    </Link>


                    <Link
                        to="/admin/customers"
                        className="admin-manage-customers"
                    >
                        <Users size={16} />
                        Manage Customers
                    </Link>

                    <Link
                        to="/admin/reviews"
                        className="admin-manage-reviews"
                    >
                        <Star size={16} />
                        Manage Reviews
                    </Link>

                    <Link
                        to="/admin/products"
                        className="admin-manage-products"
                    >
                        <Package size={16} />
                        Manage Products
                    </Link>

                    <Link
                        to="/admin/contact-enquiries"
                        className="admin-manage-enquiries"
                    >
                        <MessageSquare size={16} />
                        Manage Enquiries
                    </Link>

                    <button
                        className="admin-refresh"
                        onClick={fetchDashboard}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>
            </div>

            <div className="admin-stats-grid">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;

                    return (
                        <div className="admin-stat-card" key={index}>
                            <div className="admin-stat-icon">
                                <Icon size={23} />
                            </div>

                            <p>{stat.title}</p>
                            <h2>{stat.value ?? 0}</h2>
                        </div>
                    );
                })}
            </div>

            <section className="admin-section">
                <div className="admin-section-heading">
                    <h2>Order Overview</h2>
                    <span>Order status breakdown</span>
                </div>

                <div className="admin-status-grid">
                    {orderStatuses.map(([name, value]) => (
                        <div className="admin-status-card" key={name}>
                            <span>{name}</span>
                            <strong>{value ?? 0}</strong>
                        </div>
                    ))}
                </div>
            </section>

            <section className="admin-section">
                <div className="admin-section-heading">
                    <h2>Monthly Revenue</h2>
                    <span>Last six months</span>
                </div>

                <div className="admin-chart">
                    {monthlyRevenue.length === 0 ? (
                        <p className="admin-empty">
                            No monthly revenue data available.
                        </p>
                    ) : (
                        monthlyRevenue.map((item, index) => {
                            const height =
                                (Number(item.revenue || 0) / maxRevenue) * 100;

                            const monthName = new Date(
                                item.year,
                                item.month - 1
                            ).toLocaleString("en-IN", {
                                month: "short"
                            });

                            return (
                                <div className="admin-chart-column" key={index}>
                                    <span className="admin-chart-value">
                                        {formatCurrency(item.revenue)}
                                    </span>

                                    <div className="admin-chart-bar-area">
                                        <div
                                            className="admin-chart-bar"
                                            style={{
                                                height: `${Math.max(height, 2)}%`
                                            }}
                                        />
                                    </div>

                                    <span className="admin-chart-label">
                                        {monthName} {item.year}
                                    </span>
                                </div>
                            );
                        })
                    )}
                </div>
            </section>

            <section className="admin-section">
                <div className="admin-section-heading">
                    <h2>Category Sales</h2>
                    <span>Revenue by category</span>
                </div>

                <div className="admin-category-list">
                    {categorySales.length === 0 ? (
                        <p className="admin-empty">
                            No category sales available.
                        </p>
                    ) : (
                        categorySales.map((item, index) => (
                            <div className="admin-category-item" key={index}>
                                <div className="admin-category-info">
                                    <strong>{item.category}</strong>
                                    <span>
                                        {item.totalQuantitySold ?? 0} items sold
                                    </span>
                                    <b>{formatCurrency(item.totalRevenue)}</b>
                                </div>

                                <div className="admin-category-track">
                                    <div
                                        className="admin-category-fill"
                                        style={{
                                            width: `${
                                                (Number(item.totalRevenue || 0) /
                                                    maxCategoryRevenue) * 100
                                            }%`
                                        }}
                                    />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </section>

            <div className="admin-two-column">

                <section className="admin-section">
                    <div className="admin-section-heading">
                        <h2>Top Selling Products</h2>
                        <TrendingUp size={20} />
                    </div>

                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                            <tr>
                                <th>Product</th>
                                <th>Sold</th>
                                <th>Revenue</th>
                            </tr>
                            </thead>

                            <tbody>
                            {(dashboard.topSellingProducts || []).map(item => (
                                <tr key={item.productId}>
                                    <td>{item.productName}</td>
                                    <td>{item.totalQuantitySold}</td>
                                    <td>{formatCurrency(item.totalRevenue)}</td>
                                </tr>
                            ))}

                            {(!dashboard.topSellingProducts ||
                                dashboard.topSellingProducts.length === 0) && (
                                <tr>
                                    <td colSpan="3">No sales data available.</td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="admin-section">
                    <div className="admin-section-heading">
                        <h2>Low Stock Alerts</h2>
                        <AlertTriangle size={20} />
                    </div>

                    <div className="admin-low-stock-list">
                        {(dashboard.lowStockProducts || []).map(item => (
                            <div
                                className="admin-low-stock-item"
                                key={item.productId}
                            >
                                <div>
                                    <strong>{item.productName}</strong>
                                    <span>Product ID: {item.productId}</span>
                                </div>

                                <b>{item.stock} left</b>
                            </div>
                        ))}

                        {(!dashboard.lowStockProducts ||
                            dashboard.lowStockProducts.length === 0) && (
                            <p className="admin-empty">
                                No low-stock products.
                            </p>
                        )}
                    </div>
                </section>

            </div>

            <section className="admin-section">
                <div className="admin-section-heading">
                    <h2>Recent Orders</h2>
                    <BarChart3 size={20} />
                </div>

                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                        <tr>
                            <th>Order</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Amount</th>
                        </tr>
                        </thead>

                        <tbody>
                        {(dashboard.recentOrders || []).map((order, index) => (
                            <tr key={order.id ?? index}>
                                <td>
                                    {order.orderNumber ||
                                        order.orderId ||
                                        order.id ||
                                        "—"}
                                </td>

                                <td>
                                    {formatDate(
                                        order.createdAt || order.orderDate
                                    )}
                                </td>

                                <td>
                                        <span className="admin-order-status">
                                            {order.status || "—"}
                                        </span>
                                </td>

                                <td>
                                    {formatCurrency(order.totalAmount)}
                                </td>
                            </tr>
                        ))}

                        {(!dashboard.recentOrders ||
                            dashboard.recentOrders.length === 0) && (
                            <tr>
                                <td colSpan="4">No recent orders available.</td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </section>

        </div>
    );
}

export default AdminDashboard;
