
import { useState } from "react";
import {
    MapPin,
    Phone,
    Mail,
    MessageCircle,
    Truck,
    Sofa,
    Palette,
    Camera,
    Clock,
    Users,
    ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./AboutUs.css";

function AboutUs() {
    const [homePhoto, setHomePhoto] = useState(null);
    const [customerName, setCustomerName] = useState("");
    const [customerPhone, setCustomerPhone] = useState("");

    const handlePhotoChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            event.target.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            alert("Please select an image smaller than 10 MB.");
            event.target.value = "";
            return;
        }

        setHomePhoto(URL.createObjectURL(file));
    };

    const handleWhatsAppEnquiry = () => {
        if (!customerName.trim() || !customerPhone.trim()) {
            alert("Please enter your name and phone number.");
            return;
        }

        const phone = customerPhone.trim();

        if (!/^[0-9+\s()-]{7,15}$/.test(phone)) {
            alert("Please enter a valid phone number.");
            return;
        }

        if (!homePhoto) {
            alert("Please upload a photo of your home first.");
            return;
        }

        const whatsappNumber = "918904371748";

        const message = encodeURIComponent(
            `Hello Sri Durga Furniture!

I would like furniture suggestions for my home.

Name: ${customerName.trim()}
Phone: ${phone}

I have selected a photo of my room on your website. I will attach the photo here.

Please suggest:
1. Suitable furniture for my room.
2. Design ideas matching my space.
3. Estimated price.

Thank you!`
        );

        window.open(
            `https://wa.me/${whatsappNumber}?text=${message}`,
            "_blank",
            "noopener,noreferrer"
        );
    };

    return (
        <div className="about-page">

            {/* Hero Section */}
            <section className="about-hero">
                <div className="about-hero-content">
                    <span className="about-eyebrow">
                        OUR STORY · OUR PROMISE
                    </span>

                    <h1>
                        Making Every House
                        <span> Feel Like Home.</span>
                    </h1>

                    <p>
                        At Sri Durga Furniture, we believe furniture is more
                        than just wood and design. It is where your family
                        creates memories, shares moments and feels at home.
                    </p>

                    <a href="#our-story" className="about-primary-btn">
                        DISCOVER OUR STORY <ArrowRight size={17} />
                    </a>
                </div>

                <div className="about-hero-image">
                    <img
                        src="/images/shop.jpg"
                        alt="Sri Durga Furniture showroom"
                    />
                </div>
            </section>

            {/* Trust Section */}
            <section className="about-trust">
                <div>
                    <Clock size={28} />
                    <h2>20+</h2>
                    <p>Years of Experience</p>
                </div>

                <div>
                    <Users size={28} />
                    <h2>10,000+</h2>
                    <p>Happy Customers</p>
                </div>

                <div>
                    <Sofa size={28} />
                    <h2>Every Style</h2>
                    <p>Furniture for Every Home</p>
                </div>
            </section>

            {/* Our Story */}
            <section className="about-story" id="our-story">
                <div className="about-section-heading">
                    <span>WHO WE ARE</span>
                    <h2>Welcome to Sri Durga Furniture</h2>
                </div>

                <p>
                    For over 20 years, Sri Durga Furniture has been helping
                    families find furniture that makes their homes beautiful
                    and comfortable. With the trust of more than 10,000
                    customers, we continue to bring quality, choice and
                    thoughtful service to every home.
                </p>

                <p>
                    From everyday essentials to beautiful furniture designs,
                    we aim to help you find exactly what your home needs.
                </p>
            </section>

            {/* What We Offer */}
            <section className="about-services">
                <div className="about-section-heading">
                    <span>WHAT WE OFFER</span>
                    <h2>Everything Your Home Needs</h2>
                    <p>
                        Explore furniture choices and services designed
                        around your home and your ideas.
                    </p>
                </div>

                <div className="about-service-grid">
                    <article className="about-service-card" id="custom-design">
                        <Sofa size={30} />
                        <h3>All Types of Furniture</h3>
                        <p>
                            Find furniture for your living room, bedroom,
                            dining room and more.
                        </p>
                    </article>

                    <article className="about-service-card">
                        <Palette size={30} />
                        <h3>Your Own Design</h3>
                        <p>
                            Have a design in mind? Share your requirements
                            with us. We can help arrange furniture according
                            to your preferred design.
                        </p>
                    </article>

                    <article className="about-service-card">
                        <Camera size={30} />
                        <h3>Suggestions for Your Home</h3>
                        <p>
                            Share a photo of your home or room. We can
                            suggest suitable furniture along with an
                            estimated cost.
                        </p>
                    </article>

                    <article className="about-service-card">
                        <Truck size={30} />
                        <h3>Home Delivery</h3>
                        <p>
                            Get your furniture delivered to your doorstep
                            with convenient delivery options.
                        </p>
                    </article>
                </div>
            </section>

            {/* Share Home Photo */}
            <section className="about-consultation">
                <div className="about-consultation-content">
                    <span>LET'S PLAN YOUR SPACE</span>
                    <h2>Your Home, Your Style.</h2>

                    <p>
                        Not sure which furniture will suit your home?
                        Share a photo of your room with us. We'll help
                        suggest suitable furniture and provide an
                        estimated cost.
                    </p>

                    <label className="about-upload-btn">
                        <Camera size={18} />
                        Upload Home Photo
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoChange}
                        />
                    </label>

                    {homePhoto && (
                        <div className="about-photo-preview">
                            <img
                                src={homePhoto}
                                alt="Your home preview"
                            />
                            <p>
                                Your photo is ready! After WhatsApp opens,
                                attach this same photo from your device
                                and send your enquiry.
                            </p>
                        </div>
                    )}

                    <div className="about-customer-details">
                        <input
                            type="text"
                            placeholder="Your Name"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                        />

                        <input
                            type="tel"
                            placeholder="Your Phone Number"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                        />

                        <button
                            type="button"
                            className="about-upload-btn"
                            onClick={handleWhatsAppEnquiry}
                        >
                            <MessageCircle size={18} />
                            Send via WhatsApp
                        </button>
                    </div>
                </div>
            </section>

            {/* Delivery */}
            <section className="about-delivery">
                <div className="about-section-heading">
                    <span>DELIVERY INFORMATION</span>
                    <h2>We Bring Comfort to Your Doorstep.</h2>
                </div>

                <div className="about-delivery-grid">
                    <div>
                        <Truck size={30} />
                        <h3>Local Delivery</h3>
                        <p>Free home delivery for local customers.</p>
                        <strong>FREE</strong>
                    </div>

                    <div>
                        <MapPin size={30} />
                        <h3>Other Locations</h3>
                        <p>
                            Delivery charges are calculated according
                            to the distance.
                        </p>
                        <strong>₹10 / KM</strong>
                    </div>
                </div>
            </section>

            {/* Shop Location and Contact */}
            <section className="about-contact">
                <div className="about-contact-info">
                    <span>VISIT OR CONTACT US</span>
                    <h2>We'd Love to Hear From You.</h2>

                    <div className="about-contact-item">
                        <MapPin size={21} />
                        <div>
                            <h3>Our Shop</h3>
                            <p>
                                Sri Durga Furniture,<br />
                                Hosanagara, near Shanay Petrol Bunk,<br />
                                Shivamogga Road, Shivamogga District,<br />
                                Karnataka – 577418.
                            </p>
                        </div>
                    </div>

                    <div className="about-contact-item">
                        <Mail size={21} />
                        <div>
                            <h3>Email</h3>
                            <a href="mailto:sridurgafurniture20@gmail.com">
                                sridurgafurniture20@gmail.com
                            </a>
                        </div>
                    </div>

                    <div className="about-contact-item">
                        <Phone size={21} />
                        <div>
                            <h3>Phone</h3>
                            <p>+91 9448921748</p>
                        </div>
                    </div>

                    <div className="about-contact-item">
                        <MessageCircle size={21} />
                        <div>
                            <h3>WhatsApp</h3>
                            <a
                                href="https://wa.me/918904371748"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                +91 8904371748
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Final Message */}
            <section className="about-final">
                <span>THE SRI DURGA PROMISE</span>
                <h2>Your Home. Your Ideas. Our Commitment.</h2>
                <p>
                    Thank you for trusting Sri Durga Furniture for more
                    than 20 years. We look forward to being part of
                    your home's story.
                </p>

                <Link to="/" className="about-back-btn">
                    BACK TO HOME <ArrowRight size={17} />
                </Link>
            </section>

        </div>
    );
}

export default AboutUs;
