import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const QuickViewModal = ({ product, isOpen, onClose }) => {
    const { addToCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    // Close on escape key
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    if (!isOpen || !product) return null;

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) onClose();
    };

    const handleBuyNow = () => {
        addToCart(product);
        if (!user) setTimeout(() => alert("Please login to proceed to checkout"), 500);
        navigate('/cart');
    };

    // Use Portal to ensure it sits on top of everything
    return ReactDOM.createPortal(
        <div
            className="animate__animated animate__fadeIn"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'rgba(0, 0, 0, 0.7)',
                backdropFilter: 'blur(5px)',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px'
            }}
            onClick={handleOverlayClick}
        >
            <div
                className="animate__animated animate__zoomIn"
                style={{
                    background: 'rgba(20, 25, 40, 0.95)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '16px',
                    width: '900px',
                    maxWidth: '100%',
                    height: '500px',
                    display: 'flex',
                    overflow: 'hidden',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                }}
            >
                {/* Image Side */}
                <div style={{ width: '50%', background: '#fff', position: 'relative' }}>
                    <img
                        src={product.image_url}
                        alt={product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '2rem' }}
                    />
                    <div style={{ position: 'absolute', top: '10px', left: '10px', background: '#ef4444', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                        SALE
                    </div>
                </div>

                {/* Details Side */}
                <div style={{ width: '50%', padding: '2.5rem', display: 'flex', flexDirection: 'column', color: 'white' }}>
                    <button
                        onClick={onClose}
                        style={{ position: 'absolute', top: '20px', right: '20px', background: 'transparent', border: 'none', color: '#aaa', fontSize: '1.5rem', cursor: 'pointer' }}
                    >
                        &times;
                    </button>

                    <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontFamily: 'Outfit, sans-serif' }}>{product.name}</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                        <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>${product.price}</span>
                        {product.size && <span style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>{product.size}</span>}
                    </div>

                    <p style={{ color: '#94a3b8', lineHeight: '1.6', marginBottom: 'auto' }}>
                        {product.description || "Experience premium quality with this item. Designed for modern lifestyles and built to last."}
                    </p>

                    <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                        {(!user || !user.is_admin) ? (
                            <>
                                <button
                                    onClick={() => { addToCart(product); onClose(); }}
                                    style={{ flex: 1, padding: '12px', background: 'white', color: 'black', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', transition: 'transform 0.2s' }}
                                    onMouseOver={(e) => e.target.style.transform = 'scale(1.02)'}
                                    onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                                >
                                    Add to Cart
                                </button>
                                <button
                                    onClick={handleBuyNow}
                                    style={{ flex: 1, padding: '12px', background: 'linear-gradient(to right, #8b5cf6, #ec4899)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                    Buy Now
                                </button>
                            </>
                        ) : (
                            <div style={{ width: '100%', textAlign: 'center', color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '8px' }}>
                                Admin View Only
                            </div>
                        )}
                    </div>

                    <button
                        onClick={() => { navigate(`/product/${product.id}`); onClose(); }}
                        style={{ marginTop: '1rem', background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', textAlign: 'center', textDecoration: 'underline' }}
                    >
                        View Full Details
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default QuickViewModal;
