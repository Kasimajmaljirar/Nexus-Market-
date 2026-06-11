import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../Auth.css';

const AuthPage = () => {
    const [isRightPanelActive, setIsRightPanelActive] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { login } = useAuth();

    // Login State
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [loginView, setLoginView] = useState('login'); // 'login', 'forgot', 'reset'

    // Forgot Password State
    const [resetCode, setResetCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [msg, setMsg] = useState('');

    // Signup State
    const [signupName, setSignupName] = useState('');
    const [signupEmail, setSignupEmail] = useState('');
    const [signupPassword, setSignupPassword] = useState('');
    const [signupError, setSignupError] = useState('');

    useEffect(() => {
        // Determine initial state based on URL
        if (location.pathname === '/signup') {
            setIsRightPanelActive(true);
        } else {
            setIsRightPanelActive(false);
        }
    }, [location.pathname]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoginError('');
        try {
            const res = await fetch('http://localhost:5000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: loginEmail, password: loginPassword })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Login failed');

            login(data.user);
            navigate('/');
        } catch (err) {
            setLoginError(err.message);
        }
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setSignupError('');
        try {
            const res = await fetch('http://localhost:5000/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: signupName, email: signupEmail, password: signupPassword })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Registration failed');

            // On success, switch to login panel and fill email
            setIsRightPanelActive(false);
            setLoginEmail(signupEmail);
            setMsg('Account created! Please sign in.');
            navigate('/login'); // Update URL to match view
        } catch (err) {
            setSignupError(err.message);
        }
    };

    const handleSendCode = async (e) => {
        e.preventDefault();
        setLoginError('');
        setMsg('');
        try {
            const res = await fetch('http://localhost:5000/api/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: loginEmail })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to send code');

            setMsg(`Code sent! (Simulated: ${data.simulated_code})`);
            setLoginView('reset');
        } catch (err) {
            setLoginError(err.message);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLoginError('');
        setMsg('');
        try {
            const res = await fetch('http://localhost:5000/api/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: loginEmail, code: resetCode, new_password: newPassword })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Reset failed');

            setMsg('Password reset successfully! Please login.');
            setLoginView('login');
            setLoginPassword('');
        } catch (err) {
            setLoginError(err.message);
        }
    };

    const togglePanel = (isSignUp) => {
        setIsRightPanelActive(isSignUp);
        // Also update the URL without page reload
        navigate(isSignUp ? '/signup' : '/login');
        // Reset specific view states if needed?
        if (!isSignUp) setLoginView('login');
    };

    return (
        <div className="auth-wrapper">
            <div className="video-background">
                <video autoPlay loop muted playsInline className="back-video">
                    <source src="https://assets.mixkit.co/videos/preview/mixkit-network-lines-on-black-background-28688-large.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
                <div className="video-overlay"></div>
            </div>

            <div className={`auth-container-modern ${isRightPanelActive ? 'right-panel-active' : ''}`} id="container">

                {/* Sign Up Container */}
                <div className="form-container sign-up-container">
                    <form className="auth-form" onSubmit={handleSignup} autoComplete="off">
                        <h1 className="auth-title">Create Account</h1>
                        <p className="auth-desc">Use your email for registration</p>

                        {signupError && <div className="error-message">{signupError}</div>}

                        <input
                            type="text"
                            placeholder="Name"
                            className="auth-input"
                            value={signupName}
                            onChange={(e) => setSignupName(e.target.value)}
                            required
                            autoComplete="off"
                        />
                        <input
                            type="email"
                            placeholder="Email"
                            className="auth-input"
                            value={signupEmail}
                            onChange={(e) => setSignupEmail(e.target.value)}
                            required
                            autoComplete="off"
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            className="auth-input"
                            value={signupPassword}
                            onChange={(e) => setSignupPassword(e.target.value)}
                            required
                            autoComplete="new-password"
                        />
                        <button className="action-btn">Sign Up</button>
                    </form>
                </div>

                {/* Sign In Container */}
                <div className="form-container sign-in-container">
                    {loginView === 'login' && (
                        <form className="auth-form" onSubmit={handleLogin} autoComplete="off">
                            <h1 className="auth-title">Sign in</h1>
                            <p className="auth-desc">Welcome back to Nexus</p>

                            {/* Success Msg (e.g. from signup redirect) */}
                            {msg && <div className="success-message">{msg}</div>}
                            {loginError && <div className="error-message">{loginError}</div>}

                            <input
                                type="email"
                                placeholder="Email"
                                className="auth-input"
                                value={loginEmail}
                                onChange={(e) => setLoginEmail(e.target.value)}
                                required
                                autoComplete="off"
                            />
                            <input
                                type="password"
                                placeholder="Password"
                                className="auth-input"
                                value={loginPassword}
                                onChange={(e) => setLoginPassword(e.target.value)}
                                required
                                autoComplete="new-password"
                            />

                            <span
                                className="forgot-link"
                                onClick={() => { setLoginView('forgot'); setLoginError(''); setMsg(''); }}
                                style={{ cursor: 'pointer' }}
                            >
                                Forgot your password?
                            </span>

                            <button className="action-btn">Sign In</button>
                        </form>
                    )}

                    {loginView === 'forgot' && (
                        <form className="auth-form" onSubmit={handleSendCode}>
                            <h1 className="auth-title">Reset Password</h1>
                            <p className="auth-desc">Enter email to receive code</p>

                            {loginError && <div className="error-message">{loginError}</div>}

                            <input
                                type="email"
                                placeholder="Email"
                                className="auth-input"
                                value={loginEmail}
                                onChange={(e) => setLoginEmail(e.target.value)}
                                required
                            />

                            <button className="action-btn">Send Code</button>
                            <span
                                className="forgot-link"
                                onClick={() => { setLoginView('login'); setLoginError(''); }}
                                style={{ cursor: 'pointer', marginTop: '1rem' }}
                            >
                                Back to Sign In
                            </span>
                        </form>
                    )}

                    {loginView === 'reset' && (
                        <form className="auth-form" onSubmit={handleResetPassword}>
                            <h1 className="auth-title">New Password</h1>
                            <p className="auth-desc">Enter code and new password</p>

                            {msg && <div className="success-message">{msg}</div>}
                            {loginError && <div className="error-message">{loginError}</div>}

                            <input
                                type="text"
                                placeholder="6-digit Code"
                                className="auth-input"
                                value={resetCode}
                                onChange={(e) => setResetCode(e.target.value)}
                                required
                            />
                            <input
                                type="password"
                                placeholder="New Password"
                                className="auth-input"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                            />

                            <button className="action-btn">Reset Password</button>
                            <span
                                className="forgot-link"
                                onClick={() => { setLoginView('login'); setLoginError(''); }}
                                style={{ cursor: 'pointer', marginTop: '1rem' }}
                            >
                                Back to Sign In
                            </span>
                        </form>
                    )}
                </div>

                {/* Overlay Container */}
                <div className="overlay-container">
                    <div className="overlay">
                        <div className="overlay-panel overlay-left">
                            <h1 className="auth-title">Welcome Back!</h1>
                            <p className="auth-desc">To keep connected with us please login with your personal info</p>
                            <button className="ghost-btn" onClick={() => togglePanel(false)}>Sign In</button>
                        </div>
                        <div className="overlay-panel overlay-right">
                            <h1 className="auth-title">Hello, Friend!</h1>
                            <p className="auth-desc">Enter your personal details and start journey with us</p>
                            <button className="ghost-btn" onClick={() => togglePanel(true)}>Sign Up</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
