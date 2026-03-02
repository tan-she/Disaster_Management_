const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/disaster_db';

const seedAdmin = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Connected...');

        const email = 'admin@example.com';
        const password = 'admin123';

        let user = await User.findOne({ email });

        if (user) {
            console.log('Admin user already exists.');
            console.log(`Email: ${email}`);
            // Optionally update password if needed, but for now just report existence
            // user.password = await bcrypt.hash(password, 10);
            // await user.save();
            // console.log('Password reset to: admin123');
        } else {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            user = new User({
                name: 'System Admin',
                email,
                password: hashedPassword,
                role: 'admin',
                state: 'Delhi' // Default state
            });

            await user.save();
            console.log('Admin user created successfully.');
            console.log(`Email: ${email}`);
            console.log(`Password: ${password}`);
        }

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedAdmin();
