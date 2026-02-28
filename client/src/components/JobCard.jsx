import { useNavigate } from 'react-router-dom';

const JobCard = ({ job }) => {
    const navigate = useNavigate();

    return (
        <div className="job-card" onClick={() => navigate(`/jobs/${job._id}`)} id={`job-${job._id}`}>
            <div className="job-card-header">
                <div>
                    <h3>{job.title}</h3>
                    <div className="job-company">🏢 {job.company}</div>
                </div>
                <span className="badge badge-applied">{job.jobType || 'Full-time'}</span>
            </div>

            <div className="job-meta">
                <span>📍 {job.location}</span>
                <span>💰 {job.salary}</span>
                <span>📅 {new Date(job.createdAt).toLocaleDateString()}</span>
            </div>

            {job.skills && job.skills.length > 0 && (
                <div className="job-skills">
                    {job.skills.slice(0, 5).map((skill, i) => (
                        <span key={i} className="skill-tag">{skill}</span>
                    ))}
                    {job.skills.length > 5 && (
                        <span className="skill-tag">+{job.skills.length - 5} more</span>
                    )}
                </div>
            )}
        </div>
    );
};

export default JobCard;
