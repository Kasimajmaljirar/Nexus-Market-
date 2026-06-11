import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import '../ProductDetail.css';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { user } = useAuth();
    const { addToast } = useToast();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:5000/api/products/${id}`)
            .then(res => res.json())
            .then(data => {
                if (data.error) throw new Error(data.error);
                setProduct(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching product:", err);
                setLoading(false);
            });
    }, [id]);

    const handleBuyNow = () => {
        addToCart(product);
        if (!user) {
            addToast("Please login to proceed to checkout", "info");
        }
        navigate('/cart');
    };

    if (loading) return <div className="loading">Loading details...</div>;
    if (!product) return <div className="loading">Product not found.</div>;

    return (
        <div className="container product-detail-container" style={{ paddingTop: '180px', position: 'relative', zIndex: 1 }}>
            <div className="product-detail">
                <div className="detail-image">
                    <img src={product.image_url} alt={product.name} />
                </div>
                <div className="detail-info">
                    <h1>{product.name}</h1>
                    <div className="detail-price">${product.price}</div>
                    <p className="detail-desc">{product.description}</p>
                    <div className="detail-actions">
                        {(!user || !user.is_admin) ? (
                            <>
                                <button className="buy-btn" onClick={() => addToCart(product)}>Add to Cart</button>
                                <button className="cart-btn-action" onClick={handleBuyNow}>Buy Now</button>
                            </>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div style={{ color: 'red', fontWeight: 'bold', padding: '10px', backgroundColor: '#ffe6e6', borderRadius: '4px' }}>
                                    Admins cannot place orders.
                                </div>
                                <button
                                    onClick={() => navigate(`/admin?edit=${product.id}`)}
                                    style={{
                                        background: '#fbbf24',
                                        color: 'black',
                                        border: 'none',
                                        padding: '10px 20px',
                                        borderRadius: '50px',
                                        fontWeight: 'bold',
                                        cursor: 'pointer',
                                        fontSize: '1rem'
                                    }}
                                >
                                    ✏️ Edit Product
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
