const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require admin role
router.use(protect, authorize('admin'));

// @route   GET /api/admin/stats
// @desc    Get dashboard statistics
router.get('/stats', async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalCandidates = await User.countDocuments({ role: 'candidate' });
        const totalRecruiters = await User.countDocuments({ role: 'recruiter' });
        const totalJobs = await Job.countDocuments();
        const totalApplications = await Application.countDocuments();
        const appliedCount = await Application.countDocuments({ status: 'applied' });
        const shortlistedCount = await Application.countDocuments({ status: 'shortlisted' });
        const rejectedCount = await Application.countDocuments({ status: 'rejected' });

        // Recent jobs
        const recentJobs = await Job.find()
            .populate('recruiter', 'name company')
            .sort({ createdAt: -1 })
            .limit(5);

        res.json({
            success: true,
            data: {
                totalUsers,
                totalCandidates,
                totalRecruiters,
                totalJobs,
                totalApplications,
                applicationStats: { applied: appliedCount, shortlisted: shortlistedCount, rejected: rejectedCount },
                recentJobs
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   GET /api/admin/users
// @desc    Get all users
router.get('/users', async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        res.json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   GET /api/admin/jobs
// @desc    Get all jobs
router.get('/jobs', async (req, res) => {
    try {
        const jobs = await Job.find()
            .populate('recruiter', 'name email company')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: jobs });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   DELETE /api/admin/jobs/:id
// @desc    Delete inappropriate job
router.delete('/jobs/:id', async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        await Job.findByIdAndDelete(req.params.id);
        // Also delete related applications
        await Application.deleteMany({ job: req.params.id });

        res.json({ success: true, message: 'Job and related applications deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user
router.delete('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Don't allow deleting admin
        if (user.role === 'admin') {
            return res.status(400).json({ success: false, message: 'Cannot delete admin user' });
        }

        await User.findByIdAndDelete(req.params.id);

        // Clean up related data
        if (user.role === 'recruiter') {
            const jobs = await Job.find({ recruiter: req.params.id });
            const jobIds = jobs.map(j => j._id);
            await Application.deleteMany({ job: { $in: jobIds } });
            await Job.deleteMany({ recruiter: req.params.id });
        } else {
            await Application.deleteMany({ candidate: req.params.id });
        }

        res.json({ success: true, message: 'User and related data deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
