import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import '../Account.css'; // Reuse existing styles

const AdminPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);

    // Product Form State
    const initialFormState = { name: '', price: '', description: '', category: '', image_url: '', size: '' };
    const [newItem, setNewItem] = useState(initialFormState);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('products'); // 'products' or 'orders'

    // Edit State
    const [editMode, setEditMode] = useState(false);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        if (!user || !user.is_admin) {
            navigate('/');
            return;
        }

        const fetchData = async () => {
            // Fetch all orders for admin
            fetch('http://localhost:5000/api/admin/orders')
                .then(res => res.json())
                .then(data => setOrders(data))
                .catch(err => console.error("Error fetching admin orders:", err));

            // Fetch all products
            try {
                const res = await fetch('http://localhost:5000/api/products');
                const data = await res.json();
                setProducts(data);

                // Check for edit query param
                const searchParams = new URLSearchParams(location.search);
                const editId = searchParams.get('edit');
                if (editId) {
                    const productToEdit = data.find(p => p.id === parseInt(editId));
                    if (productToEdit) {
                        setEditMode(true);
                        setEditingId(productToEdit.id);
                        setNewItem({
                            name: productToEdit.name,
                            price: productToEdit.price,
                            description: productToEdit.description,
                            category: productToEdit.category,
                            size: productToEdit.size || '',
                            image_url: productToEdit.image_url
                        });
                        // Scroll to form
                        setTimeout(() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }, 500);
                    }
                }
            } catch (err) {
                console.error("Error fetching products:", err);
            }
        };
        fetchData();

    }, [user, navigate, location.search]);

    const handleAddItem = async (e) => {
        e.preventDefault();
        setLoading(true);

        const url = editMode
            ? `http://localhost:5000/api/products/${editingId}`
            : 'http://localhost:5000/api/products';

        const method = editMode ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newItem)
            });
            if (res.ok) {
                alert(editMode ? "Product updated successfully!" : "Product added successfully!");
                setNewItem(initialFormState);
                setEditMode(false);
                setEditingId(null);

                // Remove query param if exists
                if (location.search) navigate('/admin', { replace: true });

                // Refresh products list
                const productsRes = await fetch('http://localhost:5000/api/products');
                const productsData = await productsRes.json();
                setProducts(productsData);
            } else {
                const data = await res.json();
                alert(`Failed to save product: ${data.error || 'Unknown error'}`);
            }
        } catch (err) {
            console.error(err);
            alert(`Error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (product) => {
        setEditMode(true);
        setEditingId(product.id);
        setNewItem({
            name: product.name,
            price: product.price,
            description: product.description,
            category: product.category,
            size: product.size || '',
            image_url: product.image_url
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditMode(false);
        setEditingId(null);
        setNewItem(initialFormState);
        if (location.search) navigate('/admin', { replace: true });
    };

    const handleDeleteProduct = async (productId) => {
        if (!window.confirm("Delete this product permanently?")) return;
        try {
            const res = await fetch(`http://localhost:5000/api/products/${productId}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                setProducts(products.filter(p => p.id !== productId));
                alert("Product deleted successfully!");
                if (editingId === productId) handleCancelEdit();
            } else {
                const data = await res.json();
                alert(`Failed to delete: ${data.error || 'Unknown error'}`);
            }
        } catch (err) {
            console.error(err);
            alert(`Error: ${err.message}`);
        }
    };

    const handleDeleteOrder = async (orderId) => {
        if (!window.confirm("Admin: Delete this order permanently?")) return;
        try {
            const res = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                setOrders(orders.filter(o => o.id !== orderId));
                alert("Order deleted successfully!");
            } else {
                alert("Failed to delete");
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (!user || !user.is_admin) return null;

    return (
        <div className="container" style={{ paddingTop: '100px', paddingBottom: '3rem' }}>
            <h1 style={{ color: '#ef4444', marginBottom: '2rem' }}>🔐 Admin Dashboard</h1>

            {/* Tab Navigation */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '2px solid #333' }}>
                <button
                    onClick={() => setActiveTab('products')}
                    style={{
                        background: activeTab === 'products' ? 'var(--primary)' : 'transparent',
                        color: 'white',
                        border: 'none',
                        padding: '1rem 2rem',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        borderBottom: activeTab === 'products' ? '3px solid var(--primary)' : 'none'
                    }}
                >
                    📦 Products Management
                </button>
                <button
                    onClick={() => setActiveTab('orders')}
                    style={{
                        background: activeTab === 'orders' ? 'var(--primary)' : 'transparent',
                        color: 'white',
                        border: 'none',
                        padding: '1rem 2rem',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        borderBottom: activeTab === 'orders' ? '3px solid var(--primary)' : 'none'
                    }}
                >
                    🛒 Orders Management
                </button>
            </div>

            {/* Products Tab */}
            {activeTab === 'products' && (
                <>
                    <div className="admin-section" style={{ background: '#1e1e2d', padding: '2rem', borderRadius: '12px', marginBottom: '2rem', border: editMode ? '2px solid #fbbf24' : 'none' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2>{editMode ? '✏️ Edit Product' : '➕ Add New Product'}</h2>
                            {editMode && <button onClick={handleCancelEdit} style={{ background: '#666', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>Cancel Edit</button>}
                        </div>

                        <form onSubmit={handleAddItem} style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
                            <input type="text" placeholder="Product Name" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} required style={{ padding: '0.8rem', background: '#2a2a35', border: 'none', color: 'white', borderRadius: '4px' }} />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <input type="number" placeholder="Price" value={newItem.price} onChange={e => setNewItem({ ...newItem, price: e.target.value })} required style={{ padding: '0.8rem', background: '#2a2a35', border: 'none', color: 'white', borderRadius: '4px' }} />
                                <input type="text" placeholder="Category (e.g. Laptops, Shoes, Gym Items)" value={newItem.category} onChange={e => setNewItem({ ...newItem, category: e.target.value })} required style={{ padding: '0.8rem', background: '#2a2a35', border: 'none', color: 'white', borderRadius: '4px' }} />
                            </div>
                            <input type="text" placeholder="Size (Optional)" value={newItem.size} onChange={e => setNewItem({ ...newItem, size: e.target.value })} style={{ padding: '0.8rem', background: '#2a2a35', border: 'none', color: 'white', borderRadius: '4px' }} />
                            <input type="text" placeholder="Image URL (Unsplash link)" value={newItem.image_url} onChange={e => setNewItem({ ...newItem, image_url: e.target.value })} required style={{ padding: '0.8rem', background: '#2a2a35', border: 'none', color: 'white', borderRadius: '4px' }} />
                            <textarea placeholder="Description" value={newItem.description} onChange={e => setNewItem({ ...newItem, description: e.target.value })} required style={{ padding: '0.8rem', background: '#2a2a35', border: 'none', color: 'white', borderRadius: '4px', minHeight: '100px' }}></textarea>

                            <button type="submit" disabled={loading} style={{ background: editMode ? '#fbbf24' : 'var(--primary)', color: editMode ? 'black' : 'white', padding: '1rem', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                                {loading ? "Saving..." : (editMode ? "Update Product" : "Add Product")}
                            </button>
                        </form>
                    </div>

                    <div className="admin-section" style={{ background: '#1e1e2d', padding: '2rem', borderRadius: '12px' }}>
                        <h2>📋 All Products ({products.length})</h2>
                        {products.length === 0 ? <p>No products found.</p> : (
                            <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
                                {products.map(product => (
                                    <div key={product.id} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '1rem',
                                        background: '#2a2a35',
                                        padding: '1rem',
                                        borderRadius: '8px',
                                        border: '1px solid #444',
                                        opacity: (editMode && editingId === product.id) ? 0.5 : 1
                                    }}>
                                        <img src={product.image_url} alt={product.name} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }} />
                                        <div style={{ flex: 1 }}>
                                            <h4 style={{ margin: '0 0 0.5rem 0' }}>{product.name}</h4>
                                            <p style={{ margin: 0, fontSize: '0.9rem', color: '#aaa' }}>
                                                ${product.price} • {product.category} {product.size && `• Size: ${product.size}`}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleEditClick(product)}
                                            style={{
                                                background: '#fbbf24',
                                                color: 'black',
                                                border: 'none',
                                                padding: '0.6rem 1.2rem',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontWeight: 'bold',
                                                marginRight: '0.5rem'
                                            }}
                                        >
                                            ✏️ Edit
                                        </button>
                                        <button
                                            onClick={() => handleDeleteProduct(product.id)}
                                            style={{
                                                background: '#ef4444',
                                                color: 'white',
                                                border: 'none',
                                                padding: '0.6rem 1.2rem',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontWeight: 'bold'
                                            }}
                                        >
                                            🗑️ Delete
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
                <div className="admin-section" style={{ background: '#1e1e2d', padding: '2rem', borderRadius: '12px' }}>
                    <h2>📦 All Orders Management ({orders.length})</h2>
                    {orders.length === 0 ? <p>No orders found.</p> : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid #444' }}>
                                    <th style={{ padding: '1rem' }}>ID</th>
                                    <th style={{ padding: '1rem' }}>User ID</th>
                                    <th style={{ padding: '1rem' }}>Amount</th>
                                    <th style={{ padding: '1rem' }}>Status</th>
                                    <th style={{ padding: '1rem' }}>Tracking</th>
                                    <th style={{ padding: '1rem' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map(order => (
                                    <tr key={order.id} style={{ borderBottom: '1px solid #333' }}>
                                        <td style={{ padding: '1rem' }}>#{order.id}</td>
                                        <td style={{ padding: '1rem' }}>User #{order.user_id}</td>
                                        <td style={{ padding: '1rem' }}>${order.total_amount}</td>
                                        <td style={{ padding: '1rem' }}>{order.status}</td>
                                        <td style={{ padding: '1rem', fontSize: '0.85rem', color: '#aaa' }}>{order.tracking_number || 'N/A'}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <button onClick={() => handleDeleteOrder(order.id)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>🗑️ Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
};

export default AdminPage;
