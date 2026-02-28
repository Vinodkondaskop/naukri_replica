import { useState, useEffect } from 'react';
import api from '../utils/api';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('stats');
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, usersRes, jobsRes] = await Promise.all([
                api.get('/admin/stats'),
                api.get('/admin/users'),
                api.get('/admin/jobs')
            ]);
            setStats(statsRes.data.data);
            setUsers(usersRes.data.data);
            setJobs(jobsRes.data.data);
        } catch (err) {
            console.error('Failed to load admin data');
        }
    };

    const handleDeleteJob = async (jobId) => {
        if (!window.confirm('Delete this job and all related applications?')) return;
        try {
            await api.delete(`/admin/jobs/${jobId}`);
            setMessage('Job deleted successfully.');
            fetchData();
        } catch (err) {
            setMessage('Failed to delete job.');
        }
    };

    const getRoleBadge = (role) => {
        const classes = { candidate: 'badge-candidate', recruiter: 'badge-recruiter', admin: 'badge-admin' };
        return <span className={`badge ${classes[role]}`}>{role}</span>;
    };

    return (
        <div className="page" style={{ background: '#f5f6f8' }}>
            <div className="container">
                <div className="dashboard-header">
                    <h1>Admin Dashboard ⚙️</h1>
                    <p>Manage the platform — users, jobs, and view analytics.</p>
                </div>

                {/* Tabs */}
                <div className="tabs">
                    <button className={`tab ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>
                        Overview
                    </button>
                    <button className={`tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
                        Users ({users.length})
                    </button>
                    <button className={`tab ${activeTab === 'jobs' ? 'active' : ''}`} onClick={() => setActiveTab('jobs')}>
                        Jobs ({jobs.length})
                    </button>
                </div>

                {message && (
                    <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-error'}`}>
                        {message}
                    </div>
                )}

                {/* Stats Tab */}
                {activeTab === 'stats' && stats && (
                    <div>
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon">👥</div>
                                <div className="stat-number">{stats.totalUsers || 0}</div>
                                <div className="stat-label">Total Users</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">💼</div>
                                <div className="stat-number">{stats.totalJobs || 0}</div>
                                <div className="stat-label">Total Jobs</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">📄</div>
                                <div className="stat-number">{stats.totalApplications || 0}</div>
                                <div className="stat-label">Applications</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">👤</div>
                                <div className="stat-number">{stats.candidates || 0}</div>
                                <div className="stat-label">Candidates</div>
                            </div>
                        </div>

                        {/* Application Status Breakdown */}
                        {stats.applicationStats && (
                            <div className="card" style={{ marginTop: '24px' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Application Status Breakdown</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                                    {Object.entries(stats.applicationStats).map(([status, count]) => (
                                        <div key={status} style={{ padding: '20px', background: '#f5f6f8', borderRadius: '8px', textAlign: 'center' }}>
                                            <div style={{ fontSize: '24px', fontWeight: '800', color: status === 'applied' ? '#457eff' : status === 'shortlisted' ? '#45c081' : '#ff5a5f' }}>
                                                {count}
                                            </div>
                                            <div style={{ fontSize: '13px', color: '#717b9c', textTransform: 'capitalize', marginTop: '4px' }}>
                                                {status}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Recent Jobs */}
                        {stats.recentJobs?.length > 0 && (
                            <div className="card" style={{ marginTop: '24px' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Recent Jobs</h3>
                                {stats.recentJobs.map(job => (
                                    <div key={job._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #eef0f5' }}>
                                        <div>
                                            <p style={{ fontWeight: '600', fontSize: '14px' }}>{job.title}</p>
                                            <p style={{ fontSize: '13px', color: '#717b9c' }}>{job.company}</p>
                                        </div>
                                        <span style={{ fontSize: '12px', color: '#9aa1b3' }}>
                                            {new Date(job.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Users Tab */}
                {activeTab === 'users' && (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u._id}>
                                        <td style={{ fontWeight: '600' }}>{u.name}</td>
                                        <td>{u.email}</td>
                                        <td>{getRoleBadge(u.role)}</td>
                                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Jobs Tab */}
                {activeTab === 'jobs' && (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Company</th>
                                    <th>Location</th>
                                    <th>Posted</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {jobs.map(job => (
                                    <tr key={job._id}>
                                        <td style={{ fontWeight: '600' }}>{job.title}</td>
                                        <td>{job.company}</td>
                                        <td>{job.location || '—'}</td>
                                        <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteJob(job._id)}>
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
