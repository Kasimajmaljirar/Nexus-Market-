import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import '../Cart.css'; // Reusing cart styles for consistency

const OrdersPage = ({ embedded = false }) => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetch(`http://localhost:5000/api/users/${user.id}/orders`)
                .then(res => res.json())
                .then(data => {
                    setOrders(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Error fetching orders:", err);
                    setLoading(false);
                });
        }
    }, [user]);

    const handleDelete = async (orderId) => {
        if (!window.confirm("Are you sure you want to cancel this order?")) return;

        try {
            const res = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                setOrders(prev => prev.filter(order => order.id !== orderId));
            } else {
                alert("Failed to cancel order");
            }
        } catch (err) {
            console.error("Error cancelling order:", err);
        }
    };

    if (!user) {
        return (
            <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>
                <h2>Please login to view your orders</h2>
                <Link to="/login" className="auth-btn" style={{ display: 'inline-block', width: 'auto', padding: '0.5rem 2rem', marginTop: '1rem', textDecoration: 'none' }}>Login</Link>
            </div>
        );
    }

    if (loading) return <div className="loading">Loading orders...</div>;

    return (
        <div className={embedded ? "" : "container cart-container"}>
            {!embedded && <h1 className="cart-title">My Orders</h1>}
            {orders.length === 0 ? (
                <div className="empty-cart">
                    <h2>No orders found</h2>
                    <p>Start shopping to see your orders here!</p>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map(order => (
                        <div key={order.id} className="cart-summary" style={{ marginBottom: '2rem', width: '100%', boxSizing: 'border-box' }}>
                            <div className="summary-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                                <div>
                                    <h3 style={{ margin: 0 }}>Order #{order.id}</h3>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0.2rem 0' }}>Placed on {new Date(order.created_at).toLocaleDateString()}</p>
                                    {order.shipping_address && <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Shipping To: <span style={{ color: 'white' }}>{order.shipping_address}</span></p>}
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{order.status}</div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>${order.total_amount}</div>
                                </div>
                            </div>

                            <div className="order-items">
                                {order.items.map((item, idx) => (
                                    <div key={idx} className="cart-item" style={{ border: 'none', padding: '0.5rem 0' }}>
                                        <img src={item.image_url} alt={item.name} style={{ width: '50px', height: '50px' }} />
                                        <div className="item-info">
                                            <h4 style={{ fontSize: '1rem' }}>{item.name}</h4>
                                            <p>{item.quantity} x ${item.price}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="order-footer" style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>Tracking Number: <span style={{ color: 'white' }}>{order.tracking_number}</span></p>
                                    <Link to={`/track/${order.tracking_number}`} style={{
                                        display: 'inline-block',
                                        marginTop: '0.5rem',
                                        background: 'rgba(139, 92, 246, 0.2)',
                                        color: '#a78bfa',
                                        padding: '0.4rem 1rem',
                                        borderRadius: '6px',
                                        textDecoration: 'none',
                                        fontSize: '0.9rem',
                                        fontWeight: '600',
                                        border: '1px solid rgba(139, 92, 246, 0.4)'
                                    }}>
                                        Track Shipment &rarr;
                                    </Link>
                                </div>
                                <button
                                    onClick={() => handleDelete(order.id)}
                                    style={{ background: '#ef4444', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' }}
                                >
                                    Cancel Order
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrdersPage;
