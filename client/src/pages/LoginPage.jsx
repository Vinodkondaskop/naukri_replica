import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const userData = await login(email, password);
            if (userData.role === 'admin') {
                navigate('/admin/dashboard');
            } else if (userData.role === 'recruiter') {
                navigate('/recruiter/dashboard');
            } else {
                navigate('/candidate/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page" style={{ background: '#f5f6f8' }}>
            <div className="auth-container">
                <div className="card" style={{ padding: '40px' }}>
                    <h2>Login to your Account</h2>
                    <p className="auth-subtitle">Welcome back! Please enter your credentials.</p>

                    {error && (
                        <div className="alert alert-error">{error}</div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email">Email ID</label>
                            <input
                                type="email"
                                id="email"
                                className="form-control"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    className="form-control"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    style={{ paddingRight: '84px' }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    style={{
                                        position: 'absolute',
                                        right: '10px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        border: 'none',
                                        background: 'transparent',
                                        color: '#275df5',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        padding: '6px 8px',
                                    }}
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary btn-block" disabled={loading}
                            style={{ height: '48px', fontSize: '16px', borderRadius: '8px', marginTop: '8px' }}>
                            {loading ? 'Logging in...' : 'Login'}
                        </button>
                    </form>

                    <p className="auth-toggle">
                        Don't have an account? <Link to="/register">Register here</Link>
                    </p>

                    <div style={{ marginTop: '32px', padding: '16px', background: '#f5f6f8', borderRadius: '8px', border: '1px solid #dbdce6' }}>
                        <p style={{ fontSize: '13px', fontWeight: '600', color: '#121224', marginBottom: '8px' }}>Demo Admin Login</p>
                        <p style={{ fontSize: '13px', color: '#717b9c' }}>
                            Email: <strong>admin@jobportal.com</strong><br />
                            Password: <strong>admin123</strong>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
