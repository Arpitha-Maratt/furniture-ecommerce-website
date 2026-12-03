
import { useState } from "react";
import {
    House,
    Layers,
    ShoppingBag,
    Palette,
    BookOpen,
    Headset,
    Heart,
    UserRound,
    GitCompareArrows,
    Menu,
    X,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="shared-navbar">
            <button
                className="shared-mobile-menu"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Toggle navigation"
            >
                {menuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>

            <Link to="/" className="shared-brand" onClick={closeMenu}>
                <span className="shared-brand-name">SRI DURGA</span>
                <span className="shared-brand-subtitle">
                    F U R N I T U R E
                </span>
            </Link>

            <nav className={`shared-nav-links ${menuOpen ? "open" : ""}`}>
                <Link to="/" onClick={closeMenu}>
                    <House size={17} />
                    Home
                </Link>

                <Link to="/#collections" onClick={closeMenu}>
                    <Layers size={17} />
                    Collections
                </Link>

                <Link to="/#products" onClick={closeMenu}>
                    <ShoppingBag size={17} />
                    Shop
                </Link>

                <Link to="/about-us#custom-design" onClick={closeMenu}>
                    <Palette size={17} />
                    Customize Design
                </Link>

                <Link to="/about-us#our-story" onClick={closeMenu}>
                    <BookOpen size={17} />
                    Our Story
                </Link>

                <Link to="/help" onClick={closeMenu}>
                    <Headset size={17} />
                    Help
                </Link>
            </nav>

            <div className="shared-nav-actions">
                <Link to="/my-profile" aria-label="My Profile" title="Profile">
                    <UserRound size={21} />
                </Link>

                <Link to="/wishlist" aria-label="Wishlist" title="Wishlist">
                    <Heart size={21} />
                </Link>

                <Link to="/compare" aria-label="Compare" title="Compare">
                    <GitCompareArrows size={21} />
                </Link>

                <Link to="/cart" aria-label="Shopping Cart" title="Cart">
                    <ShoppingBag size={21} />
                </Link>
            </div>
        </header>
    );
}

export default Navbar;
