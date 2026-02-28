import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const CandidateDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [profile, setProfile] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        skills: user?.skills?.join(', ') || '',
        experience: user?.experience || '',
        education: user?.education || '',
        // New local vendor fields
        address: user?.address || '',
        city: user?.city || '',
        pincode: user?.pincode || '',
        dateOfBirth: user?.dateOfBirth || '',
        gender: user?.gender || '',
        languages: user?.languages?.join(', ') || '',
        preferredJobType: user?.preferredJobType || '',
        expectedSalary: user?.expectedSalary || '',
        availability: user?.availability || '',
        aadhaarNumber: user?.aadhaarNumber || '',
        workPreference: user?.workPreference?.join(', ') || '',
        previousStoreExperience: user?.previousStoreExperience || ''
    });

    useEffect(() => { fetchApplications(); }, []);

    const fetchApplications = async () => {
        try {
            const res = await api.get('/applications/mine');
            setApplications(res.data.data || res.data);
        } catch (err) { console.error('Failed to load applications'); }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        try {
            const data = {
                name: profile.name,
                phone: profile.phone,
                skills: profile.skills.split(',').map(s => s.trim()).filter(Boolean),
                experience: profile.experience,
                education: profile.education,
                address: profile.address,
                city: profile.city,
                pincode: profile.pincode,
                dateOfBirth: profile.dateOfBirth,
                gender: profile.gender,
                languages: profile.languages.split(',').map(s => s.trim()).filter(Boolean),
                preferredJobType: profile.preferredJobType,
                expectedSalary: profile.expectedSalary,
                availability: profile.availability,
                aadhaarNumber: profile.aadhaarNumber,
                workPreference: profile.workPreference.split(',').map(s => s.trim()).filter(Boolean),
                previousStoreExperience: profile.previousStoreExperience
            };
            await api.put('/auth/profile', data);
            setMessage('Profile updated successfully!');
        } catch (err) {
            setMessage('Failed to update profile.');
        } finally {
            setLoading(false);
        }
    };

    const handleResumeUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.type !== 'application/pdf') { setMessage('Only PDF files are accepted.'); return; }
        const formData = new FormData();
        formData.append('resume', file);
        try {
            await api.post('/auth/upload-resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setMessage('Resume uploaded successfully!');
        } catch (err) { setMessage('Failed to upload resume.'); }
    };

    const getScoreClass = (score) => {
        if (score >= 70) return 'high';
        if (score >= 40) return 'medium';
        return 'low';
    };

    const getStatusBadge = (status) => {
        const classes = { applied: 'badge-applied', shortlisted: 'badge-shortlisted', rejected: 'badge-rejected' };
        return <span className={`badge ${classes[status] || 'badge-applied'}`}>{status}</span>;
    };

    return (
        <div className="page" style={{ background: '#f5f6f8' }}>
            <div className="container">
                <div className="dashboard-header">
                    <h1>Welcome, {user?.name} 👋</h1>
                    <p>Build your profile, upload your resume, and find local store jobs near you.</p>
                </div>

                <div className="tabs">
                    <button className={`tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>Profile</button>
                    <button className={`tab ${activeTab === 'resume' ? 'active' : ''}`} onClick={() => setActiveTab('resume')}>Resume</button>
                    <button className={`tab ${activeTab === 'applications' ? 'active' : ''}`} onClick={() => setActiveTab('applications')}>Applications ({applications.length})</button>
                </div>

                {message && (
                    <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-error'}`}>{message}</div>
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="card">
                        <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '24px' }}>Personal Details</h2>
                        <form onSubmit={handleProfileUpdate}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input type="text" className="form-control" value={profile.name}
                                        onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Phone</label>
                                    <input type="text" className="form-control" placeholder="+91 XXXXXXXXXX" value={profile.phone}
                                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Date of Birth</label>
                                    <input type="date" className="form-control" value={profile.dateOfBirth}
                                        onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Gender</label>
                                    <select className="form-control" value={profile.gender}
                                        onChange={(e) => setProfile({ ...profile, gender: e.target.value })}>
                                        <option value="">Select</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <h3 style={{ fontSize: '16px', fontWeight: '600', margin: '24px 0 16px', color: '#275df5' }}>📍 Address Details</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                    <label>Full Address</label>
                                    <input type="text" className="form-control" placeholder="House No, Street, Area..."
                                        value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>City</label>
                                    <input type="text" className="form-control" placeholder="Enter city" value={profile.city}
                                        onChange={(e) => setProfile({ ...profile, city: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>PIN Code</label>
                                    <input type="text" className="form-control" placeholder="6-digit PIN code" value={profile.pincode}
                                        onChange={(e) => setProfile({ ...profile, pincode: e.target.value })} />
                                </div>
                            </div>

                            <h3 style={{ fontSize: '16px', fontWeight: '600', margin: '24px 0 16px', color: '#275df5' }}>💼 Work Details</h3>
                            <div className="form-group">
                                <label>Skills (comma separated)</label>
                                <input type="text" className="form-control" placeholder="Billing, Customer Service, Cooking, Delivery..."
                                    value={profile.skills} onChange={(e) => setProfile({ ...profile, skills: e.target.value })} />
                                <span style={{ fontSize: '12px', color: '#717b9c', marginTop: '4px', display: 'block' }}>Used for matching you with jobs</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div className="form-group">
                                    <label>Experience</label>
                                    <input type="text" className="form-control" placeholder="e.g. 2 years" value={profile.experience}
                                        onChange={(e) => setProfile({ ...profile, experience: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Education</label>
                                    <input type="text" className="form-control" placeholder="e.g. 10th Pass, 12th Pass, Graduate" value={profile.education}
                                        onChange={(e) => setProfile({ ...profile, education: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Languages Spoken (comma separated)</label>
                                    <input type="text" className="form-control" placeholder="Hindi, English, Tamil..."
                                        value={profile.languages} onChange={(e) => setProfile({ ...profile, languages: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Preferred Job Type</label>
                                    <select className="form-control" value={profile.preferredJobType}
                                        onChange={(e) => setProfile({ ...profile, preferredJobType: e.target.value })}>
                                        <option value="">Select</option>
                                        <option value="Full-time">Full-time</option>
                                        <option value="Part-time">Part-time</option>
                                        <option value="Both">Both</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Expected Monthly Salary</label>
                                    <input type="text" className="form-control" placeholder="e.g. ₹10,000 - ₹15,000" value={profile.expectedSalary}
                                        onChange={(e) => setProfile({ ...profile, expectedSalary: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Availability to Join</label>
                                    <select className="form-control" value={profile.availability}
                                        onChange={(e) => setProfile({ ...profile, availability: e.target.value })}>
                                        <option value="">Select</option>
                                        <option value="Immediate">Immediate</option>
                                        <option value="1 Week">1 Week</option>
                                        <option value="2 Weeks">2 Weeks</option>
                                        <option value="1 Month">1 Month</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Work Preference (comma separated)</label>
                                <input type="text" className="form-control" placeholder="Billing, Counter, Delivery, Warehouse, Helper, Cooking, Packaging..."
                                    value={profile.workPreference} onChange={(e) => setProfile({ ...profile, workPreference: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Previous Store/Shop Experience</label>
                                <textarea className="form-control" placeholder="Describe any previous work at stores, shops, restaurants etc."
                                    value={profile.previousStoreExperience}
                                    onChange={(e) => setProfile({ ...profile, previousStoreExperience: e.target.value })}
                                    style={{ minHeight: '80px' }} />
                            </div>

                            <h3 style={{ fontSize: '16px', fontWeight: '600', margin: '24px 0 16px', color: '#275df5' }}>🪪 Identity Verification</h3>
                            <div className="form-group">
                                <label>Aadhaar Number (optional, for verification)</label>
                                <input type="text" className="form-control" placeholder="XXXX-XXXX-XXXX" value={profile.aadhaarNumber}
                                    onChange={(e) => setProfile({ ...profile, aadhaarNumber: e.target.value })} />
                                <span style={{ fontSize: '12px', color: '#717b9c', marginTop: '4px', display: 'block' }}>
                                    Your Aadhaar will be kept confidential and used only for verification
                                </span>
                            </div>

                            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '8px' }}>
                                {loading ? 'Saving...' : 'Save Profile'}
                            </button>
                        </form>
                    </div>
                )}

                {/* Resume Tab */}
                {activeTab === 'resume' && (
                    <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📄</div>
                        <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
                            {user?.resume ? 'Resume Uploaded' : 'Upload Your Resume'}
                        </h2>
                        <p style={{ color: '#717b9c', fontSize: '14px', marginBottom: '24px' }}>
                            {user?.resume ? `Current file: ${user.resume}` : 'PDF only, max 5MB. Improve your match scores.'}
                        </p>
                        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                            {user?.resume ? 'Replace Resume' : 'Upload Resume (PDF)'}
                            <input type="file" accept=".pdf" onChange={handleResumeUpload} style={{ display: 'none' }} />
                        </label>
                    </div>
                )}

                {/* Applications Tab */}
                {activeTab === 'applications' && (
                    <div>
                        {applications.length === 0 ? (
                            <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📋</div>
                                <h3>No Applications Yet</h3>
                                <p style={{ color: '#717b9c', marginTop: '8px' }}>Start browsing store jobs and apply!</p>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Job Title</th>
                                            <th>Store</th>
                                            <th>Applied On</th>
                                            <th>Match</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {applications.map(app => (
                                            <tr key={app._id}>
                                                <td style={{ fontWeight: '600' }}>{app.job?.title || 'Deleted'}</td>
                                                <td>{app.job?.company || '—'}</td>
                                                <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                                                <td><span className={`match-score ${getScoreClass(app.matchScore)}`}>{app.matchScore}%</span></td>
                                                <td>{getStatusBadge(app.status)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CandidateDashboard;
