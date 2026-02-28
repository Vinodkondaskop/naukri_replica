const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please add a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['candidate', 'recruiter', 'admin'],
    default: 'candidate'
  },
  phone: {
    type: String,
    default: ''
  },

  // ===== CANDIDATE FIELDS =====
  skills: {
    type: [String],
    default: []
  },
  resume: {
    type: String, // filename
    default: ''
  },
  experience: {
    type: String,
    default: ''
  },
  education: {
    type: String,
    default: ''
  },
  // New Local Vendor Candidate Fields
  address: {
    type: String,
    default: ''
  },
  city: {
    type: String,
    default: ''
  },
  pincode: {
    type: String,
    default: ''
  },
  dateOfBirth: {
    type: String,
    default: ''
  },
  gender: {
    type: String,
    enum: ['', 'male', 'female', 'other'],
    default: ''
  },
  languages: {
    type: [String],
    default: []
  },
  preferredJobType: {
    type: String,
    enum: ['', 'Full-time', 'Part-time', 'Both'],
    default: ''
  },
  expectedSalary: {
    type: String,
    default: ''
  },
  availability: {
    type: String,
    enum: ['', 'Immediate', '1 Week', '2 Weeks', '1 Month'],
    default: ''
  },
  aadhaarNumber: {
    type: String,
    default: ''
  },
  workPreference: {
    type: [String], // billing, delivery, counter, warehouse, helper, cooking, etc.
    default: []
  },
  previousStoreExperience: {
    type: String,
    default: ''
  },

  // ===== RECRUITER / STORE OWNER FIELDS =====
  company: {
    type: String,
    default: ''
  },
  companyDescription: {
    type: String,
    default: ''
  },
  // New Local Vendor Recruiter Fields
  storeName: {
    type: String,
    default: ''
  },
  storeType: {
    type: String,
    enum: ['', 'Grocery', 'Clothing', 'Electronics', 'Restaurant', 'Medical', 'Hardware', 'Bakery', 'Salon', 'General Store', 'Other'],
    default: ''
  },
  storeAddress: {
    type: String,
    default: ''
  },
  storeCity: {
    type: String,
    default: ''
  },
  storePincode: {
    type: String,
    default: ''
  },
  gstNumber: {
    type: String,
    default: ''
  },
  numberOfEmployees: {
    type: String,
    default: ''
  },
  storeTimings: {
    type: String,
    default: ''
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password with hashed
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
