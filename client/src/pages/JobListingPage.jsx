import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const JobListingPage = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [location, setLocation] = useState('');
    const [storeType, setStoreType] = useState('');
    const [shift, setShift] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (location) params.append('location', location);
            if (storeType) params.append('storeType', storeType);
            if (shift) params.append('shift', shift);
            params.append('page', page);
            params.append('limit', 9);

            const res = await api.get(`/jobs?${params.toString()}`);
            setJobs(res.data.data || res.data.jobs || []);
            setTotalPages(res.data.pagination?.pages || res.data.pages || 1);
            setTotal(res.data.pagination?.total || res.data.total || 0);
        } catch (err) {
            console.error('Failed to load jobs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchJobs(); }, [page]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchJobs();
    };

    return (
        <div className="page" style={{ background: '#f5f6f8' }}>
            <div className="container">
                <div style={{ marginBottom: '8px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#121224' }}>Find Store Jobs Near You</h1>
                    <p style={{ color: '#717b9c', fontSize: '14px' }}>
                        {total} openings found {search && `for "${search}"`}
                    </p>
                </div>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="search-bar">
                    <input type="text" className="form-control" placeholder="🔍 Search by role, store, skill..."
                        value={search} onChange={(e) => setSearch(e.target.value)} />
                    <input type="text" className="form-control" placeholder="📍 City / Area"
                        value={location} onChange={(e) => setLocation(e.target.value)} style={{ maxWidth: '160px' }} />
                    <select className="form-control" value={storeType} onChange={(e) => setStoreType(e.target.value)} style={{ maxWidth: '160px' }}>
                        <option value="">All Store Types</option>
                        <option value="Grocery">🛒 Grocery</option>
                        <option value="Clothing">👗 Clothing</option>
                        <option value="Electronics">📱 Electronics</option>
                        <option value="Restaurant">🍕 Restaurant</option>
                        <option value="Medical">💊 Medical</option>
                        <option value="Hardware">🔧 Hardware</option>
                        <option value="Bakery">🍰 Bakery</option>
                        <option value="Salon">💈 Salon</option>
                        <option value="General Store">🏪 General Store</option>
                        <option value="Other">Other</option>
                    </select>
                    <select className="form-control" value={shift} onChange={(e) => setShift(e.target.value)} style={{ maxWidth: '140px' }}>
                        <option value="">All Shifts</option>
                        <option value="Morning">🌅 Morning</option>
                        <option value="Evening">🌇 Evening</option>
                        <option value="Night">🌙 Night</option>
                        <option value="Flexible">⏰ Flexible</option>
                        <option value="Rotational">🔄 Rotational</option>
                    </select>
                    <button type="submit" className="btn btn-primary">Search</button>
                </form>

                {/* Results */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px 0' }}>
                        <div className="spinner" style={{ margin: '0 auto' }}></div>
                    </div>
                ) : jobs.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
                        <h3 style={{ marginBottom: '8px' }}>No Store Jobs Found</h3>
                        <p style={{ color: '#717b9c' }}>Try changing your search or filters.</p>
                    </div>
                ) : (
                    <div className="jobs-grid">
                        {jobs.map(job => (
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
                                        {job.shift && <span>🕐 {job.shift}</span>}
                                        {job.numberOfOpenings > 1 && <span>👥 {job.numberOfOpenings} openings</span>}
                                        {job.urgency && <span>⚡ {job.urgency}</span>}
                                    </div>
                                    {job.skills?.length > 0 && (
                                        <div className="job-skills">
                                            {job.skills.slice(0, 4).map((skill, i) => (
                                                <span key={i} className="skill-tag">{skill}</span>
                                            ))}
                                        </div>
                                    )}
                                    {job.benefits?.length > 0 && (
                                        <div style={{ marginTop: '10px', fontSize: '12px', color: '#45c081' }}>
                                            ✅ {job.benefits.join(' • ')}
                                        </div>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {totalPages > 1 && (
                    <div className="pagination">
                        <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>← Previous</button>
                        <span className="page-info">Page {page} of {totalPages}</span>
                        <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>Next →</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default JobListingPage;
