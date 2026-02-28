const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Calculate match score between candidate skills and job skills
const calculateMatchScore = (candidateSkills, jobSkills) => {
    if (!jobSkills || jobSkills.length === 0) return 0;
    if (!candidateSkills || candidateSkills.length === 0) return 0;

    const candidateSet = candidateSkills.map(s => s.toLowerCase().trim());
    const matchedSkills = jobSkills.filter(skill =>
        candidateSet.includes(skill.toLowerCase().trim())
    );

    return Math.round((matchedSkills.length / jobSkills.length) * 100);
};

// @route   POST /api/applications/:jobId
// @desc    Apply for a job (candidate only)
router.post('/:jobId', protect, authorize('candidate'), async (req, res) => {
    try {
        const job = await Job.findById(req.params.jobId);
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        // Check if already applied
        const existingApp = await Application.findOne({
            job: req.params.jobId,
            candidate: req.user._id
        });
        if (existingApp) {
            return res.status(400).json({ success: false, message: 'Already applied for this job' });
        }

        // Calculate match score
        const candidate = await User.findById(req.user._id);
        const matchScore = calculateMatchScore(candidate.skills, job.skills);

        const application = await Application.create({
            job: req.params.jobId,
            candidate: req.user._id,
            matchScore
        });

        res.status(201).json({ success: true, data: application });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   GET /api/applications/mine
// @desc    Get candidate's applications
router.get('/mine', protect, authorize('candidate'), async (req, res) => {
    try {
        const applications = await Application.find({ candidate: req.user._id })
            .populate({
                path: 'job',
                populate: { path: 'recruiter', select: 'name company' }
            })
            .sort({ appliedAt: -1 });

        res.json({ success: true, data: applications });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   GET /api/applications/job/:jobId
// @desc    Get applicants for a job (recruiter)
router.get('/job/:jobId', protect, authorize('recruiter'), async (req, res) => {
    try {
        const job = await Job.findById(req.params.jobId);
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        // Check ownership
        if (job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const applications = await Application.find({ job: req.params.jobId })
            .populate('candidate', 'name email phone skills resume experience education')
            .sort({ matchScore: -1 });

        res.json({ success: true, data: applications });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   PUT /api/applications/:id/status
// @desc    Update application status (recruiter)
router.put('/:id/status', protect, authorize('recruiter'), async (req, res) => {
    try {
        const { status } = req.body;
        if (!['applied', 'shortlisted', 'rejected'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const application = await Application.findById(req.params.id).populate('job');
        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        // Check ownership of the job
        if (application.job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        application.status = status;
        await application.save();

        res.json({ success: true, data: application });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
