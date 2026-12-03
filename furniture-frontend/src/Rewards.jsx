
import { useEffect, useState } from "react";
import { Gift, Star, TrendingUp, Clock, Award } from "lucide-react";
import api from "./api";
import "./Rewards.css";

function Rewards() {
    const [points, setPoints] = useState(0);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchRewards();
    }, []);

    const fetchRewards = async () => {
        try {
            setLoading(true);
            setError("");

            const [balanceResponse, historyResponse] = await Promise.all([
                api.get("/rewards/balance"),
                api.get("/rewards/history")
            ]);

            setPoints(balanceResponse.data.availablePoints || 0);
            setHistory(historyResponse.data || []);

        } catch (err) {
            console.error("Failed to load rewards:", err);
            setError("Unable to load your rewards. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="rewards-loading">Loading your rewards...</div>;
    }

    return (
        <div className="rewards-page">

            <div className="rewards-hero">
                <div className="rewards-hero-content">
                    <span className="rewards-eyebrow">
                        <Gift size={16} /> SRI DURGA FURNITURE
                    </span>

                    <h1>Rewards Club</h1>

                    <p>
                        Every purchase brings you closer to something special.
                        Enjoy exclusive rewards as you shop with us.
                    </p>
                </div>

                <div className="rewards-balance-card">
                    <Star size={30} />

                    <span>YOUR AVAILABLE POINTS</span>

                    <h2>{points}</h2>

                    <p>1 point = ₹1</p>
                </div>
            </div>

            {error && (
                <div className="rewards-error">
                    {error}
                    <button onClick={fetchRewards}>Try Again</button>
                </div>
            )}

            <section className="rewards-earning">
                <div className="rewards-section-heading">
                    <span>THE MORE YOU SHOP</span>
                    <h2>The more you earn</h2>
                    <p>Simple rewards, meaningful benefits.</p>
                </div>

                <div className="rewards-earning-card">
                    <div className="rewards-icon">
                        <TrendingUp size={28} />
                    </div>

                    <h3>Earn Reward Points</h3>

                    <div className="rewards-rule">
                        ₹100 <span> = </span> 1 Point
                    </div>

                    <p>
                        Earn 1 reward point for every ₹100 spent on your
                        purchases.
                    </p>
                </div>

                <div className="rewards-earning-card">
                    <div className="rewards-icon">
                        <Award size={28} />
                    </div>

                    <h3>Redeem Your Points</h3>

                    <div className="rewards-rule">
                        1 Point <span> = </span> ₹1
                    </div>

                    <p>
                        Your earned points can be used as discounts on
                        eligible future purchases.
                    </p>
                </div>

                <div className="rewards-earning-card">
                    <div className="rewards-icon">
                        <Gift size={28} />
                    </div>

                    <h3>Get Your Rewards</h3>

                    <div className="rewards-rule">
                        After Delivery
                    </div>

                    <p>
                        Points are credited after your order is successfully
                        delivered. Cancelled orders earn no points.
                    </p>
                </div>
            </section>

            <section className="rewards-history">
                <div className="rewards-history-heading">
                    <div>
                        <span>YOUR ACTIVITY</span>
                        <h2>Points History</h2>
                    </div>

                    <Clock size={25} />
                </div>

                {history.length === 0 ? (
                    <div className="rewards-empty">
                        <Gift size={42} />
                        <h3>Your rewards journey starts here</h3>
                        <p>
                            Complete and receive your first order to start
                            earning reward points.
                        </p>
                    </div>
                ) : (
                    <div className="rewards-history-list">
                        {history.map((item) => (
                            <div className="rewards-history-item" key={item.id}>
                                <div className="rewards-history-icon">
                                    <Star size={20} />
                                </div>

                                <div className="rewards-history-details">
                                    <h4>{item.description}</h4>
                                    <span>
                                        {item.createdAt
                                            ? new Date(item.createdAt).toLocaleDateString()
                                            : ""}
                                    </span>
                                </div>

                                <strong className={
                                    item.transactionType === "EARNED"
                                        ? "points-earned"
                                        : "points-redeemed"
                                }>
                                    {item.transactionType === "EARNED" ? "+" : "-"}
                                    {item.points} points
                                </strong>
                            </div>
                        ))}
                    </div>
                )}
            </section>

        </div>
    );
}

export default Rewards;
