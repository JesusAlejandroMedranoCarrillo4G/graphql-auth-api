import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Profile from '../models/Profile.js';
import User from '../models/User.js';
import { hashPassword } from '../utils/auth.js';

const username = (process.env.ADMIN_USERNAME || 'admin').trim();
const email = (process.env.ADMIN_EMAIL || 'admin@example.com').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || 'Admin1234!';

try {
  await connectDB();

  let user = await User.findOne({ $or: [{ username }, { email }] });
  if (!user) {
    user = await User.create({
      username,
      email,
      password: await hashPassword(password),
      role: 'ADMIN'
    });
  } else if (user.role !== 'ADMIN') {
    user.role = 'ADMIN';
    await user.save();
  }

  const existingProfile = await Profile.findOne({ user: user._id });
  if (!existingProfile) {
    await Profile.create({
      user: user._id,
      firstName: 'System',
      lastName: 'Admin'
    });
  }

  console.log(`Admin account ready: ${user.email}`);
} finally {
  await mongoose.disconnect();
}
