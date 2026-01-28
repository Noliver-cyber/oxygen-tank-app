import React, { useState } from 'react';

const Login = ({ onLogin }) => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [name, setName] = useState(''); // Used as Staff Name
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const endpoint = isRegistering ? '/api/auth/register' : '/api/auth/login';
        const payload = isRegistering
            ? { username, password, staffName: name }
            : { username, password };

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();

            if (!res.ok) throw new Error(data.error || 'Authentication failed');

            if (isRegistering) {
                // Auto login after register or ask to login
                setIsRegistering(false);
                setError('Account created! Please login.');
                setUsername('');
                setPassword('');
            } else {
                onLogin(data.staffName, data.token);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-header">
                <div className="brand-circle">
                    <span className="brand-text">O2</span>
                </div>
                <h1 className="login-title">O2 Tracker</h1>
                <p className="login-subtitle">Hospital Oxygen Tank Management</p>
            </div>

            <div className="login-form">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                    {isRegistering ? 'Create Account' : 'Staff Login'}
                </h2>

                {error && <div className="status-pill bg-crit" style={{ width: '100%', justifyContent: 'center', marginBottom: '1rem' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    {isRegistering && (
                        <div className="input-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                placeholder="e.g. Dr. Smith"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    <div className="input-group">
                        <label>Username</label>
                        <input
                            type="text"
                            placeholder="Enter username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group" style={{ position: 'relative' }}>
                        <label>Password</label>
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{ paddingRight: '3rem' }}
                            required
                        />
                        <button
                            type="button"
                            className="show-password"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>

                    <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }} disabled={loading}>
                        {loading ? 'Processing...' : (isRegistering ? 'Create Account' : 'Login')}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.95rem', color: 'var(--color-primary-light)' }}>
                    {isRegistering ? 'Already have an account?' : 'New staff member?'}
                    <button
                        className="footer-link"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginLeft: '5px' }}
                        onClick={() => {
                            setIsRegistering(!isRegistering);
                            setError('');
                        }}
                    >
                        {isRegistering ? 'Login here' : 'Create Account'}
                    </button>
                </div>
            </div>

            <div className="bottom-text">
                For hospital staff use only
            </div>
        </div>
    );
};

export default Login;
