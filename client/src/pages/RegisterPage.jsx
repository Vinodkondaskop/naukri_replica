import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../naukri-register.css';

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', phone: '', role: 'candidate'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const setRole = (role) => {
        setFormData({ ...formData, role });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        setLoading(true);
        try {
            const userData = await register(formData.name, formData.email, formData.password, formData.role);
            if (formData.phone) {
                const api = (await import('../utils/api')).default;
                await api.put('/auth/profile', { phone: formData.phone });
            }
            if (userData.role === 'recruiter') navigate('/recruiter/dashboard');
            else navigate('/candidate/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="naukri-register-page">
            <main className="naukri-main" style={{ paddingTop: '20px' }}>
                <div className="naukri-container">

                    {/* Left Sidebar */}
                    <aside className="naukri-sidebar">
                        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                            <div style={{ width: '160px', height: '160px', background: '#f5f6f8', borderRadius: '50%', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '64px' }}>
                                🏪
                            </div>
                        </div>
                        <h3>On registering, you can</h3>
                        <ul className="naukri-benefit-list">
                            <li className="naukri-benefit-item">
                                <span className="naukri-check-icon">✓</span>
                                <span>Find reliable staff for your local store or shop</span>
                            </li>
                            <li className="naukri-benefit-item">
                                <span className="naukri-check-icon">✓</span>
                                <span>Get matched with candidates near your area</span>
                            </li>
                            <li className="naukri-benefit-item">
                                <span className="naukri-check-icon">✓</span>
                                <span>Post jobs with shifts, benefits & salary details</span>
                            </li>
                            <li className="naukri-benefit-item">
                                <span className="naukri-check-icon">✓</span>
                                <span>Find local store jobs near you as a candidate</span>
                            </li>
                        </ul>
                    </aside>

                    {/* Right Form */}
                    <section className="naukri-form-card">
                        <div className="naukri-form-header">
                            <h1 className="naukri-form-title">Create your LocalHire profile</h1>
                            <p className="naukri-form-subtitle">Connecting local stores with the right staff</p>
                        </div>

                        {error && <div className="naukri-error">{error}</div>}

                        <form onSubmit={handleSubmit}>
                            <div className="naukri-form-group">
                                <label className="naukri-label">
                                    Full name<span className="naukri-label-required">*</span>
                                </label>
                                <input type="text" name="name" className="naukri-input" placeholder="What is your name?"
                                    value={formData.name} onChange={handleChange} required />
                            </div>

                            <div className="naukri-form-group">
                                <label className="naukri-label">
                                    Email ID<span className="naukri-label-required">*</span>
                                </label>
                                <input type="email" name="email" className="naukri-input" placeholder="Tell us your Email ID"
                                    value={formData.email} onChange={handleChange} required />
                                <span className="naukri-input-hint">We'll send relevant job updates to this email</span>
                            </div>

                            <div className="naukri-form-group">
                                <label className="naukri-label">
                                    Password<span className="naukri-label-required">*</span>
                                </label>
                                <input type="password" name="password" className="naukri-input" placeholder="(Minimum 6 characters)"
                                    value={formData.password} onChange={handleChange} required />
                            </div>

                            <div className="naukri-form-group">
                                <label className="naukri-label">
                                    Mobile number<span className="naukri-label-required">*</span>
                                </label>
                                <div style={{ display: 'flex' }}>
                                    <div style={{ width: '60px', border: '1px solid #dbdce6', borderRight: 'none', borderRadius: '8px 0 0 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f6f8', fontSize: '14px', color: '#121224' }}>
                                        +91
                                    </div>
                                    <input type="text" name="phone" className="naukri-input" style={{ borderRadius: '0 8px 8px 0' }}
                                        placeholder="Mobile number" value={formData.phone} onChange={handleChange} required />
                                </div>
                                <span className="naukri-input-hint">Store owners / recruiters will contact you on this number</span>
                            </div>

                            <div className="naukri-form-group">
                                <label className="naukri-label">I am a<span className="naukri-label-required">*</span></label>
                                <div className="naukri-work-status">
                                    <div className={`naukri-status-card ${formData.role === 'candidate' ? 'selected' : ''}`}
                                        onClick={() => setRole('candidate')}>
                                        <div className="naukri-status-card-header">
                                            <span className="naukri-status-title">👤 Job Seeker</span>
                                            <span className="naukri-radio"></span>
                                        </div>
                                        <span className="naukri-status-desc">I'm looking for a job at a local store or shop</span>
                                    </div>
                                    <div className={`naukri-status-card ${formData.role === 'recruiter' ? 'selected' : ''}`}
                                        onClick={() => setRole('recruiter')}>
                                        <div className="naukri-status-card-header">
                                            <span className="naukri-status-title">🏪 Store Owner</span>
                                            <span className="naukri-radio"></span>
                                        </div>
                                        <span className="naukri-status-desc">I own a store / shop and want to hire staff</span>
                                    </div>
                                </div>
                            </div>

                            <p className="naukri-terms" style={{ marginBottom: '24px' }}>
                                By clicking Register, you agree to the <a href="#">Terms and Conditions</a> & <a href="#">Privacy Policy</a> of LocalHire
                            </p>

                            <button type="submit" className="naukri-btn-submit" disabled={loading}>
                                {loading ? 'Registering...' : 'Register now'}
                            </button>
                        </form>

                        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#717b9c' }}>
                            Already have an account? <Link to="/login" style={{ color: '#275df5', fontWeight: '600' }}>Login here</Link>
                        </p>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default RegisterPage;
