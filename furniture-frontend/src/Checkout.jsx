
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    MapPin,
    Tag,
    ShoppingBag,
    CreditCard,
    Gift
} from "lucide-react";
import api from "./api";
import "./Checkout.css";

function Checkout() {
    const navigate = useNavigate();

    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [addressSaving, setAddressSaving] = useState(false);
    const [addressMessage, setAddressMessage] = useState("");
    const [couponCode, setCouponCode] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState("");
    const [couponMessage, setCouponMessage] = useState("");

    const [paymentMethod, setPaymentMethod] = useState("CASH_ON_DELIVERY");
    const [upiApp, setUpiApp] = useState("");

    const [placingOrder, setPlacingOrder] = useState(false);
    const [orderMessage, setOrderMessage] = useState("");
    const [placedOrder, setPlacedOrder] = useState(null);

    const [availableRewardPoints, setAvailableRewardPoints] = useState(0);
    const [rewardPointsToRedeem, setRewardPointsToRedeem] = useState(0);
    const [rewardMessage, setRewardMessage] = useState("");

    const [addressForm, setAddressForm] = useState({
        fullName: "",
        phoneNumber: "",
        houseNumber: "",
        street: "",
        landmark: "",
        city: "",
        state: "",
        country: "India",
        pincode: "",
        addressType: "HOME",
        defaultAddress: false
    });

    useEffect(() => {
        const fetchCheckoutData = async () => {
            try {
                const [addressResponse, cartResponse] = await Promise.all([
                    api.get("/addresses"),
                    api.get("/cart")
                ]);

                const addressList = addressResponse.data || [];

                setAddresses(addressList);

                const defaultAddress = addressList.find(
                    (address) => address.defaultAddress
                );

                setSelectedAddress(
                    defaultAddress?.id || addressList[0]?.id || null
                );

                setCart(cartResponse.data);

                try {
                    const rewardResponse = await api.get("/rewards/balance");

                    setAvailableRewardPoints(
                        rewardResponse.data.availablePoints || 0
                    );
                } catch (rewardError) {
                    console.error(
                        "Unable to load reward points:",
                        rewardError
                    );
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load checkout details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCheckoutData();
    }, []);

    const handleAddressChange = (event) => {
        const { name, value, type, checked } = event.target;

        setAddressForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const items = cart?.items || [];

    const subtotal = items.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const maximumRedeemablePoints = Math.min(
        availableRewardPoints,
        Math.floor(subtotal)
    );

    const rewardDiscount = Math.min(
        rewardPointsToRedeem,
        maximumRedeemablePoints
    );

    const estimatedTotal = Math.max(0, subtotal - rewardDiscount);

    const handleRewardPointsChange = (event) => {
        const value = event.target.value;

        if (value === "") {
            setRewardPointsToRedeem(0);
            setRewardMessage("");
            return;
        }

        const points = Number(value);

        if (!Number.isInteger(points) || points < 0) {
            setRewardMessage("Please enter a valid whole number of points.");
            return;
        }

        if (points > availableRewardPoints) {
            setRewardMessage(
                `You have only ${availableRewardPoints} reward points available.`
            );
            return;
        }

        if (points > Math.floor(subtotal)) {
            setRewardMessage(
                "Reward points cannot exceed your order subtotal."
            );
            return;
        }

        setRewardPointsToRedeem(points);
        setRewardMessage(
            points > 0
                ? `${points} points applied successfully!`
                : ""
        );
    };

    const handlePlaceOrder = async () => {
        if (!selectedAddress) {
            setOrderMessage("Please select a delivery address.");
            return;
        }

        if (!items.length) {
            setOrderMessage("Your cart is empty.");
            return;
        }

        if (paymentMethod === "UPI" && !upiApp) {
            setOrderMessage("Please select your preferred UPI app.");
            return;
        }

        setPlacingOrder(true);
        setOrderMessage("");

        let orderResponse;

        // Step 1: Create the order
        try {
            orderResponse = await api.post("/orders", {
                addressId: selectedAddress,
                couponCode: appliedCoupon || null,
                rewardPointsToRedeem: rewardPointsToRedeem
            });

            setPlacedOrder(orderResponse.data);
        } catch (err) {
            setOrderMessage(
                err.response?.data?.message ||
                "Unable to place your order. Please try again."
            );

            setPlacingOrder(false);
            return;
        }

        // Step 2: Create the payment record
        try {
            await api.post("/payments", {
                orderId: orderResponse.data.id,
                paymentMethod: paymentMethod
            });

            navigate(`/order-confirmation/${orderResponse.data.id}`);
        } catch {
            setOrderMessage(
                `Your order was created successfully (Order ID: ${
                    orderResponse.data.id
                }), but the payment record could not be created. Please contact support.`
            );
        } finally {
            setPlacingOrder(false);
        }
    };

    const handleAddressSubmit = async (event) => {
        event.preventDefault();

        setAddressSaving(true);
        setAddressMessage("");

        try {
            const response = await api.post("/addresses", addressForm);

            setAddresses((previous) => [...previous, response.data]);
            setSelectedAddress(response.data.id);
            setShowAddressForm(false);

            setAddressForm({
                fullName: "",
                phoneNumber: "",
                houseNumber: "",
                street: "",
                landmark: "",
                city: "",
                state: "",
                country: "India",
                pincode: "",
                addressType: "HOME",
                defaultAddress: false
            });
        } catch (err) {
            setAddressMessage(
                err.response?.data?.message ||
                "Unable to save address. Please check your details."
            );
        } finally {
            setAddressSaving(false);
        }
    };

    if (loading) {
        return <div className="checkout-loading">Loading checkout...</div>;
    }

    if (error) {
        return <div className="checkout-error">{error}</div>;
    }

    return (
        <main className="checkout-page">
            <div className="checkout-heading">
                <span>SECURE CHECKOUT</span>
                <h1>Complete Your Order</h1>
                <p>Just a few more steps to bring beautiful living home.</p>
            </div>

            <div className="checkout-layout">
                <section className="checkout-main">

                    {/* Delivery Address */}
                    <div className="checkout-section">
                        <h2><MapPin size={20} /> Delivery Address</h2>

                        {addresses.length === 0 ? (
                            <p>No saved addresses found.</p>
                        ) : (
                            addresses.map((address) => (
                                <label
                                    className={`checkout-address ${
                                        selectedAddress === address.id
                                            ? "selected"
                                            : ""
                                    }`}
                                    key={address.id}
                                >
                                    <input
                                        type="radio"
                                        name="deliveryAddress"
                                        checked={selectedAddress === address.id}
                                        onChange={() =>
                                            setSelectedAddress(address.id)
                                        }
                                    />

                                    <div>
                                        <strong>{address.fullName}</strong>
                                        <p>
                                            {address.houseNumber}, {address.street}
                                        </p>
                                        <p>
                                            {address.city}, {address.state} - {address.pincode}
                                        </p>
                                        <p>{address.phoneNumber}</p>
                                        <span>{address.addressType}</span>
                                    </div>
                                </label>
                            ))
                        )}

                        {!showAddressForm ? (
                            <button
                                className="checkout-secondary-button"
                                onClick={() => setShowAddressForm(true)}
                            >
                                + Add New Address
                            </button>
                        ) : (
                            <form
                                className="checkout-address-form"
                                onSubmit={handleAddressSubmit}
                            >
                                <h3>Add Delivery Address</h3>

                                <input
                                    name="fullName"
                                    placeholder="Full Name"
                                    value={addressForm.fullName}
                                    onChange={handleAddressChange}
                                    required
                                    maxLength={100}
                                />

                                <input
                                    name="phoneNumber"
                                    placeholder="10-digit Phone Number"
                                    value={addressForm.phoneNumber}
                                    onChange={handleAddressChange}
                                    required
                                    pattern="[0-9]{10}"
                                    maxLength={10}
                                />

                                <input
                                    name="houseNumber"
                                    placeholder="House / Flat Number"
                                    value={addressForm.houseNumber}
                                    onChange={handleAddressChange}
                                    required
                                />

                                <input
                                    name="street"
                                    placeholder="Street / Area"
                                    value={addressForm.street}
                                    onChange={handleAddressChange}
                                    required
                                />

                                <input
                                    name="landmark"
                                    placeholder="Landmark (Optional)"
                                    value={addressForm.landmark}
                                    onChange={handleAddressChange}
                                />

                                <input
                                    name="city"
                                    placeholder="City"
                                    value={addressForm.city}
                                    onChange={handleAddressChange}
                                    required
                                />

                                <input
                                    name="state"
                                    placeholder="State"
                                    value={addressForm.state}
                                    onChange={handleAddressChange}
                                    required
                                />

                                <input
                                    name="country"
                                    placeholder="Country"
                                    value={addressForm.country}
                                    onChange={handleAddressChange}
                                    required
                                />

                                <input
                                    name="pincode"
                                    placeholder="6-digit Pincode"
                                    value={addressForm.pincode}
                                    onChange={handleAddressChange}
                                    required
                                    pattern="[0-9]{6}"
                                    maxLength={6}
                                />

                                <select
                                    name="addressType"
                                    value={addressForm.addressType}
                                    onChange={handleAddressChange}
                                    required
                                >
                                    <option value="HOME">Home</option>
                                    <option value="WORK">Work</option>
                                    <option value="OTHER">Other</option>
                                </select>

                                <label className="checkout-default-address">
                                    <input
                                        type="checkbox"
                                        name="defaultAddress"
                                        checked={addressForm.defaultAddress}
                                        onChange={handleAddressChange}
                                    />
                                    Set as default address
                                </label>

                                {addressMessage && (
                                    <p className="checkout-error">
                                        {addressMessage}
                                    </p>
                                )}

                                <div className="checkout-form-actions">
                                    <button
                                        type="submit"
                                        className="checkout-secondary-button"
                                        disabled={addressSaving}
                                    >
                                        {addressSaving ? "Saving..." : "Save Address"}
                                    </button>

                                    <button
                                        type="button"
                                        className="checkout-cancel-button"
                                        onClick={() => setShowAddressForm(false)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>

                    {/* Coupon Code */}
                    <div className="checkout-section">
                        <h2><Tag size={20} /> Coupon Code</h2>

                        <p>Have a coupon? Enter your code at checkout.</p>

                        <div className="checkout-coupon-form">
                            <input
                                type="text"
                                placeholder="Enter coupon code"
                                value={couponCode}
                                onChange={(event) => {
                                    setCouponCode(event.target.value.toUpperCase());
                                    setCouponMessage("");
                                }}
                                disabled={!!appliedCoupon}
                            />

                            <button
                                type="button"
                                onClick={() => {
                                    if (!couponCode.trim()) {
                                        setCouponMessage("Please enter a coupon code.");
                                        return;
                                    }

                                    setCouponMessage(
                                        "Coupon will be validated when you place your order."
                                    );

                                    setAppliedCoupon(couponCode.trim());
                                }}
                                disabled={!!appliedCoupon}
                            >
                                Apply
                            </button>

                            {appliedCoupon && (
                                <button
                                    type="button"
                                    className="checkout-remove-coupon"
                                    onClick={() => {
                                        setAppliedCoupon("");
                                        setCouponCode("");
                                        setCouponMessage("");
                                    }}
                                >
                                    Remove
                                </button>
                            )}
                        </div>

                        {couponMessage && (
                            <p className="checkout-coupon-message">
                                {couponMessage}
                            </p>
                        )}
                    </div>

                    {/* Rewards Club */}
                    <div className="checkout-section">
                        <h2><Gift size={20} /> Rewards Club</h2>

                        <p>
                            You have <strong>{availableRewardPoints}</strong> reward points available.
                        </p>

                        <p>
                            Every 1 reward point gives you ₹1 discount.
                        </p>

                        <div className="checkout-coupon-form">
                            <input
                                type="number"
                                min="0"
                                max={maximumRedeemablePoints}
                                placeholder="Enter points to redeem"
                                value={rewardPointsToRedeem || ""}
                                onChange={handleRewardPointsChange}
                            />

                            <button
                                type="button"
                                onClick={() => {
                                    setRewardPointsToRedeem(maximumRedeemablePoints);

                                    setRewardMessage(
                                        maximumRedeemablePoints > 0
                                            ? `${maximumRedeemablePoints} points applied successfully!`
                                            : "No reward points available to redeem."
                                    );
                                }}
                                disabled={maximumRedeemablePoints === 0}
                            >
                                Use Maximum
                            </button>
                        </div>

                        {rewardMessage && (
                            <p className="checkout-coupon-message">
                                {rewardMessage}
                            </p>
                        )}

                        {rewardPointsToRedeem > 0 && (
                            <button
                                type="button"
                                className="checkout-remove-coupon"
                                onClick={() => {
                                    setRewardPointsToRedeem(0);
                                    setRewardMessage("");
                                }}
                            >
                                Remove Reward Points
                            </button>
                        )}
                    </div>

                    {/* Payment Method */}
                    <div className="checkout-section">
                        <h2><CreditCard size={20} /> Payment Method</h2>

                        <div className="checkout-payment-options">
                            {[
                                {
                                    value: "CASH_ON_DELIVERY",
                                    label: "Cash on Delivery"
                                },
                                {
                                    value: "UPI",
                                    label: "UPI"
                                },
                                {
                                    value: "CREDIT_CARD",
                                    label: "Credit Card"
                                },
                                {
                                    value: "DEBIT_CARD",
                                    label: "Debit Card"
                                },
                                {
                                    value: "NET_BANKING",
                                    label: "Net Banking"
                                }
                            ].map((method) => (
                                <label
                                    className={`checkout-payment-option ${
                                        paymentMethod === method.value
                                            ? "selected"
                                            : ""
                                    }`}
                                    key={method.value}
                                >
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value={method.value}
                                        checked={paymentMethod === method.value}
                                        onChange={() => {
                                            setPaymentMethod(method.value);
                                            setUpiApp("");
                                            setOrderMessage("");
                                        }}
                                    />

                                    <span>{method.label}</span>
                                </label>
                            ))}
                        </div>

                        {/* UPI App Selection */}
                        {paymentMethod === "UPI" && (
                            <div className="checkout-upi-section">
                                <h3>Choose Your UPI App</h3>

                                <p>
                                    Select your preferred payment application.
                                </p>

                                <div className="checkout-upi-options">
                                    {[
                                        {
                                            value: "GOOGLE_PAY",
                                            label: "Google Pay",
                                            icon: "G"
                                        },
                                        {
                                            value: "PHONEPE",
                                            label: "PhonePe",
                                            icon: "P"
                                        },
                                        {
                                            value: "PAYTM",
                                            label: "Paytm",
                                            icon: "P"
                                        },
                                        {
                                            value: "BHIM",
                                            label: "BHIM UPI",
                                            icon: "B"
                                        },
                                        {
                                            value: "OTHER",
                                            label: "Other UPI App",
                                            icon: "↗"
                                        }
                                    ].map((app) => (
                                        <label
                                            key={app.value}
                                            className={`checkout-upi-option ${
                                                upiApp === app.value
                                                    ? "selected"
                                                    : ""
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="upiApp"
                                                value={app.value}
                                                checked={upiApp === app.value}
                                                onChange={() => {
                                                    setUpiApp(app.value);
                                                    setOrderMessage("");
                                                }}
                                            />

                                            <span className="checkout-upi-icon">
                                                {app.icon}
                                            </span>

                                            <span>{app.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        <p className="checkout-payment-note">
                            Online payment options are not yet connected to a payment gateway.
                            Selecting them will currently create a pending payment record.
                        </p>
                    </div>
                </section>

                {/* Order Summary */}
                <aside className="checkout-summary">
                    <h2><ShoppingBag size={20} /> Order Summary</h2>

                    <div className="checkout-items">
                        {items.map((item) => (
                            <div className="checkout-item" key={item.id}>
                                <span>
                                    {item.productName} × {item.quantity}
                                </span>

                                <strong>
                                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                                </strong>
                            </div>
                        ))}
                    </div>

                    <div className="checkout-total-row">
                        <span>Subtotal</span>
                        <strong>
                            ₹{subtotal.toLocaleString("en-IN")}
                        </strong>
                    </div>

                    <div className="checkout-total-row">
                        <span>Reward Discount</span>
                        <strong>
                            - ₹{rewardDiscount.toLocaleString("en-IN")}
                        </strong>
                    </div>

                    <div className="checkout-grand-total">
                        <span>Estimated Total</span>
                        <strong>
                            ₹{estimatedTotal.toLocaleString("en-IN")}
                        </strong>
                    </div>

                    <p className="checkout-payment-note">
                        Any coupon discount will be calculated by the server when your order is placed.
                        Reward points cannot exceed the amount remaining after that discount.
                    </p>

                    {orderMessage && (
                        <p className="checkout-order-message">
                            {orderMessage}
                        </p>
                    )}

                    <button
                        type="button"
                        className="checkout-place-order"
                        onClick={handlePlaceOrder}
                        disabled={
                            placingOrder ||
                            !!placedOrder ||
                            items.length === 0
                        }
                    >
                        {placingOrder
                            ? "Processing Order..."
                            : "Place Order"}
                    </button>
                </aside>
            </div>
        </main>
    );
}

export default Checkout;
