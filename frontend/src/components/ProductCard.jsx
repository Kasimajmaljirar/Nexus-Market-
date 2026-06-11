import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import '../ProductCard.css';
import QuickViewModal from './QuickViewModal';
import { useToast } from '../context/ToastContext';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    const { user } = useAuth();
    const { isInWishlist, toggleWishlist } = useWishlist();
    const [showQuickView, setShowQuickView] = useState(false);

    const isWishlisted = isInWishlist(product.id);

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product);
    };

    const handleToggleWishlist = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(product);
    };

    // ...

    // (Pseudo random logic remains here, skipping for brevity in replacement if not touched, but I need to be careful with replace_file_content blocks)
    // Actually, I can just replace the top part and the return part separately or use a larger block. 
    // Let's replace the logic at the top first.

    const handleQuickView = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setShowQuickView(true);
    };

    // Randomize rating and discount for demo purposes (since DB doesn't have them)
    // We use a pseudo-random generator based on product ID to keep it consistent across renders
    const pseudoRandom = (seed) => {
        const x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    };

    // Use product ID as seed so ratings stay consistent for same product
    const seed = product.id + 123;
    const rating = (pseudoRandom(seed) * (5 - 3.5) + 3.5).toFixed(1);
    const reviews = Math.floor(pseudoRandom(seed + 1) * 5000) + 100;
    const discount = Math.floor(pseudoRandom(seed + 2) * (40 - 10) + 10);
    const originalPrice = (product.price * (100 / (100 - discount))).toFixed(0);

    return (
        <div className="product-card-wrapper" style={{ position: 'relative', height: '100%' }}>
            {/* Wishlist Button - Outside Link to prevent interference */}
            {(!user || !user.is_admin) && (
                <button className="wishlist-btn" onClick={handleToggleWishlist} style={{ zIndex: 30 }}>
                    {isWishlisted ? '❤️' : '🤍'}
                </button>
            )}

            <Link to={`/product/${product.id}`} className="product-card-link" style={{ textDecoration: 'none', color: 'inherit', height: '100%', display: 'block' }}>
                <div className="product-card">

                    {/* Quick View Button */}
                    <button
                        className="quick-view-btn"
                        onClick={handleQuickView}
                        title="Quick View"
                    >
                        👁️
                    </button>

                    <div className="product-image">
                        <img src={product.image_url} alt={product.name} loading="lazy" />
                    </div>
                    <div className="product-info">
                        <h3 className="product-title">{product.name}</h3>
                        <div className="rating-container">
                            {rating} <span className="rating-star">★</span>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: '#878787' }}>({reviews})</span>

                        <div className="price-row">
                            <span className="product-price">${product.price}</span>
                            <span className="original-price">${originalPrice}</span>
                            <span className="discount">{discount}% off</span>
                        </div>
                        {product.size && <span style={{ fontSize: '0.8rem', color: '#878787', marginTop: '4px' }}>Size: {product.size}</span>}

                        {/* Hide Add to Cart for Admins */}
                        {(!user || !user.is_admin) && (
                            <button className="add-to-cart-btn" onClick={handleAddToCart}>
                                Add to Cart
                            </button>
                        )}
                    </div>
                </div>
            </Link>

            <QuickViewModal
                product={product}
                isOpen={showQuickView}
                onClose={() => setShowQuickView(false)}
            />
        </div>
    );
};

export default ProductCard;
