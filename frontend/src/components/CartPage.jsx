import React from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../Cart.css';

const CartPage = () => {
    const { cart, updateQuantity, removeFromCart, cartTotal } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleCheckout = () => {
        if (!user) {
            navigate('/login');
        } else {
            navigate('/checkout');
        }
    };

    if (cart.length === 0) {
        return (
            <div className="container cart-container">
                <div className="empty-cart">
                    <h2>Your cart is empty</h2>
                    <p>Go add some awesome products!</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container cart-container">
            <h1 className="cart-title">Your Cart</h1>
            <div className="cart-grid">
                <div className="cart-items">
                    {cart.map(item => (
                        <div key={item.id} className="cart-item">
                            <img src={item.image_url} alt={item.name} />
                            <div className="item-info">
                                <h4>{item.name}</h4>
                                <p>${item.price}</p>
                            </div>
                            <div className="item-actions">
                                <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                                <span>{item.quantity}</span>
                                <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                                <button className="remove-btn" onClick={() => removeFromCart(item.id)}>Remove</button>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="cart-summary">
                    <h3>PRICE DETAILS</h3>
                    <div className="summary-content">
                        <div className="summary-row">
                            <span>Price ({cart.length} items)</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                        <div className="summary-row">
                            <span>Delivery Charges</span>
                            <span style={{ color: '#388e3c' }}>Free</span>
                        </div>
                        <div className="total-row">
                            <span>Total Amount</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                        <button
                            className="checkout-btn"
                            onClick={handleCheckout}
                            disabled={user && user.is_admin}
                            style={user && user.is_admin ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                        >
                            {user ? (user.is_admin ? 'ADMINS CANNOT ORDER' : 'PLACE ORDER') : 'LOGIN TO PLACE ORDER'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
