import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import OrdersPage from './OrdersPage';
import '../Account.css';

const AccountPage = () => {
    const { user, logout, updateUser } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('profile');

    const [formData, setFormData] = useState({
        username: '', first_name: '', last_name: '', phone: '', address: '', city: '', zip: '', gender: 'Male'
    });
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false); // General edit mode or granular? Let's do granular visually but single save for simplicity or split.

    // Profile Picture Handling
    const [profilePic, setProfilePic] = useState(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (user) {
            // Load from backend
            fetch(`http://localhost:5000/api/users/${user.id}`)
                .then(res => res.json())
                .then(data => {
                    if (!data.error) {
                        setFormData({
                            username: data.username || user.username || '',
                            first_name: data.first_name || user.username.split(' ')[0] || '',
                            last_name: data.last_name || user.username.split(' ')[1] || '',
                            phone: data.phone || '',
                            address: data.address || '',
                            city: data.city || '',
                            zip: data.zip || '',
                            gender: data.gender || 'Male' // Assuming we might store this locally if backend doesn't support
                        });

                        // Load Profile Pic from LocalStorage (Simulated Persistence)
                        const savedPic = localStorage.getItem(`profilePic_${user.id}`);
                        if (savedPic) setProfilePic(savedPic);
                    }
                })
                .catch(err => console.error("Error fetching profile:", err));
        }
    }, [user]);

    const handleProfilePicChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfilePic(reader.result);
                // Save to localStorage
                localStorage.setItem(`profilePic_${user.id}`, reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const url = `http://localhost:5000/api/users/${user.id}`;
            const res = await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();
            if (res.ok) {
                // Update global context so sidebar reflects changes immediately
                updateUser(formData);
                alert("Profile and Address updated successfully!");
                setIsEditing(false);
            } else {
                alert(`Failed to update profile: ${data.error || 'Unknown error'}`);
            }
        } catch (err) {
            alert(`Error saving profile: ${err.message}`);
        } finally {
            setSaving(false);
        }
    };

    if (!user) {
        navigate('/login');
        return null;
    }

    const renderProfile = () => (
        <div>
            <div className="section-header">
                <h2>Personal Information</h2>
                {!isEditing && <button className="edit-btn" onClick={() => setIsEditing(true)}>Edit</button>}
                {isEditing && <button className="edit-btn" onClick={() => setIsEditing(false)} style={{ color: '#ef4444' }}>Cancel</button>}
            </div>

            <div className="profile-form">
                <div className="fk-input-container">
                    <label className="fk-label">Username</label>
                    <input
                        type="text"
                        className="fk-input"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        disabled={!isEditing}
                    />
                </div>

                <div className="name-row">
                    <div className="fk-input-container">
                        <label className="fk-label">First Name</label>
                        <input
                            type="text"
                            className="fk-input"
                            value={formData.first_name}
                            onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                            disabled={!isEditing}
                        />
                    </div>
                    <div className="fk-input-container">
                        <label className="fk-label">Last Name</label>
                        <input
                            type="text"
                            className="fk-input"
                            value={formData.last_name}
                            onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                            disabled={!isEditing}
                        />
                    </div>
                </div>

                <div className="fk-form-group">
                    <label className="fk-label">Your Gender</label>
                    <div className="gender-group">
                        <label className="gender-option">
                            <input
                                type="radio"
                                name="gender"
                                value="Male"
                                checked={formData.gender === 'Male'}
                                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                disabled={!isEditing}
                            />
                            Male
                        </label>
                        <label className="gender-option">
                            <input
                                type="radio"
                                name="gender"
                                value="Female"
                                checked={formData.gender === 'Female'}
                                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                disabled={!isEditing}
                            />
                            Female
                        </label>
                    </div>
                </div>

                <div className="section-header" style={{ marginTop: '2rem' }}>
                    <h2>Email Address</h2>
                    <button className="edit-btn" onClick={() => alert('Email update requires verification.')}>Edit</button>
                </div>
                <div className="fk-input-container">
                    <input
                        type="email"
                        className="fk-input"
                        value={user.email}
                        disabled
                    />
                </div>

                <div className="section-header" style={{ marginTop: '2rem' }}>
                    <h2>Mobile Number</h2>
                    {!isEditing && <button className="edit-btn" onClick={() => setIsEditing(true)}>Edit</button>}
                </div>
                <div className="fk-input-container">
                    <input
                        type="tel"
                        className="fk-input"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        disabled={!isEditing}
                        placeholder="+1 234 567 8900"
                    />
                </div>

                <div className="section-header" style={{ marginTop: '2rem' }}>
                    <h2>Address Details</h2>
                    {!isEditing && <button className="edit-btn" onClick={() => setIsEditing(true)}>Edit</button>}
                </div>
                <div className="fk-input-container">
                    <label className="fk-label">Address</label>
                    <input
                        type="text"
                        className="fk-input"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        disabled={!isEditing}
                    />
                </div>
                <div className="name-row">
                    <div className="fk-input-container">
                        <label className="fk-label">City</label>
                        <input
                            type="text"
                            className="fk-input"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            disabled={!isEditing}
                        />
                    </div>
                    <div className="fk-input-container">
                        <label className="fk-label">Zip Code</label>
                        <input
                            type="text"
                            className="fk-input"
                            value={formData.zip}
                            onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                            disabled={!isEditing}
                        />
                    </div>
                </div>

                {isEditing && (
                    <button className="save-btn" onClick={handleSave} disabled={saving}>
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                )}
            </div>
        </div>
    );

    const renderContent = () => {
        switch (activeTab) {
            case 'profile': return renderProfile();
            case 'orders': return <OrdersPage embedded={true} />;
            case 'settings': return (
                <div>
                    <div className="section-header">
                        <h2>Settings</h2>
                    </div>
                    <div className="setting-item">
                        <div className="setting-info">
                            <h4>Email Notifications</h4>
                            <p>Receive emails about new products and offers</p>
                        </div>
                        <label className="switch">
                            <input type="checkbox" defaultChecked />
                            <span className="slider"></span>
                        </label>
                    </div>
                    <div className="setting-item">
                        <div className="setting-info">
                            <h4>SMS Notifications</h4>
                            <p>Receive order updates via SMS</p>
                        </div>
                        <label className="switch">
                            <input type="checkbox" defaultChecked />
                            <span className="slider"></span>
                        </label>
                    </div>
                    <div className="setting-item" style={{ borderBottom: 'none' }}>
                        <div className="setting-info">
                            <h4 style={{ color: '#ef4444' }}>Deactivate Account</h4>
                            <p>Permanently delete your account and data</p>
                        </div>
                        <button style={{ background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' }}>Deactivate</button>
                    </div>
                </div>
            );
            default: return null;
        }
    };

    return (
        <div className="account-container">
            {/* Sidebar */}
            <div className="account-sidebar">
                <div className="user-profile-summary">
                    <div
                        className="user-avatar"
                        onClick={() => fileInputRef.current.click()}
                        title="Click to change profile picture"
                    >
                        {profilePic ? (
                            <img src={profilePic} alt="Profile" />
                        ) : (
                            <span className="user-avatar-placeholder">{user.username.charAt(0).toUpperCase()}</span>
                        )}
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            accept="image/*"
                            onChange={handleProfilePicChange}
                        />
                        {/* Camera Icon Overlay on Hover (optional, keeping simpe for now) */}
                    </div>
                    <div className="user-info">
                        <span className="hello">Hello,</span>
                        <span className="name">{user.username}</span>
                    </div>
                </div>

                <div className="sidebar-menu">
                    <div
                        className={`menu-item ${activeTab === 'profile' ? 'active' : ''}`}
                        onClick={() => setActiveTab('profile')}
                    >
                        <span>👤</span> My Profile Details
                    </div>
                    <div
                        className={`menu-item ${activeTab === 'orders' ? 'active' : ''}`}
                        onClick={() => setActiveTab('orders')}
                    >
                        <span>📦</span> My Orders
                    </div>
                    <div
                        className={`menu-item ${activeTab === 'settings' ? 'active' : ''}`}
                        onClick={() => setActiveTab('settings')}
                    >
                        <span>⚙️</span> Account Settings
                    </div>
                    <div
                        className="menu-item"
                        onClick={() => { logout(); navigate('/'); }}
                        style={{ color: '#ef4444' }}
                    >
                        <span>🚪</span> Logout
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="account-content">
                {renderContent()}
            </div>
        </div>
    );
};

export default AccountPage;
