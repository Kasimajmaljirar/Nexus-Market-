import React from 'react';
import { Link } from 'react-router-dom';
import '../Footer.css';
import { useToast } from '../context/ToastContext';

const Footer = () => {
    const { addToast } = useToast();

    const handleSubscribe = (e) => {
        e.preventDefault();
        addToast("Thank you for subscribing!", "success");
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="footer-container">
            <div className="footer-content container">
                <div className="footer-section brand-section">
                    <h2 className="footer-logo">NEXUS</h2>
                    <p className="footer-desc">
                        Redefining the digital shopping experience with premium tech, fashion, and lifestyle products.
                    </p>
                    <div className="social-links">
                        <a href="#" className="social-icon">Instagram</a>
                        <a href="#" className="social-icon">Twitter</a>
                        <a href="#" className="social-icon">LinkedIn</a>
                        <a href="#" className="social-icon">Facebook</a>
                    </div>
                </div>

                <div className="footer-section links-section">
                    <h4>Shop</h4>
                    <ul>
                        <li><Link to="/#products">All Products</Link></li>
                        <li><Link to="/?category=Electronics">Electronics</Link></li>
                        <li><Link to="/?category=Fashion">Fashion</Link></li>
                        <li><Link to="/?category=Home">Home & Living</Link></li>
                    </ul>
                </div>

                <div className="footer-section links-section">
                    <h4>Customer Care</h4>
                    <ul>
                        <li><Link to="/account">My Account</Link></li>
                        <li><Link to="/orders">Track Order</Link></li>
                        <li><Link to="/wishlist">Favorites</Link></li>
                        <li><Link to="/faq">FAQs</Link></li>
                    </ul>
                </div>

                <div className="footer-section newsletter-section">
                    <h4>Stay Updated</h4>
                    <p>Subscribe to our newsletter for exclusive offers.</p>
                    <form className="newsletter-form" onSubmit={handleSubscribe}>
                        <input type="email" placeholder="Enter your email" required />
                        <button type="submit">Subscribe</button>
                    </form>
                </div>
            </div>

            <div className="footer-bottom container">
                <p>&copy; {new Date().getFullYear()} NEXUS. All rights reserved.</p>
                <div className="footer-bottom-links">
                    <a href="#">Privacy Policy</a>
                    <a href="#">Terms of Service</a>
                </div>
                <button className="back-to-top" onClick={scrollToTop}>
                    ↑ Top
                </button>
            </div>
        </footer>
    );
};

export default Footer;
