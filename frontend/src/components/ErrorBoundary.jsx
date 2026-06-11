import React, { Component } from 'react';

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ error, errorInfo });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '2rem', color: 'white', background: '#1a1a1a', minHeight: '100vh', textAlign: 'center' }}>
                    <h1>Something went wrong.</h1>
                    <p style={{ color: '#ff6b6b' }}>{this.state.error && this.state.error.toString()}</p>
                    <pre style={{ textAlign: 'left', background: '#333', padding: '1rem', overflow: 'auto' }}>
                        {this.state.errorInfo && this.state.errorInfo.componentStack}
                    </pre>
                    <button onClick={() => window.location.href = '/'} style={{ padding: '1rem', marginTop: '1rem' }}>Go Home</button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
