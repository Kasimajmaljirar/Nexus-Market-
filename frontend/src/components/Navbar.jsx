import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import '../Navbar.css';

const Navbar = ({ onSearch }) => {
    const { cart } = useCart();
    const cartCount = cart ? cart.reduce((a, c) => a + c.quantity, 0) : 0;
    const { user, logout } = useAuth();
    const { addToast } = useToast();
    const [localSearch, setLocalSearch] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        onSearch(localSearch);
        navigate('/');
    };

    const handlePlaceholderClick = (featureName) => {
        addToast(`${featureName} feature is coming soon!`, "info");
    };

    return (
        <nav className="navbar">
            <div className="container navbar-content">
                <div className="logo"><Link to="/" style={{ color: 'inherit', textDecoration: 'none' }} onClick={() => onSearch('')}>NEXUS</Link></div>

                <form className="search-bar" onSubmit={handleSearch}>
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={localSearch}
                        onChange={(e) => setLocalSearch(e.target.value)}
                    />
                    <button type="submit">🔍</button>
                </form>

                <div className="nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/#products">Products</Link>

                    {user ? (
                        <div className="account-dropdown-container">
                            <div className="account-trigger">
                                <span style={{ color: 'white', fontWeight: '500' }}>{user.username}</span>
                                <span className="arrow" style={{ color: 'white' }}>▼</span>
                            </div>

                            <div className="dropdown-menu">
                                <Link to="/account" className="dropdown-item">
                                    <span className="icon">👤</span> My Profile
                                </Link>
                                <div className="dropdown-item" onClick={() => handlePlaceholderClick('SuperCoin Zone')} style={{ cursor: 'pointer' }}>
                                    <span className="icon">🟡</span> SuperCoin Zone
                                </div>
                                <div className="dropdown-item" onClick={() => handlePlaceholderClick('Flipkart Plus Zone')} style={{ cursor: 'pointer' }}>
                                    <span className="icon">➕</span> Flipkart Plus Zone
                                </div>
                                <Link to="/orders" className="dropdown-item">
                                    <span className="icon">📦</span> Orders
                                </Link>
                                <Link to="/wishlist" className="dropdown-item">
                                    <span className="icon">❤️</span> Favorites
                                </Link>
                                <div className="dropdown-item" onClick={() => handlePlaceholderClick('Coupons')} style={{ cursor: 'pointer' }}>
                                    <span className="icon">🎟️</span> Coupons
                                </div>
                                <div className="dropdown-item" onClick={() => handlePlaceholderClick('Gift Cards')} style={{ cursor: 'pointer' }}>
                                    <span className="icon">🎁</span> Gift Cards
                                </div>
                                <div className="dropdown-item" onClick={() => handlePlaceholderClick('Notifications')} style={{ cursor: 'pointer' }}>
                                    <span className="icon">🔔</span> Notifications
                                </div>
                                {user.is_admin && (
                                    <Link to="/admin" className="dropdown-item">
                                        <span className="icon">🛡️</span> Admin Panel
                                    </Link>
                                )}
                                <div className="dropdown-item" onClick={logout} style={{ cursor: 'pointer' }}>
                                    <span className="icon">🚪</span> Logout
                                </div>
                            </div>
                        </div>
                    ) : (
                        <Link to="/login" className="login-btn">Login</Link>
                    )}

                    <Link to="/cart">
                        <button className="cart-btn">
                            Cart <span className="cart-badge">{cartCount}</span>
                        </button>
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
