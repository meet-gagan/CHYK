import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      index: { unique: true, sparse: true },
    },
    age: {
      type: Number,
      min: 5,
      max: 120,
    },
    dob: {
      type: String,
      trim: true,
      default: null,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    profession: {
      type: String,
      trim: true,
      default: '',
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['user', 'admin', 'USER', 'ADMIN'],
      default: 'user',
      set: (v) => (typeof v === 'string' && v ? v.toLowerCase() : 'user'),
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  if (!this.password || typeof enteredPassword !== 'string') {
    return false;
  }
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
