const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');

dotenv.config();

const mockData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected for Seeding...');

        // Clear existing data (optional, maybe just add?)
        // Let's just add new data instead of clearing, so preserving what exists.

        // Fixed passwords for ease of login
        const password = 'password123';
        const salt = await require('bcryptjs').genSalt(10);
        const hashedPassword = await require('bcryptjs').hash(password, salt);

        // CREATE RECRUITERS (Shopowners)
        const recruiters = [];
        for (let i = 1; i <= 20; i++) {
            const recruiter = new User({
                name: `Shopowner ${i}`,
                email: `shopowner${i}@example.com`,
                password: hashedPassword, // we insert pre-hashed to bypass hook, actually mongoose hook triggers on save, better to use save or create? The hook triggers on create/save. We can just pass plain password and let the hook hash it!
                role: 'recruiter',
                phone: `98765432${i < 10 ? '0' + i : i}`,
                company: `Local Store ${i}`,
                storeName: `Local Store ${i}`,
                storeType: ['Grocery', 'Clothing', 'Electronics', 'Restaurant', 'Medical', 'Hardware', 'Bakery'][i % 7],
                storeAddress: `${i * 10} Main Street`,
                storeCity: 'Delhi',
                storePincode: `11000${i % 9 + 1}`,
                numberOfEmployees: `${(i % 5) + 2}`
            });
            // password hashing is handled by pre('save') but if we use insertMany it might skip the hook.
            // Let's use save
            // Actually, we can just hash it manually and insert object directly to be fast. NO, mongoose create works.
            // Let's just use create.
            // Wait, we can't use create with pre-hashed and let it hash again.
            // Let's just pass plain text password to create.
            recruiters.push({
                name: `Shopowner ${i}`,
                email: `shopowner${i}@example.com`,
                password: 'password123',
                role: 'recruiter',
                phone: `98765432${i < 10 ? '0' + i : i}`,
                company: `Local Store ${i}`,
                storeName: `Local Store ${i}`,
                storeType: ['Grocery', 'Clothing', 'Electronics', 'Restaurant', 'Medical', 'Hardware', 'Bakery'][i % 7],
                storeAddress: `${i * 10} Main Street`,
                storeCity: 'Delhi',
                storePincode: `11000${i % 9 + 1}`,
                numberOfEmployees: `${(i % 5) + 2}`
            });
        }

        let createdRecruiters = [];
        for (let r of recruiters) {
            const user = await User.create(r);
            createdRecruiters.push(user);
        }
        console.log(`Created ${createdRecruiters.length} recruiters.`);

        // CREATE CANDIDATES
        const candidates = [];
        for (let i = 1; i <= 50; i++) {
            candidates.push({
                name: `Candidate ${i}`,
                email: `candidate${i}@example.com`,
                password: 'password123',
                role: 'candidate',
                phone: `99887766${i < 10 ? '0' + i : (i < 50 ? i : '50')}`,
                skills: ['Sales', 'Delivery', 'Cashier', 'Helper', 'Cooking'].slice(0, (i % 3) + 1),
                address: `Block ${String.fromCharCode(65 + (i % 5))}, Street ${i}`,
                city: 'Delhi',
                pincode: `11000${i % 9 + 1}`,
                gender: ['male', 'female', 'other'][i % 3],
                preferredJobType: ['Full-time', 'Part-time', 'Both'][i % 3],
                expectedSalary: `${10000 + (i * 1000)}`,
                availability: ['Immediate', '1 Week', '2 Weeks'][i % 3]
            });
        }

        let createdCandidates = [];
        for (let c of candidates) {
            const user = await User.create(c);
            createdCandidates.push(user);
        }
        console.log(`Created ${createdCandidates.length} candidates.`);

        // CREATE JOBS
        const jobs = [];
        const titles = ['Store Manager', 'Delivery Boy', 'Cashier', 'Helper', 'Cook', 'Sales Executive', 'Cleaner', 'Accountant', 'Guard'];

        for (let i = 1; i <= 100; i++) {
            const rec = createdRecruiters[i % createdRecruiters.length];
            jobs.push({
                title: titles[i % titles.length],
                description: `Looking for a reliable ${titles[i % titles.length]} for ${rec.storeName}. Immediate joining required. Good pay and benefits.`,
                location: `${rec.storeCity} - ${rec.storePincode}`,
                salary: `₹${10000 + (i * 500)} - ₹${15000 + (i * 500)}`,
                company: rec.storeName,
                skills: ['Reliable', 'Hardworking', 'Punctual'],
                jobType: ['Full-time', 'Part-time'][i % 2],
                experience: i % 2 === 0 ? '1-2 Years' : 'Fresher',
                recruiter: rec._id,
                storeType: rec.storeType,
                shift: ['Morning', 'Evening', 'Flexible', 'Rotational'][i % 4],
                workingDays: '6 Days a week',
                urgency: ['Immediate', 'Within a Week', 'Within a Month'][i % 3],
                numberOfOpenings: (i % 5) + 1,
                contactPhone: rec.phone,
                storeAddress: rec.storeAddress
            });
        }

        const createdJobs = await Job.insertMany(jobs);
        console.log(`Created ${createdJobs.length} jobs.`);

        console.log('Mock Data Seeded Successfully!');
        process.exit();
    } catch (error) {
        console.error('Error with mock data seed:', error);
        process.exit(1);
    }
};

mockData();
