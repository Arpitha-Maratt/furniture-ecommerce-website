
import { useState } from "react";
import {
    ArrowRight,
    BookOpen,
    ShoppingBag,
    CreditCard,
    Truck,
    RotateCcw,
    UserRound,
    Mail,
    Phone,
    MessageCircle,
    ChevronDown,
    Headphones,
    Heart,
    Package,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Help.css";
import api from "./api";

const helpSections = [
    {
        icon: BookOpen,
        title: "Getting Started",
        description: "New to Sri Durga Furniture? Here's how to begin.",
        steps: [
            "Create an account using your name, email and password.",
            "Log in to access your personal shopping account.",
            "Explore our furniture collections and discover your favourites.",
        ],
    },
    {
        icon: ShoppingBag,
        title: "Shopping Guide",
        description: "Find the perfect furniture for your home.",
        steps: [
            "Browse products by collection or use the search option.",
            "Open a product to view its images, price and details.",
            "Add products to your wishlist or compare list.",
            "Add your chosen products to the cart.",
        ],
    },
    {
        icon: CreditCard,
        title: "Orders & Payments",
        description: "Everything you need to know before placing an order.",
        steps: [
            "Open your cart and review the selected products.",
            "Proceed to checkout and choose your delivery address.",
            "Apply an eligible coupon or use available reward points.",
            "Select an available payment method and place your order.",
            "Visit My Orders to check your order status.",
        ],
    },
    {
        icon: Truck,
        title: "Delivery Information",
        description: "Stay informed about your furniture delivery.",
        steps: [
            "Provide a complete and accurate delivery address.",
            "Check your order details and delivery information.",
            "Visit My Orders to view tracking information when available.",
        ],
    },
    {
        icon: RotateCcw,
        title: "Cancellations & Returns",
        description: "Need to cancel or return an order?",
        steps: [
            "Visit My Orders and open the relevant order.",
            "Check whether cancellation or return is available.",
            "Submit a request with the required details.",
            "You can check the status of your request through your account.",
        ],
    },
    {
        icon: UserRound,
        title: "My Account",
        description: "Manage your personal shopping experience.",
        steps: [
            "Update your personal details in My Profile.",
            "Add, edit or manage your saved delivery addresses.",
            "View your orders and reward points.",
            "Manage your wishlist and compare products.",
        ],
    },
];

const faqs = [
    {
        question: "How can I place an order?",
        answer: "Browse our products, select the furniture you love, add it to your cart and proceed to checkout. Choose your delivery address and payment method to place your order.",
    },
    {
        question: "Where can I check my order status?",
        answer: "Log in to your account and visit My Orders. You can view your order details and the latest available status there.",
    },
    {
        question: "Can I cancel an order?",
        answer: "You can submit a cancellation request from My Orders when cancellation is available for that order.",
    },
    {
        question: "How do I use a coupon?",
        answer: "Enter your coupon code during checkout. If the coupon is valid and your order meets its conditions, the discount will be applied.",
    },
    {
        question: "How can I contact customer support?",
        answer: "You can email us at sridurgafurniture20@gmail.com or send a message using the contact form below.",
    },
];

function Help() {
    const [openFaq, setOpenFaq] = useState(0);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState({
        type: "",
        message: ""
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };


    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isSubmitting) return;

        setIsSubmitting(true);
        setSubmitStatus({
            type: "",
            message: ""
        });

        try {
            const response = await api.post("/contact", {
                name: formData.name.trim(),
                email: formData.email.trim(),
                subject: formData.subject.trim(),
                message: formData.message.trim()
            });

            setSubmitStatus({
                type: "success",
                message: response.data.message ||
                    "Thank you! Your message has been sent successfully."
            });

            setFormData({
                name: "",
                email: "",
                subject: "",
                message: ""
            });

        } catch (error) {
            console.error("Contact form error:", error);

            setSubmitStatus({
                type: "error",
                message:
                    error.response?.data?.message ||
                    "Unable to send your message. Please try again later."
            });

        } finally {
            setIsSubmitting(false);
        }
    };


    return (
        <div className="help-page">

            <section className="help-hero">
                <div className="help-hero-content">
                    <span className="help-eyebrow">WE'RE HERE FOR YOU</span>
                    <h1>How can we <span>help</span> you?</h1>
                    <p>
                        Your experience matters to us. Find answers, explore our
                        shopping guide, or get in touch with our support team.
                    </p>
                    <a href="#help-topics" className="help-hero-button">
                        Explore Help Centre <ArrowRight size={17} />
                    </a>
                </div>
                <div className="help-hero-decoration">
                    <Headphones size={100} strokeWidth={0.8} />
                </div>
            </section>

            <section className="help-intro" id="help-topics">
                <span className="help-eyebrow">CUSTOMER CARE</span>
                <h2>We're here to make things easier</h2>
                <p>
                    From finding your perfect furniture to tracking your order,
                    here's everything you need to enjoy a seamless experience.
                </p>
            </section>

            <section className="help-grid">
                {helpSections.map((section, index) => {
                    const Icon = section.icon;

                    return (
                        <article className="help-card" key={section.title}>
                            <div className="help-card-icon">
                                <Icon size={25} strokeWidth={1.5} />
                            </div>
                            <span className="help-card-number">
                                0{index + 1}
                            </span>
                            <h3>{section.title}</h3>
                            <p>{section.description}</p>
                            <ul>
                                {section.steps.map((step, stepIndex) => (
                                    <li key={stepIndex}>{step}</li>
                                ))}
                            </ul>
                        </article>
                    );
                })}
            </section>

            <section className="help-account-banner">
                <div>
                    <span className="help-eyebrow">YOUR PERSONAL SPACE</span>
                    <h2>Everything you need, in one place.</h2>
                    <p>
                        Manage your orders, addresses, wishlist and rewards
                        directly from your account.
                    </p>
                </div>
                <Link to="/my-profile" className="help-account-button">
                    Visit My Account <ArrowRight size={17} />
                </Link>
            </section>

            <section className="help-faq-section">
                <div className="help-intro">
                    <span className="help-eyebrow">GOT QUESTIONS?</span>
                    <h2>Frequently Asked Questions</h2>
                    <p>Quick answers to some common questions.</p>
                </div>

                <div className="help-faq-list">
                    {faqs.map((faq, index) => (
                        <div className="help-faq-item" key={index}>
                            <button
                                className="help-faq-question"
                                onClick={() =>
                                    setOpenFaq(openFaq === index ? -1 : index)
                                }
                            >
                                {faq.question}
                                <ChevronDown
                                    size={20}
                                    className={openFaq === index ? "faq-rotated" : ""}
                                />
                            </button>

                            {openFaq === index && (
                                <p className="help-faq-answer">
                                    {faq.answer}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            <section className="help-contact-section" id="contact">
                <div className="help-contact-info">
                    <span className="help-eyebrow">LET'S TALK</span>
                    <h2>We're just a message away.</h2>
                    <p>
                        Have a question or need assistance? Send us a message.
                        Our team will be happy to help you.
                    </p>

                    <div className="help-contact-detail">
                        <div className="help-contact-icon">
                            <Mail size={21} />
                        </div>
                        <div>
                            <span>Email us</span>
                            <a href="mailto:sridurgafurniture20@gmail.com">
                                sridurgafurniture20@gmail.com
                            </a>
                        </div>
                    </div>

                    <div className="help-contact-detail">
                        <div className="help-contact-icon">
                            <MessageCircle size={21} />
                        </div>
                        <div>
                            <span>Customer support</span>
                            <p>We're happy to hear from you.</p>
                        </div>
                    </div>
                </div>

                <form className="help-contact-form" onSubmit={handleSubmit}>
                    <h3>Send us a message</h3>
                    <p>Fill in the details below and we'll be glad to assist.</p>

                    {submitStatus.message && (
                        <div
                            className={`help-form-status ${submitStatus.type}`}
                            role="status"
                        >
                            {submitStatus.message}
                        </div>
                    )}

                    <label htmlFor="help-name">Your Name</label>
                    <input
                        id="help-name"
                        type="text"
                        name="name"
                        placeholder="Enter your name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />

                    <label htmlFor="help-email">Email Address</label>
                    <input
                        id="help-email"
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <label htmlFor="help-subject">Subject</label>
                    <input
                        id="help-subject"
                        type="text"
                        name="subject"
                        placeholder="How can we help?"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                    />

                    <label htmlFor="help-message">Your Message</label>
                    <textarea
                        id="help-message"
                        name="message"
                        placeholder="Write your message here..."
                        rows="5"
                        value={formData.message}
                        onChange={handleChange}
                        required
                    />

                    <button
                        type="submit"
                        className="help-submit-button"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Sending..." : "Send Message"}

                        {!isSubmitting && <ArrowRight size={17} />}
                    </button>
                    <span className="help-form-note">
                        Your message will be handled by our customer support team.
                    </span>
                </form>
            </section>

            <section className="help-bottom">
                <Heart size={19} />
                <p>Thank you for choosing Sri Durga Furniture.</p>
                <span>Making every space feel like home.</span>
            </section>
        </div>
    );
}

export default Help;
