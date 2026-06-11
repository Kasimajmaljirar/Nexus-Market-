import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import '../TrackingPage.css';

const TrackingPage = () => {
    const { id: trackingNumber } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { addToast } = useToast();
    const { toggleWishlist, isInWishlist } = useWishlist();

    // State for interactivity
    const [rating, setRating] = useState(0);
    const [showFullTimeline, setShowFullTimeline] = useState(false);
    const [recommendations, setRecommendations] = useState([]);

    const [showReturnModal, setShowReturnModal] = useState(false);
    const [returnReason, setReturnReason] = useState('');
    const [showHelpModal, setShowHelpModal] = useState(false);

    useEffect(() => {
        // Mock fetching data or real fetch
        fetch(`http://localhost:5000/api/orders/track/${trackingNumber}`)
            .then(res => {
                if (!res.ok) throw new Error('Order not found');
                return res.json();
            })
            .then(data => {
                setOrder(data);
                setLoading(false);
                // Fetch mock recommendations (actually just random products)
                fetch('http://localhost:5000/api/products?category=Electronics') // Just get some electronics
                    .then(res => res.json())
                    .then(prods => setRecommendations(prods.slice(0, 3)))
                    .catch(() => { });
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, [trackingNumber]);

    const handleRating = (r) => {
        if (rating === r) {
            setRating(0); // Removing rating if clicked again
        } else {
            setRating(r);
            addToast(`Thanks for rating this product ${r} stars!`, "success");
        }
    };

    const handleReturnSubmit = () => {
        setShowReturnModal(false);
        addToast(`Return initiated: ${returnReason}. A courier will contact you.`, "success");
    };

    const handleHelp = () => {
        setShowHelpModal(true);
    };

    const handleHelpSubmit = (option) => {
        setShowHelpModal(false);
        addToast(`Request received: ${option}. Support will contact you shortly.`, "success");
    };

    // Scroll to top when recommendation clicked
    const handleRecClick = (id) => {
        navigate(`/product/${id}`);
        window.scrollTo(0, 0);
    };

    if (loading) return <div className="container" style={{ paddingTop: '120px', textAlign: 'center', color: 'white' }}>Loading...</div>;
    if (error) return (
        <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>
            <h2 style={{ color: 'var(--error)' }}>{error}</h2>
            <Link to="/orders" style={{ color: 'var(--primary)', marginTop: '1rem', display: 'inline-block' }}>Back to Orders</Link>
        </div>
    );

    // Just use the first item for the main display as per image single-item logic
    // Even if order has multiple, we focus on the first for the visual demo
    const mainItem = (order.items && order.items.length > 0)
        ? order.items[0]
        : { name: "Product Details Unavailable", image_url: "https://placehold.co/100?text=No+Image", quantity: 0 };

    const orderDate = new Date(order.created_at);
    // Simulated Delivery Date (Order + 5 days)
    const deliveryDate = new Date(orderDate);
    deliveryDate.setDate(orderDate.getDate() + 5);

    return (
        <div className="container tracking-container">
            {/* Header / Back */}
            <div style={{ maxWidth: '800px', margin: '0 auto 1rem auto', padding: '0 1rem' }}>
                <Link to="/orders" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>←</span> Order Details
                </Link>
            </div>

            {/* 1. Product Card */}
            <div className="tracking-card">
                <div className="product-summary" style={{ position: 'relative' }}>
                    <img src={mainItem.image_url} alt={mainItem.name} className="product-thumb" />
                    <div className="product-details">
                        <h2>{mainItem.name}</h2>
                        <p>Color: Black</p>
                        <span className="order-id-label">Order #{order.tracking_number} ❐</span>

                        <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <button onClick={() => setShowReturnModal(true)} style={{
                                background: 'transparent',
                                border: '1px solid #ef4444',
                                color: '#ef4444',
                                padding: '6px 16px',
                                borderRadius: '2px', // Flipkart uses sharpre corners often
                                cursor: 'pointer',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                textTransform: 'uppercase'
                            }}>
                                Return
                            </button>

                            {/* Flipkart Style Favorite Circle */}
                            <button onClick={() => {
                                toggleWishlist(mainItem);
                            }} style={{
                                background: isInWishlist(mainItem?.id) ? '#fff' : '#fff',
                                border: '1px solid #e0e0e0',
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                transition: 'all 0.2s'
                            }} title="Add to Favourites">
                                <span style={{ color: isInWishlist(mainItem?.id) ? '#ff4343' : '#c2c2c2', fontSize: '1.2rem', marginTop: '2px' }}>
                                    {isInWishlist(mainItem?.id) ? '❤️' : '🤍'}
                                </span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* 2. Delivery Status */}
                <div className="delivery-status-section">
                    <div className="status-header">
                        <div>
                            <div className="status-title">
                                Delivered, {deliveryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                <div className="large-check">✓</div>
                            </div>
                            <div className="status-subtitle">Your item has been delivered</div>
                        </div>
                        {/* Help Button */}
                        <button onClick={handleHelp} style={{
                            background: 'transparent',
                            color: '#60a5fa', // Lighter blue for dark theme
                            border: '1px solid #60a5fa',
                            padding: '8px 16px',
                            borderRadius: '2px',
                            fontWeight: '600',
                            fontSize: '14px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            boxShadow: 'none'
                        }}>
                            <span style={{ fontSize: '1.1rem' }}>❓</span> Need Help?
                        </button>
                    </div>

                    {/* Live Tracking Map Visualization */}
                    <div className="live-tracking-map" style={{
                        marginTop: '2rem',
                        height: '250px',
                        background: '#e0f7fa',
                        borderRadius: '12px',
                        position: 'relative',
                        overflow: 'hidden',
                        border: '2px solid #fff'
                    }}>
                        {/* Map Background (Simple Grid) */}
                        <div style={{
                            position: 'absolute',
                            top: 0, left: 0, right: 0, bottom: 0,
                            backgroundImage: 'linear-gradient(#cfd8dc 1px, transparent 1px), linear-gradient(90deg, #cfd8dc 1px, transparent 1px)',
                            backgroundSize: '40px 40px',
                            opacity: 0.5
                        }}></div>

                        {/* Road */}
                        <div style={{
                            position: 'absolute',
                            top: '50%', left: '10%', right: '10%',
                            height: '10px',
                            background: '#546e7a',
                            transform: 'translateY(-50%)',
                            borderRadius: '5px'
                        }}></div>

                        {/* Moving Truck */}
                        <div className="moving-truck" style={{
                            position: 'absolute',
                            top: '50%',
                            left: '60%', // Simulated progress
                            transform: 'translate(-50%, -50%)',
                            fontSize: '2rem',
                            filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.3))',
                            animation: 'bounceTruck 2s infinite ease-in-out'
                        }}>
                            🚚
                        </div>

                        {/* Locations */}
                        <div style={{ position: 'absolute', top: '55%', left: '10%', transform: 'translate(-50%, 0)', textAlign: 'center' }}>
                            <div style={{ width: '15px', height: '15px', background: '#4ade80', borderRadius: '50%', border: '3px solid white', margin: '0 auto' }}></div>
                            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#374151' }}>Warehouse</span>
                        </div>
                        <div style={{ position: 'absolute', top: '55%', right: '10%', transform: 'translate(50%, 0)', textAlign: 'center' }}>
                            <div style={{ width: '15px', height: '15px', background: '#ef4444', borderRadius: '50%', border: '3px solid white', margin: '0 auto' }}></div>
                            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#374151' }}>Your Location</span>
                        </div>

                        {/* Live Status Badge */}
                        <div style={{
                            position: 'absolute',
                            top: '15px', right: '15px',
                            background: 'white',
                            padding: '5px 10px',
                            borderRadius: '20px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                        }}>
                            <span style={{ width: '8px', height: '8px', background: '#22c55e', borderRadius: '50%', display: 'inline-block', animation: 'pulse 1.5s infinite' }}></span>
                            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#22c55e' }}>LIVE</span>
                        </div>
                    </div>

                    <div className="see-updates" onClick={() => setShowFullTimeline(!showFullTimeline)} style={{ marginTop: '1rem' }}>
                        {showFullTimeline ? "Hide text updates" : "Show text updates"}
                    </div>

                    {/* Detailed Timeline Text (now hidden by default, expandable) */}
                    {showFullTimeline && (
                        <div className="detailed-timeline" style={{ marginTop: '1rem', borderTop: '1px solid rgba(0,0,0,0.1)', paddingTop: '1rem' }}>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div style={{ width: '10px', height: '10px', background: '#22c55e', borderRadius: '50%', marginTop: '5px' }}></div>
                                <div>
                                    <h4 style={{ margin: 0, color: '#22c55e' }}>Delivered</h4>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#666' }}>Your item has been delivered</p>
                                    <span style={{ fontSize: '0.75rem', color: '#999' }}>{deliveryDate.toDateString()}</span>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div style={{ width: '10px', height: '10px', background: '#ccc', borderRadius: '50%', marginTop: '5px' }}></div>
                                <div>
                                    <h4 style={{ margin: 0, color: '#212121' }}>Out for Delivery</h4>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#666' }}>Your item is on the way</p>
                                    <span style={{ fontSize: '0.75rem', color: '#999' }}>Today</span>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div style={{ width: '10px', height: '10px', background: '#ccc', borderRadius: '50%', marginTop: '5px' }}></div>
                                <div>
                                    <h4 style={{ margin: 0, color: '#212121' }}>Shipped</h4>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#666' }}>Left the facility</p>
                                    <span style={{ fontSize: '0.75rem', color: '#999' }}>{orderDate.toDateString()}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* 3. Rating Section */}
            <div className="rating-card rating-section">
                <div className="rating-header">
                    <span>✉ Rate your experience</span>
                </div>
                <div className="stars-container">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <span
                            key={star}
                            className={`star-outline ${star <= rating ? 'active' : ''}`}
                            onClick={() => handleRating(star)}
                            style={{ color: star <= rating ? '#ff9f00' : '#c2c2c2', cursor: 'pointer' }}
                        >
                            {star <= rating ? '★' : '☆'}
                        </span>
                    ))}
                </div>
            </div>

            {/* 4. Recommendations */}
            <div className="recommendations-card">
                <div className="rec-title">You might be also interested in</div>
                <div className="rec-grid">
                    {recommendations.length > 0 ? recommendations.map(rec => (
                        <div key={rec.id} className="rec-item" onClick={() => handleRecClick(rec.id)}>
                            <div className="rec-img-container">
                                <img src={rec.image_url} alt={rec.name} className="rec-img" />
                                <button className="rec-view-btn">View Product</button>
                            </div>
                            <div className="rec-name">{rec.name}</div>
                            <div className="rec-price">${rec.price}</div>
                        </div>
                    )) : <p style={{ textAlign: 'center', padding: '1rem', color: '#888' }}>Loading suggestions...</p>}
                </div>
            </div>

            {/* Custom Help Modal */}
            {showHelpModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    backdropFilter: 'blur(5px)'
                }}>
                    <div style={{
                        background: 'white',
                        padding: '2rem',
                        borderRadius: '8px',
                        width: '90%',
                        maxWidth: '400px',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
                    }}>
                        <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: '#212121', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            Help Center
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {['Where is my order?', 'Cancel Order', 'Return Item', 'Request Callback'].map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => handleHelpSubmit(opt)}
                                    style={{
                                        padding: '12px',
                                        textAlign: 'left',
                                        border: '1px solid #e0e0e0',
                                        background: 'white',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        color: '#333',
                                        fontWeight: '500',
                                        transition: 'background 0.2s'
                                    }}
                                    onMouseOver={(e) => e.target.style.background = '#f9f9f9'}
                                    onMouseOut={(e) => e.target.style.background = 'white'}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setShowHelpModal(false)}
                            style={{
                                marginTop: '1.5rem',
                                width: '100%',
                                padding: '10px',
                                border: 'none',
                                background: '#ef4444',
                                color: 'white',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: '600'
                            }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Return Reason Modal */}
            {showReturnModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    backdropFilter: 'blur(5px)'
                }}>
                    <div style={{
                        background: 'white',
                        padding: '2rem',
                        borderRadius: '8px',
                        width: '90%',
                        maxWidth: '400px',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
                    }}>
                        <h3 style={{ marginTop: 0, marginBottom: '1rem', color: '#212121' }}>Request Return</h3>
                        <p style={{ fontSize: '0.9rem', color: '#555', marginBottom: '1rem' }}>Please select a reason for return:</p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.5rem' }}>
                            {['Defective Product', 'Wrong Item Received', 'Quality Not as Expected', 'Size/Fit Issue', 'Changed My Mind'].map((reason) => (
                                <label key={reason} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: '#333' }}>
                                    <input
                                        type="radio"
                                        name="returnReason"
                                        value={reason}
                                        onChange={(e) => setReturnReason(e.target.value)}
                                        checked={returnReason === reason}
                                    />
                                    {reason}
                                </label>
                            ))}
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <button onClick={() => setShowReturnModal(false)} style={{
                                padding: '8px 16px',
                                border: '1px solid #ccc',
                                background: 'white',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                color: '#555'
                            }}>Cancel</button>
                            <button onClick={handleReturnSubmit} disabled={!returnReason} style={{
                                padding: '8px 16px',
                                border: 'none',
                                background: !returnReason ? '#ccc' : '#ef4444',
                                color: 'white',
                                borderRadius: '4px',
                                cursor: !returnReason ? 'not-allowed' : 'pointer',
                                fontWeight: '600'
                            }}>Confirm Return</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrackingPage;
