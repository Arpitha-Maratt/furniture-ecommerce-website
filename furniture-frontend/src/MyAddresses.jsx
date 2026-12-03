
import { useEffect, useState } from "react";
import {
    MapPin,
    Plus,
    Pencil,
    Trash2,
    Star,
    Navigation,
    ExternalLink
} from "lucide-react";
import api from "./api";
import "./MyAddresses.css";

const initialForm = {
    fullName: "",
    phoneNumber: "",
    houseNumber: "",
    street: "",
    landmark: "",
    city: "",
    state: "",
    country: "India",
    pincode: "",
    latitude: null,
    longitude: null,
    googleMapsLink: "",
    addressType: "HOME",
    defaultAddress: false
};

function MyAddresses() {
    const [addresses, setAddresses] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [locationLoading, setLocationLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const fetchAddresses = async () => {
        try {
            const response = await api.get("/addresses");
            setAddresses(response.data);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load addresses.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, []);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
            ...(name === "googleMapsLink"
                ? { latitude: null, longitude: null }
                : {})
        }));
    };

    const openAddForm = () => {
        setForm(initialForm);
        setEditingId(null);
        setError("");
        setMessage("");
        setShowForm(true);
    };

    const openEditForm = (address) => {
        setForm({
            fullName: address.fullName || "",
            phoneNumber: address.phoneNumber || "",
            houseNumber: address.houseNumber || "",
            street: address.street || "",
            landmark: address.landmark || "",
            city: address.city || "",
            state: address.state || "",
            country: address.country || "India",
            pincode: address.pincode || "",
            latitude: address.latitude ?? null,
            longitude: address.longitude ?? null,
            googleMapsLink: address.googleMapsLink || "",
            addressType: address.addressType || "HOME",
            defaultAddress: address.defaultAddress || false
        });

        setEditingId(address.id);
        setError("");
        setMessage("");
        setShowForm(true);
    };

    const handleGetCurrentLocation = () => {
        setError("");
        setMessage("");

        if (!navigator.geolocation) {
            setError("Your browser does not support location sharing.");
            return;
        }

        setLocationLoading(true);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                const googleMapsLink =
                    `https://www.google.com/maps?q=${latitude},${longitude}`;

                setForm((previous) => ({
                    ...previous,
                    latitude,
                    longitude,
                    googleMapsLink
                }));

                setLocationLoading(false);
                setMessage("Current location captured successfully!");
            },
            (locationError) => {
                let errorMessage = "Unable to get your current location.";

                if (locationError.code === 1) {
                    errorMessage =
                        "Location permission denied. Please allow location access in your browser.";
                } else if (locationError.code === 2) {
                    errorMessage =
                        "Your current location is unavailable. Please try again.";
                } else if (locationError.code === 3) {
                    errorMessage =
                        "Location request timed out. Please try again.";
                }

                setError(errorMessage);
                setLocationLoading(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setMessage("");

        if (!/^[0-9]{10}$/.test(form.phoneNumber)) {
            setError("Phone number must contain exactly 10 digits.");
            return;
        }

        if (!/^[0-9]{6}$/.test(form.pincode)) {
            setError("Pincode must contain exactly 6 digits.");
            return;
        }

        if (form.googleMapsLink && form.googleMapsLink.length > 500) {
            setError("Google Maps link cannot exceed 500 characters.");
            return;
        }

        setSaving(true);

        try {
            if (editingId) {
                await api.put(`/addresses/${editingId}`, form);
                setMessage("Address updated successfully!");
            } else {
                await api.post("/addresses", form);
                setMessage("Address added successfully!");
            }

            setShowForm(false);
            setForm(initialForm);
            setEditingId(null);
            await fetchAddresses();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to save address.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (addressId) => {
        if (!window.confirm("Are you sure you want to delete this address?")) {
            return;
        }

        setError("");
        setMessage("");

        try {
            await api.delete(`/addresses/${addressId}`);
            setMessage("Address deleted successfully!");
            await fetchAddresses();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete address.");
        }
    };

    const handleSetDefault = async (addressId) => {
        setError("");
        setMessage("");

        try {
            await api.patch(`/addresses/${addressId}/default`);
            setMessage("Default address updated successfully!");
            await fetchAddresses();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update default address.");
        }
    };

    if (loading) {
        return (
            <div className="my-addresses-message">
                Loading your addresses...
            </div>
        );
    }

    return (
        <main className="my-addresses-page">
            <header className="my-addresses-header">
                <span>YOUR ACCOUNT</span>
                <h1>My Addresses</h1>
                <p>Manage your delivery addresses.</p>
            </header>

            <div className="my-addresses-toolbar">
                <p>
                    {addresses.length} saved address
                    {addresses.length !== 1 ? "es" : ""}
                </p>

                <button onClick={openAddForm}>
                    <Plus size={17} /> Add New Address
                </button>
            </div>

            {error && <p className="my-addresses-error">{error}</p>}
            {message && <p className="my-addresses-success">{message}</p>}

            {showForm && (
                <section className="my-addresses-form-card">
                    <h2>{editingId ? "Edit Address" : "Add New Address"}</h2>

                    <form onSubmit={handleSubmit}>
                        <div className="my-addresses-form-grid">
                            <div>
                                <label>Full Name</label>
                                <input
                                    name="fullName"
                                    value={form.fullName}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div>
                                <label>Phone Number</label>
                                <input
                                    name="phoneNumber"
                                    type="tel"
                                    value={form.phoneNumber}
                                    onChange={handleChange}
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    required
                                />
                            </div>

                            <div>
                                <label>House / Flat Number</label>
                                <input
                                    name="houseNumber"
                                    value={form.houseNumber}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div>
                                <label>Street</label>
                                <input
                                    name="street"
                                    value={form.street}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div>
                                <label>Landmark (Optional)</label>
                                <input
                                    name="landmark"
                                    value={form.landmark}
                                    onChange={handleChange}
                                />
                            </div>

                            <div>
                                <label>City</label>
                                <input
                                    name="city"
                                    value={form.city}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div>
                                <label>State</label>
                                <input
                                    name="state"
                                    value={form.state}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div>
                                <label>Country</label>
                                <input
                                    name="country"
                                    value={form.country}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div>
                                <label>Pincode</label>
                                <input
                                    name="pincode"
                                    value={form.pincode}
                                    onChange={handleChange}
                                    maxLength={6}
                                    pattern="[0-9]{6}"
                                    required
                                />
                            </div>

                            <div>
                                <label>Address Type</label>
                                <select
                                    name="addressType"
                                    value={form.addressType}
                                    onChange={handleChange}
                                >
                                    <option value="HOME">Home</option>
                                    <option value="WORK">Work</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                        </div>

                        <div className="my-address-location-section">
                            <h3>
                                <MapPin size={19} />
                                Delivery Location
                            </h3>

                            <p>
                                Share your current location to help us find your
                                delivery address easily.
                            </p>

                            <button
                                type="button"
                                className="my-address-location-button"
                                onClick={handleGetCurrentLocation}
                                disabled={locationLoading}
                            >
                                <Navigation size={17} />
                                {locationLoading
                                    ? "Getting Location..."
                                    : "Use Current Location"}
                            </button>

                            {form.latitude != null && form.longitude != null && (
                                <p className="my-address-location-coordinates">
                                    <MapPin size={15} />
                                    Location captured: {form.latitude.toFixed(6)},
                                    {" "}{form.longitude.toFixed(6)}
                                </p>
                            )}

                            <div className="my-address-maps-input">
                                <label>Google Maps Link (Optional)</label>
                                <input
                                    type="url"
                                    name="googleMapsLink"
                                    value={form.googleMapsLink}
                                    onChange={handleChange}
                                    maxLength={500}
                                    placeholder="Paste your Google Maps location link"
                                />
                                <small>
                                    You can paste a Google Maps link manually
                                    or use the current location button.
                                </small>
                            </div>

                            {form.googleMapsLink && (
                                <a
                                    href={form.googleMapsLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="my-address-location-preview"
                                >
                                    <ExternalLink size={15} />
                                    Preview Location
                                </a>
                            )}
                        </div>

                        <label className="my-addresses-default-checkbox">
                            <input
                                type="checkbox"
                                name="defaultAddress"
                                checked={form.defaultAddress}
                                onChange={handleChange}
                            />
                            Set as default address
                        </label>

                        <div className="my-addresses-form-actions">
                            <button
                                type="button"
                                className="my-addresses-cancel"
                                onClick={() => {
                                    setShowForm(false);
                                    setError("");
                                    setMessage("");
                                }}
                            >
                                Cancel
                            </button>

                            <button type="submit" disabled={saving}>
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Address"
                                        : "Save Address"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {addresses.length === 0 ? (
                <div className="my-addresses-empty">
                    <MapPin size={38} />
                    <h2>No saved addresses</h2>
                    <p>Add an address to make checkout easier.</p>
                </div>
            ) : (
                <div className="my-addresses-grid">
                    {addresses.map((address) => (
                        <article className="my-address-card" key={address.id}>
                            <div className="my-address-card-top">
                                <span className="my-address-type">
                                    {address.addressType}
                                </span>

                                {address.defaultAddress && (
                                    <span className="my-address-default">
                                        <Star size={13} /> Default
                                    </span>
                                )}
                            </div>

                            <h2>{address.fullName}</h2>
                            <p>{address.houseNumber}, {address.street}</p>

                            {address.landmark && (
                                <p>Near {address.landmark}</p>
                            )}

                            <p>
                                {address.city}, {address.state} - {address.pincode}
                            </p>

                            <p>{address.country}</p>
                            <p className="my-address-phone">
                                Phone: {address.phoneNumber}
                            </p>

                            {address.googleMapsLink && (
                                <a
                                    href={address.googleMapsLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="my-address-view-location"
                                >
                                    <MapPin size={16} />
                                    View Delivery Location
                                    <ExternalLink size={13} />
                                </a>
                            )}

                            <div className="my-address-actions">
                                <button onClick={() => openEditForm(address)}>
                                    <Pencil size={15} /> Edit
                                </button>

                                {!address.defaultAddress && (
                                    <button onClick={() => handleSetDefault(address.id)}>
                                        <Star size={15} /> Set Default
                                    </button>
                                )}

                                <button
                                    className="my-address-delete"
                                    onClick={() => handleDelete(address.id)}
                                >
                                    <Trash2 size={15} /> Delete
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
}

export default MyAddresses;
