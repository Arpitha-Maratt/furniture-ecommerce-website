
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./index.css";
import App from "./App.jsx";
import Login from "./Login.jsx";
import Register from "./Register.jsx";
import ForgotPassword from "./ForgotPassword.jsx";
import ResetPassword from "./ResetPassword.jsx";
import ProductDetails from "./ProductDetails.jsx";
import Cart from "./Cart.jsx";
import Checkout from "./Checkout.jsx";
import OrderConfirmation from "./OrderConfirmation.jsx";
import MyOrders from "./MyOrders.jsx";
import MyProfile from "./MyProfile.jsx";
import MyAddresses from "./MyAddresses.jsx";
import Wishlist from "./Wishlist.jsx";
import Compare from "./Compare.jsx";
import AdminDashboard from "./AdminDashboard.jsx";
import AdminRoute from "./AdminRoute.jsx";
import AdminProducts from "./AdminProducts.jsx";
import AdminOrders from "./AdminOrders.jsx";
import AdminCustomers from "./AdminCustomers.jsx";
import AdminReviews from "./AdminReviews.jsx";
import Rewards from "./Rewards";
import Help from "./Help.jsx";
import AboutUs from "./AboutUs.jsx";
import CustomerLayout from "./CustomerLayout.jsx";
import ContactEnquiries from "./ContactEnquiries.jsx";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>

            <Routes>
                {/* Homepage - keeps its existing navbar */}
                <Route path="/" element={<App />} />

                {/* Customer pages - shared navbar */}
                <Route element={<CustomerLayout />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/products/:id" element={<ProductDetails />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route
                        path="/order-confirmation/:orderId"
                        element={<OrderConfirmation />}
                    />
                    <Route path="/my-orders" element={<MyOrders />} />
                    <Route path="/my-profile" element={<MyProfile />} />
                    <Route path="/my-addresses" element={<MyAddresses />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/compare" element={<Compare />} />
                    <Route path="/rewards" element={<Rewards />} />
                    <Route path="/help" element={<Help />} />
                    <Route path="/about-us" element={<AboutUs />} />
                </Route>

                {/* Admin pages - separate from customer navbar */}
                <Route
                    path="/admin/dashboard"
                    element={
                        <AdminRoute>
                            <AdminDashboard />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/products"
                    element={
                        <AdminRoute>
                            <AdminProducts />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/orders"
                    element={
                        <AdminRoute>
                            <AdminOrders />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/customers"
                    element={
                        <AdminRoute>
                            <AdminCustomers />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/reviews"
                    element={
                        <AdminRoute>
                            <AdminReviews />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/contact-enquiries"
                    element={
                        <AdminRoute>
                            <ContactEnquiries />
                        </AdminRoute>
                    }
                />
            </Routes>

        </BrowserRouter>
    </StrictMode>
);
