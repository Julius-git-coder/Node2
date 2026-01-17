const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Account = require('./models/Account');
const Transaction = require('./models/Transaction');

dotenv.config();

const verifySetup = async () => {
    try {
        console.log('--- Database Verification Start ---');

        // Connect to DB
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected Successfully!');

        // 1. Create a Test User
        console.log('Creating a test user...');
        const user = await User.create({
            name: 'Test Admin',
            email: `admin_${Date.now()}@test.com`,
            password: 'password123'
        });
        console.log(`User created: ${user.name} (${user._id})`);

        // 2. Create a Test Account
        console.log('Creating a test account...');
        const account = await Account.create({
            user: user._id,
            accountNumber: `ACC${Date.now()}`,
            balance: 1000,
            accountType: 'checking'
        });
        console.log(`Account created: ${account.accountNumber} with balance ${account.balance}`);

        // 3. Verify Account lookup
        const foundAccount = await Account.findOne({ user: user._id }).populate('user');
        console.log(`Verified Account for ${foundAccount.user.name}: Balance is ${foundAccount.balance}`);

        // 4. Cleanup Setup
        console.log('Cleaning up test data...');
        await Account.findByIdAndDelete(account._id);
        await User.findByIdAndDelete(user._id);
        console.log('Cleanup complete.');

        console.log('--- Database Verification Success! ---');
        process.exit(0);
    } catch (error) {
        console.error('--- Database Verification Failed ---');
        console.error('Error:', error.message);
        console.log('\nTip: Make sure MongoDB is running locally on mongodb://localhost:27017');
        process.exit(1);
    }
};

verifySetup();
