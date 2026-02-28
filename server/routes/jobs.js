const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/jobs
// @desc    Get all jobs with search, filters, pagination
router.get('/', async (req, res) => {
    try {
        const { search, location, salary, jobType, storeType, shift, page = 1, limit = 10 } = req.query;
        let query = {};

        // Text search
        if (search) {
            query.$text = { $search: search };
        }

        // Location filter
        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }

        // Salary filter
        if (salary) {
            query.salary = { $regex: salary, $options: 'i' };
        }

        // Job type filter
        if (jobType) {
            query.jobType = jobType;
        }

        // Store type filter
        if (storeType) {
            query.storeType = storeType;
        }

        // Shift filter
        if (shift) {
            query.shift = shift;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await Job.countDocuments(query);
        const jobs = await Job.find(query)
            .populate('recruiter', 'name email company')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        res.json({
            success: true,
            data: jobs,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   GET /api/jobs/recruiter/mine
// @desc    Get recruiter's own jobs
router.get('/recruiter/mine', protect, authorize('recruiter'), async (req, res) => {
    try {
        const jobs = await Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 });
        res.json({ success: true, data: jobs });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   GET /api/jobs/:id
// @desc    Get single job
router.get('/:id', async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate('recruiter', 'name email company companyDescription storeName storeType storeAddress storeCity storeTimings phone');
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }
        res.json({ success: true, data: job });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   POST /api/jobs
// @desc    Create job (recruiter only)
router.post('/', protect, authorize('recruiter'), async (req, res) => {
    try {
        req.body.recruiter = req.user._id;
        req.body.company = req.user.company || req.body.company;

        const job = await Job.create(req.body);
        res.status(201).json({ success: true, data: job });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   PUT /api/jobs/:id
// @desc    Update job (owner only)
router.put('/:id', protect, authorize('recruiter'), async (req, res) => {
    try {
        let job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        // Check ownership
        if (job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to update this job' });
        }

        job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.json({ success: true, data: job });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete job (owner or admin)
router.delete('/:id', protect, authorize('recruiter', 'admin'), async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        // Recruiters can only delete their own jobs
        if (req.user.role === 'recruiter' && job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this job' });
        }

        await Job.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Job deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
