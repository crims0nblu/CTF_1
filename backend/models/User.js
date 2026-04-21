import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String, required: true, unique: true,
      trim: true, lowercase: true, minlength: 3, maxlength: 30,
      index: true,
    },
    email: {
      type: String, required: true, unique: true,
      lowercase: true, trim: true,
    },
    password: { type: String, required: true, minlength: 6 },

    // Profile
    displayName: { type: String, trim: true, maxlength: 60 },
    bio: { type: String, maxlength: 500, default: '' },
    avatar: { type: String, default: '' },
    location: { type: String, maxlength: 100, default: '' },
    website: { type: String, maxlength: 200, default: '' },
    links: [{ type: String }],
    role: { type: String, enum: ['user', 'creator', 'admin'], default: 'user' },

    // Verification
    isVerified: { type: Boolean, default: false },
    verificationCode: { type: String, default: null },
    verificationCodeExpires: { type: Date, default: null },
    refreshToken: { type: String, default: null },

    // Social graph
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    // Financials
    earnings: { type: Number, default: 0 },
    remixEarnings: { type: Number, default: 0 },

    projects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Model" }],
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.virtual('followerCount').get(function () {
  return this.followers ? this.followers.length : 0;
});
userSchema.virtual('followingCount').get(function () {
  return this.following ? this.following.length : 0;
});

export default mongoose.model('User', userSchema);