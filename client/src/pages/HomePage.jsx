import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import api from '../utils/api';

const HomePage = () => {
    const { user } = useAuth();
    const [featuredJobs, setFeaturedJobs] = useState([]);
    const [stats, setStats] = useState({ jobs: 0, stores: 0, candidates: 0 });

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const res = await api.get('/jobs?limit=6');
                setFeaturedJobs(res.data.data || res.data.jobs || []);
                const total = res.data.pagination?.total || res.data.total || 0;
                setStats({
                    jobs: total,
                    stores: Math.floor(total / 2) + 1,
                    candidates: Math.floor(total * 3) + 10
                });
            } catch (err) {
                console.log('Jobs not loaded yet');
            }
        };
        fetchJobs();
    }, []);

    return (
        <div className="page">
            <div className="container">

                {/* Hero Section */}
                <section className="hero">
                    <h1>
                        Hire Staff For Your <span>Local Store</span><br />
                        India's #1 Local Vendor Hiring Portal
                    </h1>
                    <p>
                        Find reliable staff for your grocery store, restaurant, salon, or any local business.
                        Candidates — find jobs near you at local shops and stores!
                    </p>
                    <div className="hero-actions">
                        {!user ? (
                            <>
                                <Link to="/register" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '16px', borderRadius: '24px' }}>
                                    Register Now — It's Free
                                </Link>
                                <Link to="/jobs" className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: '16px', borderRadius: '24px' }}>
                                    Browse Store Jobs
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link to="/jobs" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '16px', borderRadius: '24px' }}>
                                    Search Store Jobs
                                </Link>
                                {user.role === 'candidate' && (
                                    <Link to="/candidate/dashboard" className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: '16px', borderRadius: '24px' }}>
                                        My Dashboard
                                    </Link>
                                )}
                                {user.role === 'recruiter' && (
                                    <Link to="/recruiter/dashboard" className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: '16px', borderRadius: '24px' }}>
                                        Post a Store Job
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </section>

                {/* Stats */}
                {/* <section className="stats-grid" style={{ marginTop: '20px' }}>
                    <div className="stat-card">
                        <div className="stat-icon">🏪</div>
                        <div className="stat-number">{stats.jobs}+</div>
                        <div className="stat-label">Store Openings</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">🛒</div>
                        <div className="stat-number">{stats.stores}+</div>
                        <div className="stat-label">Local Stores Hiring</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">👤</div>
                        <div className="stat-number">{stats.candidates}+</div>
                        <div className="stat-label">Active Candidates</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">⭐</div>
                        <div className="stat-number">95%</div>
                        <div className="stat-label">Hiring Success Rate</div>
                    </div>
                </section> */}

                {/* Featured Jobs */}
                {featuredJobs.length > 0 && (
                    <section style={{ marginTop: '48px' }}>
                        <div className="section-header">
                            <h2>🔥 Latest Store Openings</h2>
                            <Link to="/jobs" className="btn btn-secondary btn-sm">View All →</Link>
                        </div>
                        <div className="jobs-grid">
                            {featuredJobs.map(job => (
                                <Link to={`/jobs/${job._id}`} key={job._id} style={{ textDecoration: 'none', color: 'inherit' }}>
                                    <div className="job-card">
                                        <div className="job-card-header">
                                            <div>
                                                <h3>{job.title}</h3>
                                                <span className="job-company">{job.company}</span>
                                            </div>
                                            {job.storeType && <span className="skill-tag">{job.storeType}</span>}
                                        </div>
                                        <div className="job-meta">
                                            <span>📍 {job.location || 'Local'}</span>
                                            <span>💰 {job.salary || 'Negotiable'}</span>
                                            {job.shift && <span>🕐 {job.shift} Shift</span>}
                                            {job.numberOfOpenings > 1 && <span>👥 {job.numberOfOpenings} openings</span>}
                                        </div>
                                        {job.skills?.length > 0 && (
                                            <div className="job-skills">
                                                {job.skills.slice(0, 4).map((skill, i) => (
                                                    <span key={i} className="skill-tag">{skill}</span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* How It Works */}
                <section style={{ marginTop: '64px', marginBottom: '40px' }}>
                    <h2 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '1.5rem' }}>How It Works</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
                        <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🏪</div>
                            <h3 style={{ marginBottom: '8px', fontSize: '18px' }}>For Store Owners</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Register your store, post jobs with shifts & benefits, find the right staff quickly.</p>
                        </div>
                        <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>👤</div>
                            <h3 style={{ marginBottom: '8px', fontSize: '18px' }}>For Candidates</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Create your profile, search for local store jobs near you, apply in one click.</p>
                        </div>
                        <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🤝</div>
                            <h3 style={{ marginBottom: '8px', fontSize: '18px' }}>Get Hired Locally</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Smart skill matching connects the right candidate with the right store. Get hired fast!</p>
                        </div>
                    </div>
                </section>

                {/* Store Types */}
                <section style={{ marginBottom: '40px' }}>
                    <h2 style={{ textAlign: 'center', marginBottom: '32px', fontSize: '1.5rem' }}>Hiring Across Store Types</h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px' }}>
                        {['🛒 Grocery', '👗 Clothing', '📱 Electronics', '🍕 Restaurant', '💊 Medical', '🔧 Hardware', '🍰 Bakery', '💈 Salon', '🏪 General Store'].map((type, i) => (
                            <div key={i} className="card" style={{ padding: '16px 24px', textAlign: 'center', minWidth: '140px' }}>
                                <span style={{ fontSize: '14px', fontWeight: '600' }}>{type}</span>
                            </div>
                        ))}
                    </div>
                </section>

            </div>
        </div>
    );
};

export default HomePage;
