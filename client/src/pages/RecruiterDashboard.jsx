import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const RecruiterDashboard = () => {
    const { user, updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState('post');
    const [isEditingStore, setIsEditingStore] = useState(false);
    const [jobs, setJobs] = useState([]);
    const [jobApplicantCounts, setJobApplicantCounts] = useState({});
    const [applicants, setApplicants] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const [storeProfile, setStoreProfile] = useState({
        storeName: user?.storeName || '',
        storeType: user?.storeType || '',
        storeAddress: user?.storeAddress || '',
        storeCity: user?.storeCity || '',
        storePincode: user?.storePincode || '',
        gstNumber: user?.gstNumber || '',
        numberOfEmployees: user?.numberOfEmployees || '',
        storeTimings: user?.storeTimings || '',
        company: user?.company || '',
        companyDescription: user?.companyDescription || ''
    });

    const [jobForm, setJobForm] = useState({
        title: '', description: '', location: '', salary: '',
        skills: '', jobType: 'Full-time', experience: 'Fresher',
        storeType: '', shift: '', workingDays: '', urgency: '',
        benefits: '', numberOfOpenings: 1, contactPhone: '', storeAddress: ''
    });

    useEffect(() => { fetchJobs(); }, []);

    const fetchJobs = async () => {
        try {
            const res = await api.get('/jobs/recruiter/mine');
            const jobsData = res.data.data || res.data;
            setJobs(jobsData);

            // Fetch applicant counts for each job
            const counts = {};
            await Promise.all(
                jobsData.map(async (job) => {
                    try {
                        const appsRes = await api.get(`/applications/job/${job._id}`);
                        const apps = appsRes.data.data || appsRes.data;
                        counts[job._id] = Array.isArray(apps) ? apps.length : 0;
                    } catch {
                        counts[job._id] = 0;
                    }
                })
            );
            setJobApplicantCounts(counts);
        } catch (err) {
            console.error('Failed to load jobs');
        }
    };

    const handlePostJob = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        try {
            const data = {
                ...jobForm,
                skills: jobForm.skills.split(',').map(s => s.trim()).filter(Boolean),
                benefits: jobForm.benefits.split(',').map(s => s.trim()).filter(Boolean),
                numberOfOpenings: parseInt(jobForm.numberOfOpenings) || 1,
                company: storeProfile.storeName || storeProfile.company || user?.storeName || user?.company || 'My Store'
            };
            await api.post('/jobs', data);
            setMessage('Job posted successfully!');
            setJobForm({
                title: '', description: '', location: '', salary: '', skills: '', jobType: 'Full-time',
                experience: 'Fresher', storeType: '', shift: '', workingDays: '', urgency: '',
                benefits: '', numberOfOpenings: 1, contactPhone: '', storeAddress: ''
            });
            fetchJobs();
        } catch (err) {
            setMessage(err.response?.data?.message || 'Failed to post job.');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteJob = async (jobId) => {
        if (!window.confirm('Delete this job?')) return;
        try {
            await api.delete(`/jobs/${jobId}`);
            setMessage('Job deleted.');
            fetchJobs();
        } catch (err) { setMessage('Failed to delete job.'); }
    };

    const viewApplicants = async (jobId) => {
        setSelectedJobId(jobId);
        try {
            const res = await api.get(`/applications/job/${jobId}`);
            setApplicants(res.data.data || res.data);
        } catch (err) { console.error('Failed to load applicants'); }
    };

    const updateStatus = async (appId, status) => {
        try {
            await api.put(`/applications/${appId}/status`, { status });
            viewApplicants(selectedJobId);
            setMessage(`Applicant ${status}!`);
        } catch (err) { setMessage('Failed to update status.'); }
    };

    const handleStoreUpdate = async (e) => {
        e.preventDefault();
        if (!isEditingStore) return;
        try {
            const res = await api.put('/auth/profile', storeProfile);
            const updated = res.data.data || res.data;
            setMessage('Store profile updated!');
            if (updated) {
                updateUser(updated);
            }
            setIsEditingStore(false);
        } catch (err) {
            setMessage('Failed to update store profile.');
        }
    };

    const getScoreClass = (score) => { if (score >= 70) return 'high'; if (score >= 40) return 'medium'; return 'low'; };

    return (
        <div className="page" style={{ background: '#f5f6f8' }}>
            <div className="container">
                <div className="dashboard-header">
                    <h1>Store Owner Dashboard 🏪</h1>
                    <p>Post jobs, manage your store profile, and review applicants.</p>
                </div>

                <div className="tabs">
                    <button className={`tab ${activeTab === 'post' ? 'active' : ''}`} onClick={() => setActiveTab('post')}>Post Job</button>
                    <button className={`tab ${activeTab === 'manage' ? 'active' : ''}`} onClick={() => setActiveTab('manage')}>My Jobs ({jobs.length})</button>
                    <button className={`tab ${activeTab === 'store' ? 'active' : ''}`} onClick={() => setActiveTab('store')}>Store Profile</button>
                </div>

                {message && (
                    <div className={`alert ${message.includes('success') || message.includes('deleted') || message.includes('updated') || message.includes('posted') || message.includes('shortlisted') || message.includes('rejected') ? 'alert-success' : 'alert-error'}`}>{message}</div>
                )}

                {/* Post Job Tab */}
                {activeTab === 'post' && (
                    <div className="card">
                        <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '24px' }}>Post a Store Job</h2>
                        <form onSubmit={handlePostJob}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label>Job Title *</label>
                                    <input type="text" className="form-control" placeholder="e.g. Billing Counter Staff"
                                        value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>Location *</label>
                                    <input type="text" className="form-control" placeholder="e.g. Malviya Nagar, Delhi"
                                        value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} required />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Job Description *</label>
                                <textarea className="form-control" placeholder="Describe the role, daily tasks, working environment..."
                                    value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} required
                                    style={{ minHeight: '120px' }} />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label>Monthly Salary</label>
                                    <input type="text" className="form-control" placeholder="e.g. ₹8,000 - ₹12,000"
                                        value={jobForm.salary} onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Store Type</label>
                                    <select className="form-control" value={jobForm.storeType}
                                        onChange={(e) => setJobForm({ ...jobForm, storeType: e.target.value })}>
                                        <option value="">Select</option>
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
                                </div>
                                <div className="form-group">
                                    <label>Job Type</label>
                                    <select className="form-control" value={jobForm.jobType}
                                        onChange={(e) => setJobForm({ ...jobForm, jobType: e.target.value })}>
                                        <option value="Full-time">Full-time</option>
                                        <option value="Part-time">Part-time</option>
                                        <option value="Contract">Contract</option>
                                        <option value="Internship">Internship</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label>Shift Timing</label>
                                    <select className="form-control" value={jobForm.shift}
                                        onChange={(e) => setJobForm({ ...jobForm, shift: e.target.value })}>
                                        <option value="">Select</option>
                                        <option value="Morning">🌅 Morning</option>
                                        <option value="Evening">🌇 Evening</option>
                                        <option value="Night">🌙 Night</option>
                                        <option value="Flexible">⏰ Flexible</option>
                                        <option value="Rotational">🔄 Rotational</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Working Days</label>
                                    <input type="text" className="form-control" placeholder="e.g. Mon-Sat or All 7 days"
                                        value={jobForm.workingDays} onChange={(e) => setJobForm({ ...jobForm, workingDays: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Urgency</label>
                                    <select className="form-control" value={jobForm.urgency}
                                        onChange={(e) => setJobForm({ ...jobForm, urgency: e.target.value })}>
                                        <option value="">Select</option>
                                        <option value="Immediate">⚡ Immediate</option>
                                        <option value="Within a Week">Within a Week</option>
                                        <option value="Within a Month">Within a Month</option>
                                        <option value="Flexible">Flexible</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label>Experience Required</label>
                                    <input type="text" className="form-control" placeholder="e.g. Fresher, 1 year"
                                        value={jobForm.experience} onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Number of Openings</label>
                                    <input type="number" className="form-control" min="1" value={jobForm.numberOfOpenings}
                                        onChange={(e) => setJobForm({ ...jobForm, numberOfOpenings: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Contact Phone</label>
                                    <input type="text" className="form-control" placeholder="+91 XXXXXXXXXX"
                                        value={jobForm.contactPhone} onChange={(e) => setJobForm({ ...jobForm, contactPhone: e.target.value })} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Required Skills (comma separated)</label>
                                <input type="text" className="form-control" placeholder="Billing, Customer service, Hindi speaking..."
                                    value={jobForm.skills} onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })} />
                            </div>

                            <div className="form-group">
                                <label>Benefits Offered (comma separated)</label>
                                <input type="text" className="form-control" placeholder="Food, PF, Accommodation, Insurance, Weekly off..."
                                    value={jobForm.benefits} onChange={(e) => setJobForm({ ...jobForm, benefits: e.target.value })} />
                            </div>

                            <div className="form-group">
                                <label>Store Address (for this job)</label>
                                <input type="text" className="form-control" placeholder="Full store address for candidates to visit"
                                    value={jobForm.storeAddress} onChange={(e) => setJobForm({ ...jobForm, storeAddress: e.target.value })} />
                            </div>

                            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '8px' }}>
                                {loading ? 'Posting...' : 'Post Store Job'}
                            </button>
                        </form>
                    </div>
                )}

                {/* Manage Jobs Tab */}
                {activeTab === 'manage' && (
                    <div>
                        {jobs.length === 0 ? (
                            <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📋</div>
                                <h3>No Jobs Posted Yet</h3>
                                <p style={{ color: '#717b9c', marginTop: '8px' }}>Post your first store job to start receiving applications.</p>
                            </div>
                        ) : (
                            <>
                                <div className="table-container" style={{ marginBottom: '24px' }}>
                                    <table>
                                        <thead>
                                            <tr><th>Title</th><th>Location</th><th>Store Type</th><th>Shift</th><th>Openings</th><th>Actions</th></tr>
                                        </thead>
                                        <tbody>
                                            {jobs.map(job => (
                                                <tr key={job._id}>
                                                    <td style={{ fontWeight: '600' }}>{job.title}</td>
                                                    <td>{job.location || '—'}</td>
                                                    <td>{job.storeType || '—'}</td>
                                                    <td>{job.shift || '—'}</td>
                                                    <td>{job.numberOfOpenings || 1}</td>
                                                    <td style={{ display: 'flex', gap: '8px' }}>
                                                        <button
                                                            className="btn btn-primary btn-sm"
                                                            onClick={() => viewApplicants(job._id)}
                                                        >
                                                            Applicants{typeof jobApplicantCounts[job._id] === 'number' ? ` (${jobApplicantCounts[job._id]})` : ''}
                                                        </button>
                                                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteJob(job._id)}>Delete</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {selectedJobId && (
                                    <div className="card">
                                        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>Applicants ({applicants.length})</h3>
                                        {applicants.length === 0 ? (
                                            <p style={{ color: '#717b9c' }}>No applicants yet.</p>
                                        ) : (
                                            applicants.map(app => (
                                                <div key={app._id} className="applicant-card">
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                                                        <div>
                                                            <p style={{ fontWeight: '600', fontSize: '15px' }}>{app.candidate?.name}</p>
                                                            <p style={{ fontSize: '13px', color: '#717b9c' }}>{app.candidate?.email} {app.candidate?.phone && `• ${app.candidate.phone}`}</p>
                                                            {app.candidate?.city && <p style={{ fontSize: '12px', color: '#9aa1b3' }}>📍 {app.candidate.city}</p>}
                                                            {app.candidate?.resume ? (
                                                                <a
                                                                    href={`http://localhost:5000/uploads/${app.candidate.resume}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="btn btn-secondary btn-sm"
                                                                    style={{ marginTop: '8px', display: 'inline-block' }}
                                                                >
                                                                    📄 View CV
                                                                </a>
                                                            ) : (
                                                                <p style={{ marginTop: '8px', fontSize: '12px', color: '#9aa1b3' }}>
                                                                    no resume found
                                                                </p>
                                                            )}
                                                            <div style={{ marginTop: '6px' }}>
                                                                {/* <p style={{ fontSize: '12px', color: '#717b9c', marginBottom: '4px' }}>
                                                                    Skills match: <strong>{app.matchScore != null ? `${app.matchScore}%` : 'N/A'}</strong>
                                                                </p> */}
                                                                {app.candidate?.skills?.length > 0 ? (
                                                                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                                                        {app.candidate.skills.map((s, i) => (
                                                                            <span key={i} className="skill-tag">{s}</span>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    <p style={{ fontSize: '12px', color: '#9aa1b3', margin: 0 }}>Skills: NA</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            <span className={`match-score ${getScoreClass(app.matchScore)}`}>{app.matchScore}%</span>
                                                            {app.status === 'applied' ? (
                                                                <>
                                                                    <button className="btn btn-success btn-sm" onClick={() => updateStatus(app._id, 'shortlisted')}>Shortlist</button>
                                                                    <button className="btn btn-danger btn-sm" onClick={() => updateStatus(app._id, 'rejected')}>Reject</button>
                                                                </>
                                                            ) : (
                                                                <span className={`badge badge-${app.status}`}>{app.status}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}

                {/* Store Profile Tab */}
                {activeTab === 'store' && (
                    <div className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>🏪 Store Profile</h2>
                            {!isEditingStore && (
                                <button
                                    type="button"
                                    onClick={() => setIsEditingStore(true)}
                                    style={{
                                        border: 'none',
                                        background: 'transparent',
                                        color: '#275df5',
                                        fontSize: '14px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}
                                >
                                    ✏️ Edit
                                </button>
                            )}
                        </div>

                        {/* VIEW MODE */}
                        {!isEditingStore && (
                            <div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                    <div>
                                        <p style={{ fontSize: '12px', color: '#717b9c', marginBottom: '4px' }}>Store Name</p>
                                        <p style={{ fontSize: '14px', color: '#121224', fontWeight: 500 }}>{storeProfile.storeName || '—'}</p>
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '12px', color: '#717b9c', marginBottom: '4px' }}>Store Type</p>
                                        <p style={{ fontSize: '14px', color: '#121224', fontWeight: 500 }}>{storeProfile.storeType || '—'}</p>
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '12px', color: '#717b9c', marginBottom: '4px' }}>Location</p>
                                        <p style={{ fontSize: '14px', color: '#121224', fontWeight: 500 }}>
                                            {storeProfile.storeCity || '—'}{storeProfile.storeCity || storeProfile.storePincode ? ', ' : ''}{storeProfile.storePincode || ''}
                                        </p>
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '12px', color: '#717b9c', marginBottom: '4px' }}>Active Jobs</p>
                                        <p style={{ fontSize: '14px', color: '#121224', fontWeight: 500 }}>{jobs.length}</p>
                                    </div>
                                </div>

                                <h3 style={{ fontSize: '16px', fontWeight: '600', margin: '16px 0 8px', color: '#275df5' }}>Store Address</h3>
                                <div style={{ fontSize: '14px', color: '#4a536b', marginBottom: '16px' }}>
                                    <p style={{ marginBottom: '4px' }}>{storeProfile.storeAddress || '—'}</p>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                    <div>
                                        <p style={{ fontSize: '12px', color: '#717b9c', marginBottom: '4px' }}>Store Operating Hours</p>
                                        <p style={{ fontSize: '14px', color: '#121224', fontWeight: 500 }}>{storeProfile.storeTimings || '—'}</p>
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '12px', color: '#717b9c', marginBottom: '4px' }}>Number of Staff</p>
                                        <p style={{ fontSize: '14px', color: '#121224', fontWeight: 500 }}>{storeProfile.numberOfEmployees || '—'}</p>
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '12px', color: '#717b9c', marginBottom: '4px' }}>GST Number</p>
                                        <p style={{ fontSize: '14px', color: '#121224', fontWeight: 500 }}>{storeProfile.gstNumber || '—'}</p>
                                    </div>
                                </div>

                                <h3 style={{ fontSize: '16px', fontWeight: '600', margin: '16px 0 8px', color: '#275df5' }}>About Store</h3>
                                <p style={{ fontSize: '14px', color: '#4a536b', whiteSpace: 'pre-wrap' }}>
                                    {storeProfile.companyDescription || 'Add a short description to tell candidates about your store.'}
                                </p>
                            </div>
                        )}

                        {/* EDIT MODE */}
                        {isEditingStore && (
                        <form onSubmit={handleStoreUpdate}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label>Store / Shop Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Sharma General Store"
                                        value={storeProfile.storeName}
                                        onChange={(e) => setStoreProfile({ ...storeProfile, storeName: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Store Type</label>
                                    <select
                                        className="form-control"
                                        value={storeProfile.storeType}
                                        onChange={(e) => setStoreProfile({ ...storeProfile, storeType: e.target.value })}
                                    >
                                        <option value="">Select</option>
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
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Store Address</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Full address of your store/shop"
                                    value={storeProfile.storeAddress}
                                    onChange={(e) => setStoreProfile({ ...storeProfile, storeAddress: e.target.value })}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label>City</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="City"
                                        value={storeProfile.storeCity}
                                        onChange={(e) => setStoreProfile({ ...storeProfile, storeCity: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>PIN Code</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="6-digit PIN"
                                        value={storeProfile.storePincode}
                                        onChange={(e) => setStoreProfile({ ...storeProfile, storePincode: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>GST Number (optional)</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="GST number if available"
                                        value={storeProfile.gstNumber}
                                        onChange={(e) => setStoreProfile({ ...storeProfile, gstNumber: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Number of Current Staff</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. 5"
                                        value={storeProfile.numberOfEmployees}
                                        onChange={(e) => setStoreProfile({ ...storeProfile, numberOfEmployees: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Store Operating Hours</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="e.g. 9:00 AM - 9:00 PM"
                                    value={storeProfile.storeTimings}
                                    onChange={(e) => setStoreProfile({ ...storeProfile, storeTimings: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label>About Your Store</label>
                                <textarea
                                    className="form-control"
                                    placeholder="Briefly describe your store, what you sell, how long you've been in business..."
                                    value={storeProfile.companyDescription}
                                    onChange={(e) => setStoreProfile({ ...storeProfile, companyDescription: e.target.value })}
                                    style={{ minHeight: '100px' }}
                                />
                            </div>

                            <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        setStoreProfile({
                                            storeName: user?.storeName || '',
                                            storeType: user?.storeType || '',
                                            storeAddress: user?.storeAddress || '',
                                            storeCity: user?.storeCity || '',
                                            storePincode: user?.storePincode || '',
                                            gstNumber: user?.gstNumber || '',
                                            numberOfEmployees: user?.numberOfEmployees || '',
                                            storeTimings: user?.storeTimings || '',
                                            company: user?.company || '',
                                            companyDescription: user?.companyDescription || ''
                                        });
                                        setIsEditingStore(false);
                                    }}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Save
                                </button>
                            </div>
                        </form>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecruiterDashboard;
