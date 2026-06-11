import React from 'react';
import { useWishlist } from '../context/WishlistContext';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard'; // Reusing existing card if possible, or creating a simple one
import '../index.css'; // Ensure global styles are available

const WishlistPage = () => {
    const { wishlist, removeFromWishlist } = useWishlist();

    return (
        <div className="container" style={{ paddingTop: '100px', paddingBottom: '4rem', minHeight: '80vh', color: 'white' }}>
            <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: 'bold' }}>My Wishlist ({wishlist.length})</h2>
                <Link to="/" style={{ color: '#60a5fa', textDecoration: 'none' }}>Continue Shopping</Link>
            </div>

            {wishlist.length === 0 ? (
                <div style={{ textAlign: 'center', marginTop: '4rem' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>💔</div>
                    <h3>Your wishlist is empty</h3>
                    <p style={{ color: '#ccc', marginBottom: '2rem' }}>Save items that you like in your wishlist. Review them anytime and easily move them to the bag.</p>
                    <Link to="/" style={{
                        background: '#2874f0',
                        color: 'white',
                        padding: '12px 32px',
                        borderRadius: '4px',
                        textDecoration: 'none',
                        fontWeight: '600'
                    }}>
                        Shop Now
                    </Link>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: '2rem'
                }}>
                    {wishlist.map(product => (
                        <div key={product.id} style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            border: '1px solid rgba(255,255,255,0.1)',
                            position: 'relative',
                            transition: 'transform 0.2s'
                        }}>
                            {/* Delete Button */}
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    removeFromWishlist(product.id);
                                }}
                                style={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    background: 'rgba(0,0,0,0.5)',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '30px',
                                    height: '30px',
                                    color: 'white',
                                    cursor: 'pointer',
                                    zIndex: 10,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                ✕
                            </button>

                            <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                <div style={{ height: '200px', overflow: 'hidden', background: 'white' }}>
                                    <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                </div>
                                <div style={{ padding: '1rem' }}>
                                    <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.name}</h4>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>${product.price}</span>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default WishlistPage;
