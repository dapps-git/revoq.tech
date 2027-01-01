const dotenv = require('dotenv');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();

const importData = async () => {
  try {
    await connectDB();

    const email = process.env.ADMIN_EMAIL;
    const passwordHash = process.env.ADMIN_PASSWORD_HASH;

    if (!email || !passwordHash) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD_HASH must be set in .env');
    }

    await User.deleteMany();

    const admin = new User({
      email,
      password: passwordHash,
      isAdmin: true,
    });
    await admin.save();

    console.log(`Admin user seeded in MongoDB: ${email}`);
    process.exit(0);
  } catch (error) {
    console.error(`Seeder error: ${error.message}`);
    process.exit(1);
  }
};

importData();
