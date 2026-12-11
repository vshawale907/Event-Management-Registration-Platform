const env = require('../src/config/env');
const { connectDB, disconnectDB } = require('../src/config/db');
const Organization = require('../src/models/Organization');
const { hashPassword } = require('../src/utils/password');

const seedAdmin = async ({
  name = env.ADMIN_NAME,
  email = env.ADMIN_EMAIL,
  password = env.ADMIN_PASSWORD,
} = {}) => {
  if (!email || !password || password.length < 8) {
    throw new Error(
      'ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) must be set in environment variables.'
    );
  }

  const passwordHash = await hashPassword(password);

  const admin = await Organization.findOneAndUpdate(
    { email: email.toLowerCase().trim() },
    {
      $set: {
        name,
        email: email.toLowerCase().trim(),
        passwordHash,
        role: 'admin',
        isActive: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return admin;
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const admin = await seedAdmin();
      console.log(`Admin account ready: ${admin.email} (${admin._id})`);
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('[SeedAdmin] Failed:', err.message);
      await disconnectDB().catch(() => {});
      process.exit(1);
    }
  })();
}

module.exports = { seedAdmin };
