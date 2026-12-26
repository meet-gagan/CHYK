import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const SUB_ADMIN_PERMISSIONS = [
  'bookings',
  'registrations',
  'gallery',
  'story_board',
  'lets_connect',
  'committee_members',
];

const subAdminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
    },
    roleName: {
      type: String,
      trim: true,
      default: 'Sub-Admin',
    },
    fullName: {
      type: String,
      trim: true,
      default: '',
    },
    permissions: {
      type: [String],
      enum: SUB_ADMIN_PERMISSIONS,
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

subAdminSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

subAdminSchema.methods.comparePassword = async function (enteredPassword) {
  if (!this.password || typeof enteredPassword !== 'string') {
    return false;
  }
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('SubAdmin', subAdminSchema);
