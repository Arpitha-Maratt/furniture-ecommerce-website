import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Users,
    Search,
    RefreshCw,
    Eye,
    X,
    Mail,
    Phone,
    ShieldCheck,
    UserRound,
    UserCheck,
    UserX
} from "lucide-react";
import api from "./api";
import "./AdminCustomers.css";

function AdminCustomers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [updating, setUpdating] = useState(false);
    const [message, setMessage] = useState("");

    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/users");
            setCustomers(response.data || []);
        } catch (err) {
            console.error("Customers error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load customers. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const getFullName = (customer) =>
        `${customer.firstName || ""} ${customer.lastName || ""}`.trim() ||
        "Unnamed User";

    const filteredCustomers = customers.filter(customer => {
        const searchValue = search.toLowerCase();

        const matchesSearch =
            getFullName(customer).toLowerCase().includes(searchValue) ||
            (customer.email || "").toLowerCase().includes(searchValue) ||
            (customer.phoneNumber || "").toLowerCase().includes(searchValue) ||
            String(customer.id).includes(searchValue);

        const matchesRole =
            roleFilter === "ALL" || customer.role === roleFilter;

        const matchesStatus =
            statusFilter === "ALL" ||
            (statusFilter === "ACTIVE" && customer.active) ||
            (statusFilter === "INACTIVE" && !customer.active);

        return matchesSearch && matchesRole && matchesStatus;
    });

    const viewCustomer = async (customer) => {
        try {
            const response = await api.get(`/admin/users/${customer.id}`);
            setSelectedCustomer(response.data);
            setMessage("");
        } catch (err) {
            console.error("Customer details error:", err);
            setMessage("Unable to load customer details.");
        }
    };

    const updateCustomerStatus = async (customer) => {
        const newStatus = !customer.active;

        const confirmed = window.confirm(
            `Are you sure you want to ${newStatus ? "activate" : "deactivate"} this account?`
        );

        if (!confirmed) return;

        try {
            setUpdating(true);
            setMessage("");

            const response = await api.put(
                `/admin/users/${customer.id}/status`,
                null,
                {
                    params: {
                        active: newStatus
                    }
                }
            );

            setCustomers(prev =>
                prev.map(item =>
                    item.id === customer.id ? response.data : item
                )
            );

            if (selectedCustomer?.id === customer.id) {
                setSelectedCustomer(response.data);
            }

            setMessage(
                `Customer account ${newStatus ? "activated" : "deactivated"} successfully.`
            );
        } catch (err) {
            console.error("Status update error:", err);
            setMessage(
                err.response?.data?.message ||
                "Unable to update customer status."
            );
        } finally {
            setUpdating(false);
        }
    };

    const updateCustomerRole = async (customer, newRole) => {
        if (customer.id === currentUser.id) {
            setMessage("You cannot change your own role.");
            return;
        }

        if (customer.role === newRole) return;

        const confirmed = window.confirm(
            `Change ${getFullName(customer)}'s role to ${newRole}?`
        );

        if (!confirmed) return;

        try {
            setUpdating(true);
            setMessage("");

            const response = await api.put(
                `/admin/users/${customer.id}/role`,
                {
                    role: newRole
                }
            );

            setCustomers(prev =>
                prev.map(item =>
                    item.id === customer.id ? response.data : item
                )
            );

            setSelectedCustomer(response.data);
            setMessage("Customer role updated successfully.");
        } catch (err) {
            console.error("Role update error:", err);
            setMessage(
                err.response?.data?.message ||
                "Unable to update customer role."
            );
        } finally {
            setUpdating(false);
        }
    };

    const activeCount = customers.filter(customer => customer.active).length;
    const inactiveCount = customers.length - activeCount;
    const adminCount = customers.filter(customer => customer.role === "ADMIN").length;

    if (loading) {
        return (
            <div className="customers-loading">
                <RefreshCw className="customers-spinner" size={30} />
                <p>Loading customers...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="customers-error">
                <Users size={35} />
                <h2>Customers unavailable</h2>
                <p>{error}</p>
                <button onClick={fetchCustomers}>Try Again</button>
            </div>
        );
    }

    return (
        <div className="admin-customers-page">

            <div className="customers-header">
                <div>
                    <Link to="/admin/dashboard" className="customers-back">
                        <ArrowLeft size={17} />
                        Back to Dashboard
                    </Link>

                    <p className="customers-eyebrow">SRI DURGA FURNITURE</p>
                    <h1>Customer Management</h1>
                    <p>View and manage your registered customers.</p>
                </div>

                <button
                    className="customers-refresh"
                    onClick={fetchCustomers}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="customers-stats">
                <div className="customers-stat-card">
                    <Users size={23} />
                    <span>Total Users</span>
                    <strong>{customers.length}</strong>
                </div>

                <div className="customers-stat-card">
                    <UserCheck size={23} />
                    <span>Active Accounts</span>
                    <strong>{activeCount}</strong>
                </div>

                <div className="customers-stat-card">
                    <UserX size={23} />
                    <span>Inactive Accounts</span>
                    <strong>{inactiveCount}</strong>
                </div>

                <div className="customers-stat-card">
                    <ShieldCheck size={23} />
                    <span>Administrators</span>
                    <strong>{adminCount}</strong>
                </div>
            </div>

            {message && (
                <div className="customers-message">
                    {message}
                    <button onClick={() => setMessage("")}>
                        <X size={15} />
                    </button>
                </div>
            )}

            <div className="customers-toolbar">
                <div className="customers-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search by name, email, phone or ID..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={roleFilter}
                    onChange={e => setRoleFilter(e.target.value)}
                >
                    <option value="ALL">All Roles</option>
                    <option value="CUSTOMER">Customer</option>
                    <option value="ADMIN">Admin</option>
                </select>

                <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                >
                    <option value="ALL">All Statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                </select>
            </div>

            <div className="customers-table-wrapper">
                <table className="customers-table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Customer</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                    </thead>

                    <tbody>
                    {filteredCustomers.map(customer => (
                        <tr key={customer.id}>
                            <td>#{customer.id}</td>

                            <td>
                                <div className="customer-name-cell">
                                    <div className="customer-avatar">
                                        {customer.firstName?.charAt(0)?.toUpperCase() || "U"}
                                    </div>
                                    <strong>{getFullName(customer)}</strong>
                                </div>
                            </td>

                            <td>{customer.email || "—"}</td>
                            <td>{customer.phoneNumber || "—"}</td>

                            <td>
                                    <span className={`customer-role ${customer.role?.toLowerCase()}`}>
                                        {customer.role || "—"}
                                    </span>
                            </td>

                            <td>
                                    <span className={`customer-status ${customer.active ? "active" : "inactive"}`}>
                                        {customer.active ? "Active" : "Inactive"}
                                    </span>
                            </td>

                            <td>
                                <div className="customer-actions">
                                    <button
                                        className="customer-view-btn"
                                        onClick={() => viewCustomer(customer)}
                                        title="View details"
                                    >
                                        <Eye size={16} />
                                    </button>

                                    <button
                                        className={customer.active ? "customer-deactivate-btn" : "customer-activate-btn"}
                                        onClick={() => updateCustomerStatus(customer)}
                                        disabled={updating}
                                        title={customer.active ? "Deactivate account" : "Activate account"}
                                    >
                                        {customer.active
                                            ? <UserX size={16} />
                                            : <UserCheck size={16} />
                                        }
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}

                    {filteredCustomers.length === 0 && (
                        <tr>
                            <td colSpan="7" className="customers-empty">
                                No customers found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <p className="customers-results">
                Showing {filteredCustomers.length} of {customers.length} users
            </p>

            {selectedCustomer && (
                <div
                    className="customer-modal-overlay"
                    onClick={() => setSelectedCustomer(null)}
                >
                    <div
                        className="customer-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="customer-modal-header">
                            <div>
                                <p>CUSTOMER DETAILS</p>
                                <h2>{getFullName(selectedCustomer)}</h2>
                            </div>

                            <button onClick={() => setSelectedCustomer(null)}>
                                <X size={21} />
                            </button>
                        </div>

                        <div className="customer-modal-body">
                            <div className="customer-detail-row">
                                <UserRound size={18} />
                                <div>
                                    <span>User ID</span>
                                    <strong>#{selectedCustomer.id}</strong>
                                </div>
                            </div>

                            <div className="customer-detail-row">
                                <Mail size={18} />
                                <div>
                                    <span>Email Address</span>
                                    <strong>{selectedCustomer.email || "—"}</strong>
                                </div>
                            </div>

                            <div className="customer-detail-row">
                                <Phone size={18} />
                                <div>
                                    <span>Phone Number</span>
                                    <strong>{selectedCustomer.phoneNumber || "—"}</strong>
                                </div>
                            </div>

                            <div className="customer-detail-row">
                                <ShieldCheck size={18} />
                                <div>
                                    <span>Account Status</span>
                                    <strong>
                                        {selectedCustomer.active ? "Active" : "Inactive"}
                                    </strong>
                                </div>
                            </div>

                            <div className="customer-role-editor">
                                <label>Account Role</label>

                                <select
                                    value={selectedCustomer.role || "CUSTOMER"}
                                    disabled={
                                        updating ||
                                        selectedCustomer.id === currentUser.id
                                    }
                                    onChange={e =>
                                        updateCustomerRole(
                                            selectedCustomer,
                                            e.target.value
                                        )
                                    }
                                >
                                    <option value="CUSTOMER">Customer</option>
                                    <option value="ADMIN">Admin</option>
                                </select>

                                {selectedCustomer.id === currentUser.id && (
                                    <small>You cannot change your own role.</small>
                                )}
                            </div>

                            <button
                                className="customer-modal-status-btn"
                                onClick={() => updateCustomerStatus(selectedCustomer)}
                                disabled={updating}
                            >
                                {selectedCustomer.active
                                    ? "Deactivate Account"
                                    : "Activate Account"
                                }
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default AdminCustomers;