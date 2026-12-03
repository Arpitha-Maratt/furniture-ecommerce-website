
import { useState, useEffect } from "react";
import {
    Search,
    ShoppingBag,
    Menu,
    Heart,
    ArrowRight,
    UserRound,
    Sofa,
    Armchair,
    BedDouble,
    Lamp,
    Truck,
    Palette,
    House,
    Layers,
    BookOpen,
    Headset,
} from "lucide-react";
import "./App.css";
import { Link } from "react-router-dom";
import api from "./api";

function App() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [products, setProducts] = useState([]);
    const [productsLoading, setProductsLoading] = useState(true);
    const [productsError, setProductsError] = useState("");

    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [profileOpen, setProfileOpen] = useState(false);

    const [wishlistedProducts, setWishlistedProducts] = useState([]);
    const [cartCount, setCartCount] = useState(0);

    const categories = [
        { name: "Living Room", icon: Sofa },
        { name: "Dining Room", icon: Armchair },
        { name: "Bedroom", icon: BedDouble },
        { name: "Lighting", icon: Lamp },
    ];

    // Product comparison
    const [compareProducts, setCompareProducts] = useState(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem("compareProducts") || "[]"
            );

            return Array.isArray(saved) ? saved.slice(0, 3) : [];
        } catch {
            return [];
        }
    });

    // Recently viewed products
    const [recentlyViewedProducts, setRecentlyViewedProducts] = useState(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem("recentlyViewedProducts")
            );

            return Array.isArray(saved) ? saved.slice(0, 6) : [];
        } catch {
            return [];
        }
    });

    const [currentUser, setCurrentUser] = useState(() => {
        const savedUser = localStorage.getItem("user");

        try {
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });

    // Fetch products
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get("/products");
                setProducts(response.data);
            } catch (error) {
                console.error("Error fetching products:", error);
                setProductsError("Unable to load products. Please try again.");
            } finally {
                setProductsLoading(false);
            }
        };

        fetchProducts();
    }, []);

    // Fetch wishlist
    useEffect(() => {
        const fetchWishlist = async () => {
            if (!localStorage.getItem("token")) {
                setWishlistedProducts([]);
                return;
            }

            try {
                const response = await api.get("/wishlist");

                setWishlistedProducts(
                    response.data.map((item) => item.productId)
                );
            } catch (error) {
                console.error("Error fetching wishlist:", error);
            }
        };

        fetchWishlist();
    }, []);

    // Fetch cart count
    useEffect(() => {
        const fetchCartCount = async () => {
            if (!localStorage.getItem("token")) {
                setCartCount(0);
                return;
            }

            try {
                const response = await api.get("/cart");
                const items = response.data.items || [];

                const totalItems = items.reduce(
                    (total, item) => total + Number(item.quantity || 0),
                    0
                );

                setCartCount(totalItems);
            } catch (error) {
                console.error("Error fetching cart count:", error);
            }
        };

        fetchCartCount();

        window.addEventListener("cartUpdated", fetchCartCount);

        return () => {
            window.removeEventListener("cartUpdated", fetchCartCount);
        };
    }, []);

    // Add or remove wishlist products
    const handleWishlistToggle = async (productId) => {
        if (!localStorage.getItem("token")) {
            alert("Please login to manage your wishlist.");
            return;
        }

        const isWishlisted = wishlistedProducts.includes(productId);

        try {
            if (isWishlisted) {
                await api.delete(`/wishlist/${productId}`);

                setWishlistedProducts((prev) =>
                    prev.filter((id) => id !== productId)
                );
            } else {
                await api.post(`/wishlist/${productId}`);

                setWishlistedProducts((prev) =>
                    prev.includes(productId) ? prev : [...prev, productId]
                );
            }
        } catch (error) {
            alert(
                error.response?.data?.message || "Unable to update wishlist."
            );
        }
    };

    // Add or remove products from comparison
    const handleCompareToggle = (product) => {
        const alreadySelected = compareProducts.some(
            (item) => Number(item.id) === Number(product.id)
        );

        let updatedProducts;

        if (alreadySelected) {
            updatedProducts = compareProducts.filter(
                (item) => Number(item.id) !== Number(product.id)
            );
        } else {
            if (compareProducts.length >= 3) {
                alert("You can compare up to 3 products at a time.");
                return;
            }

            updatedProducts = [...compareProducts, product];
        }

        setCompareProducts(updatedProducts);

        localStorage.setItem(
            "compareProducts",
            JSON.stringify(updatedProducts)
        );
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setCurrentUser(null);
        setWishlistedProducts([]);
        setCartCount(0);
        setProfileOpen(false);
    };

    // Filter products
    const filteredProducts = products.filter((product) =>
        `${product.name} ${product.category}`
            .toLowerCase()
            .includes(searchQuery.trim().toLowerCase())
    );

    const openSearch = () => {
        setSearchOpen(!searchOpen);
        setSearchQuery("");
    };

    return (
        <div className="store">

            {/* Announcement */}
            <div className="announcement">
                Complimentary delivery on orders above ₹25,000
            </div>

            {/* Navbar */}
            <header className="navbar">

                <button
                    className="mobile-menu"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle menu"
                >
                    <Menu size={23} />
                </button>

                <a href="#home" className="brand">
                    <span className="brand-name">SRI DURGA</span>
                    <span className="brand-subtitle">F U R N I T U R E</span>
                </a>

                {/* Main Navigation */}
                <nav className={menuOpen ? "nav-links open" : "nav-links"}>

                    <a href="#home" onClick={() => setMenuOpen(false)}>
                        <House size={20} strokeWidth={1.8} />
                        <span>Home</span>
                    </a>

                    <a href="#collections" onClick={() => setMenuOpen(false)}>
                        <Layers size={20} strokeWidth={1.8} />
                        <span>Collections</span>
                    </a>

                    <a href="#products" onClick={() => setMenuOpen(false)}>
                        <ShoppingBag size={20} strokeWidth={1.8} />
                        <span>Products</span>
                    </a>

                    <Link
                        to="/about-us#custom-design"
                        onClick={() => setMenuOpen(false)}
                    >
                        <Palette size={20} strokeWidth={1.8} />
                        <span>Customize Design</span>
                    </Link>

                    <a href="#about" onClick={() => setMenuOpen(false)}>
                        <BookOpen size={20} strokeWidth={1.8} />
                        <span>Our Story</span>
                    </a>

                    <Link to="/help" onClick={() => setMenuOpen(false)}>
                        <Headset size={20} strokeWidth={1.8} />
                        <span>Help Centre</span>
                    </Link>

                </nav>

                {/* Navbar Actions */}
                <div className="nav-actions">

                    <button
                        aria-label="Search"
                        onClick={openSearch}
                    >
                        <Search />
                    </button>

                    <button
                        aria-label="Profile"
                        onClick={() => setProfileOpen(!profileOpen)}
                    >
                        <UserRound />
                    </button>

                    <Link to="/wishlist" aria-label="Wishlist">
                        <Heart
                            color={
                                wishlistedProducts.length > 0
                                    ? "red"
                                    : "currentColor"
                            }
                            fill={
                                wishlistedProducts.length > 0
                                    ? "red"
                                    : "none"
                            }
                        />
                    </Link>

                    <Link
                        to="/compare"
                        className="compare-nav-link"
                        aria-label={`Compare, ${compareProducts.length}`}
                    >
                        <span className="compare-nav-text">Compare</span>

                        {compareProducts.length > 0 && (
                            <span className="compare-count">
                                {compareProducts.length}
                            </span>
                        )}
                    </Link>

                    <Link
                        to="/cart"
                        aria-label={`Cart, ${cartCount}`}
                        className="cart-icon-link"
                    >
                        <span className="cart-icon-wrapper">
                            <ShoppingBag />

                            {cartCount > 0 && (
                                <span className="cart-count">
                                    {cartCount}
                                </span>
                            )}
                        </span>
                    </Link>

                </div>
            </header>

            {/* Profile dropdown */}
            {profileOpen && (
                <div className="profile-dropdown">

                    {currentUser ? (
                        <>
                            <div className="profile-dropdown-heading">
                                <h3>
                                    Hello, {currentUser.firstName}!
                                </h3>
                                <p>{currentUser.email}</p>
                            </div>

                            <div className="profile-dropdown-links">

                                <Link
                                    to="/my-orders"
                                    onClick={() => setProfileOpen(false)}
                                >
                                    My Orders
                                </Link>

                                <Link
                                    to="/my-profile"
                                    onClick={() => setProfileOpen(false)}
                                >
                                    My Profile
                                </Link>

                                <Link
                                    to="/my-addresses"
                                    onClick={() => setProfileOpen(false)}
                                >
                                    My Addresses
                                </Link>

                                <Link
                                    to="/rewards"
                                    onClick={() => setProfileOpen(false)}
                                >
                                    Rewards Club
                                </Link>

                            </div>

                            <button onClick={handleLogout}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="profile-dropdown-heading">
                                <h3>Welcome</h3>
                                <p>Sign in to explore your account.</p>
                            </div>

                            <Link to="/login" className="profile-login-btn">
                                Login
                            </Link>

                            <Link to="/register" className="profile-login-btn">
                                Create Account
                            </Link>

                            <div className="profile-dropdown-links">
                                <p>My Orders</p>
                                <p>My Profile</p>
                            </div>
                        </>
                    )}

                </div>
            )}

            {/* Search panel */}
            {searchOpen && (
                <div className="search-panel">
                    <div className="search-box">

                        <Search size={20} />

                        <input
                            type="text"
                            placeholder="Search furniture..."
                            value={searchQuery}
                            onChange={(event) =>
                                setSearchQuery(event.target.value)
                            }
                            autoFocus
                        />

                        {searchQuery && (
                            <button onClick={() => setSearchQuery("")}>
                                Clear
                            </button>
                        )}

                        <button
                            onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery("");
                            }}
                            aria-label="Close search"
                        >
                            ✕
                        </button>

                    </div>
                </div>
            )}

            <main>

                {/* Hero */}
                <section className="hero" id="home">

                    <div className="hero-content">

                        <p className="eyebrow">
                            THE ART OF BEAUTIFUL LIVING
                        </p>

                        <h1>
                            Designed for
                            <br />
                            the <em>Beautiful</em>
                            <br />
                            Moments.
                        </h1>

                        <p className="hero-description">
                            Discover thoughtfully crafted furniture that
                            brings comfort, elegance and timeless beauty
                            into your home.
                        </p>

                        <a href="#products" className="primary-button">
                            Explore Collection
                            <ArrowRight size={17} />
                        </a>

                        <div className="hero-note">
                            <span className="note-line" />
                            MADE FOR LIVING
                        </div>

                    </div>

                    <div className="hero-image">

                        <img
                            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1600&q=90"
                            alt="Beautiful modern living room"
                        />

                        <div className="image-caption">
                            <span>THE ART OF LIVING</span>
                            <span>01 / 04</span>
                        </div>

                    </div>
                </section>

                {/* Trust strip */}
                <section className="trust-strip">

                    <div>
                        <span>✦</span> Thoughtful Craftsmanship
                    </div>

                    <div>
                        <span>✦</span> Premium Materials
                    </div>

                    <div>
                        <span>✦</span> Designed for Living
                    </div>

                </section>

                {/* Categories */}
                <section className="categories section" id="collections">

                    <div className="section-heading">

                        <div>
                            <p className="eyebrow">
                                FIND YOUR STYLE
                            </p>

                            <h2>
                                Explore Our <em>Collections</em>
                            </h2>
                        </div>

                        <a href="#products" className="text-link">
                            View All <ArrowRight size={16} />
                        </a>

                    </div>

                    <div className="category-grid">

                        {categories.map((category) => {
                            const Icon = category.icon;

                            return (
                                <a
                                    href="#products"
                                    className="category-card"
                                    key={category.name}
                                >
                                    <div className="category-icon">
                                        <Icon
                                            size={30}
                                            strokeWidth={1.3}
                                        />
                                    </div>

                                    <h3>{category.name}</h3>

                                    <span>
                                        Discover
                                        <ArrowRight size={14} />
                                    </span>
                                </a>
                            );
                        })}

                    </div>
                </section>

                {/* Products */}
                <section className="products section" id="products">

                    <div className="section-heading">

                        <div>
                            <p className="eyebrow">
                                CURATED FOR YOUR HOME
                            </p>

                            <h2>
                                Pieces Worth <em>Keeping</em>
                            </h2>
                        </div>

                        <a href="#collections" className="text-link">
                            Shop All <ArrowRight size={16} />
                        </a>

                    </div>

                    <div className="product-grid">

                        {productsLoading ? (
                            <p>Loading products...</p>

                        ) : productsError ? (
                            <p className="no-results">{productsError}</p>

                        ) : filteredProducts.length > 0 ? (

                            filteredProducts.map((product) => (
                                <article
                                    className="product-card"
                                    key={product.id}
                                >
                                    <div className="product-image">

                                        <Link
                                            to={`/products/${product.id}`}
                                            className="product-image-link"
                                        >
                                            <img
                                                src={
                                                    product.images?.[0]?.imageUrl ||
                                                    product.images?.[0]?.url ||
                                                    ""
                                                }
                                                alt={product.name}
                                            />
                                        </Link>

                                        {/* Compare button */}
                                        <button
                                            className={`compare-product-button ${
                                                compareProducts.some(
                                                    (item) =>
                                                        Number(item.id) ===
                                                        Number(product.id)
                                                )
                                                    ? "selected"
                                                    : ""
                                            }`}
                                            onClick={() =>
                                                handleCompareToggle(product)
                                            }
                                            aria-label={
                                                compareProducts.some(
                                                    (item) =>
                                                        Number(item.id) ===
                                                        Number(product.id)
                                                )
                                                    ? "Remove from comparison"
                                                    : "Add to comparison"
                                            }
                                            title={
                                                compareProducts.some(
                                                    (item) =>
                                                        Number(item.id) ===
                                                        Number(product.id)
                                                )
                                                    ? "Remove from comparison"
                                                    : "Add to comparison"
                                            }
                                        >
                                            {compareProducts.some(
                                                (item) =>
                                                    Number(item.id) ===
                                                    Number(product.id)
                                            )
                                                ? "Added"
                                                : "Compare"}
                                        </button>

                                        {/* Wishlist button */}
                                        <button
                                            className="wishlist-button"
                                            aria-label={
                                                wishlistedProducts.includes(
                                                    product.id
                                                )
                                                    ? "Remove from wishlist"
                                                    : "Add to wishlist"
                                            }
                                            onClick={() =>
                                                handleWishlistToggle(product.id)
                                            }
                                        >
                                            <Heart
                                                size={19}
                                                color={
                                                    wishlistedProducts.includes(
                                                        product.id
                                                    )
                                                        ? "red"
                                                        : "currentColor"
                                                }
                                                fill={
                                                    wishlistedProducts.includes(
                                                        product.id
                                                    )
                                                        ? "red"
                                                        : "none"
                                                }
                                            />
                                        </button>

                                    </div>

                                    <p className="product-category">
                                        {product.category}
                                    </p>

                                    <h3>{product.name}</h3>

                                    <div className="product-bottom">

                                        <strong>
                                            {Number(
                                                product.price
                                            ).toLocaleString("en-IN", {
                                                style: "currency",
                                                currency: "INR",
                                                maximumFractionDigits: 0,
                                            })}
                                        </strong>

                                        <Link
                                            to={`/products/${product.id}`}
                                            aria-label={`View product ${product.name}`}
                                        >
                                            <ArrowRight size={18} />
                                        </Link>

                                    </div>
                                </article>
                            ))

                        ) : (
                            <p className="no-results">
                                No products found.
                            </p>
                        )}

                    </div>
                </section>

                {/* Recently Viewed Products */}
                {recentlyViewedProducts.length > 0 && (
                    <section className="products section recently-viewed">

                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">
                                    PICK UP WHERE YOU LEFT OFF
                                </p>

                                <h2>
                                    Recently <em>Viewed</em>
                                </h2>
                            </div>
                        </div>

                        <div className="product-grid">

                            {recentlyViewedProducts.map((product) => {
                                const productImage =
                                    product.images?.find(
                                        (image) => image.primaryImage
                                    )?.imageUrl ||
                                    product.images?.[0]?.imageUrl ||
                                    product.images?.[0]?.url ||
                                    "";

                                return (
                                    <article
                                        className="product-card"
                                        key={product.id}
                                    >
                                        <Link
                                            to={`/products/${product.id}`}
                                            className="recently-viewed-image"
                                        >
                                            <img
                                                src={productImage}
                                                alt={product.name}
                                            />
                                        </Link>

                                        <p className="product-category">
                                            {product.category}
                                        </p>

                                        <h3>{product.name}</h3>

                                        <div className="product-bottom">

                                            <strong>
                                                {Number(
                                                    product.price
                                                ).toLocaleString("en-IN", {
                                                    style: "currency",
                                                    currency: "INR",
                                                    maximumFractionDigits: 0,
                                                })}
                                            </strong>

                                            <Link
                                                to={`/products/${product.id}`}
                                                aria-label={`View product ${product.name}`}
                                            >
                                                <ArrowRight size={18} />
                                            </Link>

                                        </div>
                                    </article>
                                );
                            })}

                        </div>
                    </section>
                )}

                {/* Story */}
                <section className="story" id="about">

                    <div className="story-image">
                        <img
                            src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1100&q=85"
                            alt="Elegant home interior"
                        />
                    </div>

                    <div className="story-content">

                        <p className="eyebrow">
                            THE SRI DURGA PROMISE
                        </p>

                        <h2>
                            A home should feel <em>like you.</em>
                        </h2>

                        <p>
                            We believe furniture is more than what fills a
                            room. It is where memories are made, conversations
                            happen, and everyday moments become special.
                        </p>

                        <Link to="/about-us" className="primary-button">
                            Discover Our Story
                            <ArrowRight size={17} />
                        </Link>

                    </div>
                </section>

                {/* Newsletter */}
                <section className="newsletter">

                    <p className="eyebrow">
                        INSPIRATION, DELIVERED
                    </p>

                    <h2>
                        Make Yourself <em>At Home</em>
                    </h2>

                    <p>
                        Get inspired with beautiful furniture ideas and
                        exclusive updates from Sri Durga Furniture.
                    </p>

                    <form onSubmit={(event) => event.preventDefault()}>

                        <input
                            type="email"
                            placeholder="Enter your email address"
                            required
                        />

                        <button type="submit">
                            Subscribe
                            <ArrowRight size={16} />
                        </button>

                    </form>
                </section>

            </main>

            {/* Footer */}
            <footer className="footer">

                <a href="#home" className="brand footer-brand">
                    <span className="brand-name">SRI DURGA</span>
                    <span className="brand-subtitle">
                        F U R N I T U R E
                    </span>
                </a>

                <p>Thoughtfully crafted furniture for beautiful living.</p>

                <span>
                    © 2026 Sri Durga Furniture. All Rights Reserved.
                </span>

            </footer>

            {/* Delivery message */}
            <div className="delivery-message">

                <Truck size={21} />

                <div>
                    <strong>
                        Thoughtful Delivery
                    </strong>

                    <span>
                        Complimentary delivery on orders above ₹25,000
                    </span>
                </div>

            </div>

        </div>
    );
}

export default App;
