import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../Cart.css';
import '../Payment.css';

const CheckoutPage = () => {
    const { cart, cartTotal, clearCart } = useCart();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Form and Payment States
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');
    const [zip, setZip] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('');

    // Card State
    const [cardNumber, setCardNumber] = useState('');
    const [cardExpiry, setCardExpiry] = useState('');
    const [cardCvv, setCardCvv] = useState('');
    const [cardName, setCardName] = useState('');

    // UPI State
    const [upiId, setUpiId] = useState('');

    // Verification States (Mock)
    const [showModal, setShowModal] = useState(false);
    const [modalStep, setModalStep] = useState(''); // 'processing', 'otp', 'success', 'qr'
    const [otp, setOtp] = useState('');
    const [timer, setTimer] = useState(300); // 5 mins for UPI
    const [captcha, setCaptcha] = useState('');
    const [userCaptcha, setUserCaptcha] = useState('');

    useEffect(() => {
        if (user) {
            fetch(`http://localhost:5000/api/users/${user.id}`)
                .then(res => res.json())
                .then(data => {
                    if (data.phone) setPhone(data.phone);
                    if (data.zip) setZip(data.zip);
                    if (data.address) setAddress(`${data.address}, ${data.city || ''}, ${data.zip || ''}`);
                });
        }
    }, [user]);

    // Generate random captcha
    useEffect(() => {
        setCaptcha(Math.random().toString(36).substring(2, 6).toUpperCase());
    }, []);

    const handleMethodChange = (method) => {
        setPaymentMethod(method);
    };

    const loadRazorpayScript = (src) => {
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = src;
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const displayRazorpay = async () => {
        const res = await loadRazorpayScript("https://checkout.razorpay.com/v1/checkout.js");

        if (!res) {
            alert("Razorpay SDK failed to load. Are you online?");
            return;
        }

        try {
            const orderRes = await fetch("http://localhost:5000/api/create-razorpay-order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ amount: cartTotal }),
            });
            const orderData = await orderRes.json();
            
            if (!orderRes.ok) throw new Error(orderData.error);

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_YOUR_KEY_ID", 
                amount: orderData.amount,
                currency: orderData.currency,
                name: "Nexus E-commerce",
                description: "Order Payment",
                order_id: orderData.id,
                handler: async function (response) {
                    await confirmPayment(response.razorpay_payment_id);
                },
                prefill: {
                    name: user?.username || "Nexus User",
                    email: user?.email || "test@example.com",
                    contact: phone || "9999999999",
                    method: paymentMethod === 'upi' ? 'upi' : 'card'
                },
                theme: { color: "#61dafb" }
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();
        } catch (error) {
            alert("Payment setup failed: " + error.message);
        }
    };

    const initiatePayment = () => {
        if (!address || !phone || !zip) {
            alert("Please complete your delivery details in Profile first.");
            navigate('/account');
            return;
        }

        if (!paymentMethod) {
            alert("Please select a payment method.");
            return;
        }

        if (paymentMethod === 'card' || paymentMethod === 'upi') {
            displayRazorpay();
        }
        else if (paymentMethod === 'cod') {
            setShowModal(true);
            setModalStep('captcha'); // Confirm COD
        }
    };

    const [smsNotification, setSmsNotification] = useState(null);

    const confirmPayment = async (razorpayPaymentId = null) => {
        // Final API Call after "Verification"
        try {
            const res = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user.id,
                    items: cart,
                    total_amount: cartTotal,
                    shipping_address: address,
                    payment_method: paymentMethod,
                    payment_details: { 
                        phone: paymentMethod === 'upi' ? phone : null,
                        razorpay_payment_id: razorpayPaymentId 
                    }
                })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Payment Failed');

            setModalStep('success');

            // Show Simulated SMS Notification
            // If real SMS was enabled in backend, this would not be needed, but since we are dev, we show both.
            // But let's clarify in the UI that this IS the message they should have received.
            if (data.sms_simulated && data.sms_simulated.text) {
                setTimeout(() => {
                    setSmsNotification(data.sms_simulated);
                }, 1000);
            }

            setTimeout(() => {
                clearCart();
                setShowModal(false);
                // navigate(`/track/${data.tracking_number}`); 
                // Delay navigation slightly to let them see the SMS
                setTimeout(() => navigate(`/track/${data.tracking_number}`), 3000);
            }, 3000);

        } catch (err) {
            alert(err.message);
            setShowModal(false);
        }
    };

    const handleOtpSubmit = () => {
        if (otp === '123456') { // Mock OTP
            setModalStep('processing');
            setTimeout(confirmPayment, 2000);
        } else {
            alert("Incorrect OTP (Hint: 123456)");
        }
    };


    const handleCaptchaSubmit = () => {
        if (userCaptcha === captcha) {
            setModalStep('processing');
            setTimeout(confirmPayment, 1500);
        } else {
            alert("Incorrect Captcha");
            setCaptcha(Math.random().toString(36).substring(2, 6).toUpperCase());
        }
    };

    // Decrement UPI Timer
    useEffect(() => {
        let interval;
        if (modalStep === 'qr' && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0 && modalStep === 'qr') {
            // Fake success after timeout for demo? Or fail? Let's auto-succeed for user delight
            setModalStep('processing');
            setTimeout(confirmPayment, 1000);
        }
        return () => clearInterval(interval);
    }, [modalStep, timer]);

    if (cart.length === 0) return <div className="container" style={{ paddingTop: '120px' }}><h2>Cart is Empty</h2></div>;

    return (
        <div className="container cart-container">
            <h1 className="cart-title">Checkout</h1>
            <div className="cart-grid">
                {/* Left: Address & Payment Options */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* 1. Address Section */}
                    <div className="cart-items" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>1. Delivery Address</h3>
                            <button onClick={() => navigate('/account')} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}>Change</button>
                        </div>
                        <div style={{ color: 'var(--text-secondary)' }}>
                            <p style={{ fontWeight: 'bold', color: 'var(--text-primary)', margin: '0 0 0.5rem 0' }}>{user?.username}, {phone}</p>
                            <p>{address}</p>
                        </div>
                    </div>

                    {/* 2. Order Summary (Compact) */}
                    <div className="cart-items" style={{ padding: '1.5rem' }}>
                        <h3 style={{ margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>2. Order Summary</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>{cart.length} Items • Total: <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>${cartTotal.toFixed(2)}</span></p>
                    </div>

                    {/* 3. Payment Methods */}
                    <div className="cart-items" style={{ padding: '1.5rem' }}>
                        <h3 style={{ margin: '0 0 1.5rem 0', color: 'white', background: 'var(--primary)', padding: '0.5rem 1rem', display: 'inline-block', borderRadius: '4px' }}>3. Payment Options</h3>

                        <div className="payment-method-list">

                            {/* Option 1: UPI */}
                            <div className={`payment-option ${paymentMethod === 'upi' ? 'selected' : ''}`}>
                                <div className="payment-header" onClick={() => handleMethodChange('upi')}>
                                    <input type="radio" checked={paymentMethod === 'upi'} readOnly />
                                    <span>UPI</span>
                                </div>
                                {paymentMethod === 'upi' && (
                                    <div className="payment-content">
                                        <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>Pay by any UPI app</p>
                                        <input
                                            type="text"
                                            placeholder="Enter UPI ID (e.g. user@bank)"
                                            value={upiId}
                                            onChange={(e) => setUpiId(e.target.value)}
                                            style={{ padding: '0.8rem', width: '100%', maxWidth: '300px', borderRadius: '4px', border: '1px solid #ccc' }}
                                        />
                                        <button className="checkout-btn" style={{ marginTop: '1rem', width: 'auto' }} onClick={initiatePayment}>Verify & Pay</button>
                                    </div>
                                )}
                            </div>

                            {/* Option 2: Card */}
                            <div className={`payment-option ${paymentMethod === 'card' ? 'selected' : ''}`}>
                                <div className="payment-header" onClick={() => handleMethodChange('card')}>
                                    <input type="radio" checked={paymentMethod === 'card'} readOnly />
                                    <span>Credit / Debit / ATM Card</span>
                                </div>
                                {paymentMethod === 'card' && (
                                    <div className="payment-content">
                                        <input type="text" placeholder="Card Number" maxLength="19" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} style={{ display: 'block', width: '100%', padding: '0.8rem', marginBottom: '1rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                                        <div style={{ display: 'flex', gap: '1rem' }}>
                                            <input type="text" placeholder="MM/YY" maxLength="5" value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} style={{ padding: '0.8rem', width: '100px', borderRadius: '4px', border: '1px solid #ccc' }} />
                                            <input type="password" placeholder="CVV" maxLength="3" value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} style={{ padding: '0.8rem', width: '80px', borderRadius: '4px', border: '1px solid #ccc' }} />
                                        </div>
                                        <button className="checkout-btn" style={{ marginTop: '1rem', width: 'auto' }} onClick={initiatePayment}>Pay ${cartTotal.toFixed(2)}</button>
                                    </div>
                                )}
                            </div>

                            {/* Option 3: COD */}
                            <div className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                                <div className="payment-header" onClick={() => handleMethodChange('cod')}>
                                    <input type="radio" checked={paymentMethod === 'cod'} readOnly />
                                    <span>Cash on Delivery</span>
                                </div>
                                {paymentMethod === 'cod' && (
                                    <div className="payment-content">
                                        <p>Pay cash at time of delivery.</p>
                                        <button className="checkout-btn" style={{ marginTop: '1rem', width: 'auto' }} onClick={initiatePayment}>Place Order</button>
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                </div>

                {/* Right: Price Details */}
                <div className="cart-summary" style={{ height: 'fit-content' }}>
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>Price Details</h3>
                    <div style={{ padding: '1rem 0' }}>
                        <div className="summary-row">
                            <span>Price ({cart.length} items)</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                        <div className="summary-row">
                            <span>Delivery Charges</span>
                            <span style={{ color: 'var(--success)' }}>FREE</span>
                        </div>
                        <div className="total-row" style={{ borderTop: '1px dashed rgba(255,255,255,0.2)', marginTop: '1rem', paddingTop: '1rem' }}>
                            <span>Total Payable</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                        <span>🛡️</span> Safe and Secure Payments.
                    </div>
                </div>
            </div>

            {/* MOCK PAYMENT MODAL */}
            {showModal && (
                <div className="payment-modal-overlay">
                    <div className="payment-modal">
                        {modalStep === 'processing' && (
                            <div className="modal-body">
                                <div className="bank-spinner"></div>
                                <h3>Processing Payment...</h3>
                                <p>Do not hit back or refresh.</p>
                            </div>
                        )}

                        {modalStep === 'otp' && (
                            <div>
                                <div className="modal-header">
                                    <h3>3D Secure Verification</h3>
                                    <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}>×</button>
                                </div>
                                <div className="modal-body">
                                    <span className="bank-logo">BANK OF NEXUS</span>
                                    <p>An OTP has been sent to your registered mobile number.</p>
                                    <input
                                        type="text"
                                        className="otp-input"
                                        maxLength="6"
                                        placeholder="Enter OTP"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                    />
                                    <button className="verify-btn" onClick={handleOtpSubmit}>SUBMIT</button>
                                    <p style={{ fontSize: '0.8rem', marginTop: '1rem', color: '#666' }}>Hint: Use 123456</p>
                                </div>
                            </div>
                        )}

                        {modalStep === 'qr' && (
                            <div className="modal-body">
                                <h3>Scan to Pay</h3>
                                <p>${cartTotal.toFixed(2)}</p>
                                <div className="qr-container">
                                    {/* Mock QR - in real life use a library */}
                                    <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=${upiId}&pn=Nexus&am=${cartTotal}&cu=USD`} alt="UPI QR" />
                                </div>
                                <div className="timer">0{Math.floor(timer / 60)}:{timer % 60 < 10 ? '0' : ''}{timer % 60}</div>
                                <p>Complete the payment on your UPI App</p>
                                {/* Auto-simulating checking status... */}
                                <button className="verify-btn" onClick={() => { setModalStep('processing'); setTimeout(confirmPayment, 2000); }}>I Have Paid</button>
                            </div>
                        )}

                        {modalStep === 'captcha' && (
                            <div className="modal-body">
                                <h3>Confirm Human</h3>
                                <p>Please enter the characters below to confirm COD order.</p>
                                <div style={{ marginBottom: '1rem' }}>
                                    <span className="captcha-box">{captcha}</span>
                                    <button onClick={() => setCaptcha(Math.random().toString(36).substring(2, 6).toUpperCase())} style={{ cursor: 'pointer', border: 'none', background: 'none' }}>↻</button>
                                </div>
                                <input
                                    type="text"
                                    className="otp-input"
                                    maxLength="4"
                                    placeholder="Enter Characters"
                                    value={userCaptcha}
                                    onChange={(e) => setUserCaptcha(e.target.value.toUpperCase())}
                                />
                                <button className="verify-btn" onClick={handleCaptchaSubmit}>CONFIRM ORDER</button>
                            </div>
                        )}

                        {modalStep === 'success' && (
                            <div className="modal-body">
                                <div style={{ color: 'var(--success)', fontSize: '3rem', marginBottom: '1rem' }}>✓</div>
                                <h3>{paymentMethod === 'cod' ? 'Order Placed Successfully!' : 'Payment Successful!'}</h3>
                                <p>Redirecting you to tracking...</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Simulated SMS Notification Popup */}
            {smsNotification && (
                <div className="sms-notification-popup">
                    <div className="sms-header">
                        <span className="sms-icon">💬</span>
                        <span className="sms-app-name">Messages • now</span>
                    </div>
                    <div className="sms-content">
                        <strong>Nexus</strong>
                        <p>{smsNotification.text}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CheckoutPage;
