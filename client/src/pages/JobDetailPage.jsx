import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const JobDetailPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [applied, setApplied] = useState(false);
    const [matchScore, setMatchScore] = useState(null);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const res = await api.get(`/jobs/${id}`);
                setJob(res.data.data || res.data);
            } catch (err) {
                setMessage('Failed to load job details.');
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
    }, [id]);

    // Calculate skill match (same logic as backend) for preview
    const calculateMatchScore = (candidateSkills, jobSkills) => {
        if (!jobSkills || jobSkills.length === 0) return 0;
        if (!candidateSkills || candidateSkills.length === 0) return 0;

        const candidateSet = candidateSkills.map(s => s.toLowerCase().trim());
        const matchedSkills = jobSkills.filter(skill =>
            candidateSet.includes(skill.toLowerCase().trim())
        );

        return Math.round((matchedSkills.length / jobSkills.length) * 100);
    };

    useEffect(() => {
        const checkApplicationAndPreviewScore = async () => {
            if (user && user.role === 'candidate') {
                try {
                    const res = await api.get('/applications/mine');
                    const apps = res.data.data || res.data;
                    const existing = apps.find(app => app.job?._id === id);
                    if (existing) {
                        setApplied(true);
                        setMatchScore(existing.matchScore);
                    } else if (job) {
                        const score = calculateMatchScore(user.skills || [], job.skills || []);
                        setMatchScore(score);
                    }
                } catch (err) {
                    if (job) {
                        const score = calculateMatchScore(user.skills || [], job.skills || []);
                        setMatchScore(score);
                    }
                }
            } else {
                setMatchScore(null);
            }
        };
        checkApplicationAndPreviewScore();
    }, [user, id, job]);

    const handleApply = async () => {
        if (!user) { navigate('/login'); return; }
        setApplying(true);
        try {
            const res = await api.post(`/applications/${id}`);
            const app = res.data.data || res.data.application || res.data;
            setApplied(true);
            setMatchScore(app.matchScore);
            setMessage('Application submitted successfully!');
        } catch (err) {
            setMessage(err.response?.data?.message || 'Failed to apply.');
        } finally {
            setApplying(false);
        }
    };

    const getScoreClass = (score) => {
        if (score >= 70) return 'high';
        if (score >= 40) return 'medium';
        return 'low';
    };

    if (loading) {
        return (
            <div className="page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="page">
                <div className="container" style={{ textAlign: 'center', padding: '80px 0' }}>
                    <h2>Job Not Found</h2>
                    <p style={{ color: '#717b9c', marginTop: '8px' }}>This job listing may have been removed.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="page" style={{ background: '#f5f6f8' }}>
            <div className="container">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>

                    {/* Main Content */}
                    <div>
                        {/* Job Header Card */}
                        <div className="card" style={{ marginBottom: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px', color: '#121224' }}>{job.title}</h1>
                                    <p style={{ fontSize: '16px', color: '#275df5', fontWeight: '600', marginBottom: '16px' }}>{job.company}</p>
                                </div>
                                {job.storeType && <span className="skill-tag" style={{ fontSize: '14px', padding: '6px 14px' }}>{job.storeType}</span>}
                            </div>

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', fontSize: '14px', color: '#717b9c' }}>
                                <span>📍 {job.location || 'Local'}</span>
                                <span>💰 {job.salary || 'Negotiable'}</span>
                                {job.shift && <span>🕐 {job.shift} Shift</span>}
                                {job.workingDays && <span>📅 {job.workingDays}</span>}
                                {job.experience && <span>📊 {job.experience}</span>}
                                {job.numberOfOpenings > 1 && <span>👥 {job.numberOfOpenings} openings</span>}
                                {job.urgency && <span>⚡ {job.urgency}</span>}
                            </div>

                            {job.skills?.length > 0 && (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                                    {job.skills.map((skill, i) => (
                                        <span key={i} className="skill-tag">{skill}</span>
                                    ))}
                                </div>
                            )}

                            {job.benefits?.length > 0 && (
                                <div style={{ marginTop: '16px', padding: '12px 16px', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                                    <p style={{ fontSize: '13px', fontWeight: '600', color: '#166534', marginBottom: '6px' }}>Benefits Offered</p>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {job.benefits.map((b, i) => (
                                            <span key={i} style={{ padding: '4px 10px', background: 'white', borderRadius: '12px', fontSize: '12px', color: '#166534', border: '1px solid #bbf7d0' }}>
                                                ✅ {b}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Description Card */}
                        <div className="card" style={{ marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>Job Description</h2>
                            <div style={{ fontSize: '14px', lineHeight: '1.8', color: '#4a536b', whiteSpace: 'pre-wrap' }}>
                                {job.description}
                            </div>
                        </div>

                        {/* Store Address */}
                        {job.storeAddress && (
                            <div className="card">
                                <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '12px' }}>📍 Store Location</h2>
                                <p style={{ fontSize: '14px', color: '#4a536b' }}>{job.storeAddress}</p>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div>
                        {/* Apply Card */}
                        <div className="card" style={{ marginBottom: '20px', textAlign: 'center' }}>
                            {message && (
                                <div className={`alert ${applied ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: '16px', textAlign: 'left' }}>
                                    {message}
                                </div>
                            )}

                            {user?.role === 'candidate' && (
                                <div style={{ marginBottom: '16px' }}>
                                    <p style={{ fontSize: '13px', color: '#717b9c', marginBottom: '8px' }}>Profile Match</p>
                                    <span
                                        className={`match-score ${getScoreClass(matchScore || 0)}`}
                                        style={{ fontSize: '20px', padding: '8px 20px' }}
                                    >
                                        {matchScore !== null ? `${matchScore}%` : 'N/A'}
                                    </span>
                                </div>
                            )}

                            {user?.role === 'candidate' ? (
                                applied ? (
                                    <button className="btn btn-success btn-block" disabled>✓ Already Applied</button>
                                ) : (
                                    <button className="btn btn-primary btn-block" onClick={handleApply} disabled={applying}
                                        style={{ height: '48px', fontSize: '16px' }}>
                                        {applying ? 'Applying...' : 'Apply Now'}
                                    </button>
                                )
                            ) : !user ? (
                                <button className="btn btn-primary btn-block" onClick={() => navigate('/login')}
                                    style={{ height: '48px', fontSize: '16px' }}>Login to Apply</button>
                            ) : null}

                            {job.contactPhone && (
                                <div style={{ marginTop: '16px', padding: '12px', background: '#f5f6f8', borderRadius: '8px', fontSize: '14px' }}>
                                    📞 Contact: <strong>{job.contactPhone}</strong>
                                </div>
                            )}
                        </div>

                        {/* Store Info Card */}
                        <div className="card">
                            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px' }}>About Store</h3>
                            <p style={{ fontSize: '16px', color: '#275df5', fontWeight: '600', marginBottom: '8px' }}>
                                {job.recruiter?.storeName || job.company}
                            </p>
                            {job.recruiter?.storeType && (
                                <p style={{ fontSize: '13px', color: '#717b9c', marginBottom: '4px' }}>Type: {job.recruiter.storeType}</p>
                            )}
                            {job.recruiter?.storeCity && (
                                <p style={{ fontSize: '13px', color: '#717b9c', marginBottom: '4px' }}>📍 {job.recruiter.storeCity}</p>
                            )}
                            {job.recruiter?.storeTimings && (
                                <p style={{ fontSize: '13px', color: '#717b9c', marginBottom: '4px' }}>🕐 {job.recruiter.storeTimings}</p>
                            )}
                            <p style={{ fontSize: '12px', color: '#9aa1b3', marginTop: '12px' }}>
                                Posted {new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobDetailPage;
