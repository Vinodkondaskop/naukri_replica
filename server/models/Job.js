const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a job title'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    location: {
        type: String,
        required: [true, 'Please add a location']
    },
    salary: {
        type: String,
        default: 'Not disclosed'
    },
    company: {
        type: String,
        required: [true, 'Please add store/company name']
    },
    skills: {
        type: [String],
        default: []
    },
    jobType: {
        type: String,
        enum: ['Full-time', 'Part-time', 'Internship', 'Contract'],
        default: 'Full-time'
    },
    experience: {
        type: String,
        default: 'Fresher'
    },
    recruiter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    // ===== LOCAL VENDOR JOB FIELDS =====
    storeType: {
        type: String,
        enum: ['', 'Grocery', 'Clothing', 'Electronics', 'Restaurant', 'Medical', 'Hardware', 'Bakery', 'Salon', 'General Store', 'Other'],
        default: ''
    },
    shift: {
        type: String,
        enum: ['', 'Morning', 'Evening', 'Night', 'Flexible', 'Rotational'],
        default: ''
    },
    workingDays: {
        type: String,
        default: '' // e.g., "Mon-Sat", "All 7 days"
    },
    urgency: {
        type: String,
        enum: ['', 'Immediate', 'Within a Week', 'Within a Month', 'Flexible'],
        default: ''
    },
    benefits: {
        type: [String], // Food, Accommodation, PF, Insurance, etc.
        default: []
    },
    numberOfOpenings: {
        type: Number,
        default: 1
    },
    contactPhone: {
        type: String,
        default: ''
    },
    storeAddress: {
        type: String,
        default: ''
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Text index for search
jobSchema.index({ title: 'text', description: 'text', location: 'text', company: 'text', storeType: 'text' });

module.exports = mongoose.model('Job', jobSchema);
