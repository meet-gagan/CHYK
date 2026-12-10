import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { getMarathonDb } from '../config/marathonDb.js';

const marathonUserSchema = new mongoose.Schema(
  {
    full_name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [120, 'Full name cannot exceed 120 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email address cannot exceed 254 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Please provide a valid 10-digit Indian mobile number'],
    },
    password_hash: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    dob: {
      type: Date,
      default: null,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    age: {
      type: Number,
      default: null,
    },
    profession: {
      type: String,
      trim: true,
      default: '',
    },
    token_version: {
      type: Number,
      default: 0,
    },
    last_login_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'users',
  }
);

marathonUserSchema.index({ email: 1 }, { unique: true, name: 'unique_marathon_user_email' });
marathonUserSchema.index({ phone: 1 }, { unique: true, name: 'unique_marathon_user_phone' });

marathonUserSchema.pre('save', async function () {
  if (!this.isModified('password_hash')) return;
  if (typeof this.password_hash === 'string' && this.password_hash.startsWith('$2')) {
    return;
  }
  const salt = await bcrypt.genSalt(12);
  this.password_hash = await bcrypt.hash(this.password_hash, salt);
});

marathonUserSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password_hash || typeof candidatePassword !== 'string') {
    return false;
  }
  return bcrypt.compare(candidatePassword, this.password_hash);
};

marathonUserSchema.methods.toSafeObject = function () {
  return {
    _id: this._id,
    id: this._id,
    full_name: this.full_name,
    fullName: this.full_name,
    email: this.email,
    phone: this.phone,
    dob: this.dob,
    dateOfBirth: this.dateOfBirth || this.dob,
    age: this.age,
    profession: this.profession || '',
    role: 'user',
    authScope: 'marathon',
    created_at: this.created_at,
    createdAt: this.created_at,
    updated_at: this.updated_at,
    updatedAt: this.updated_at,
  };
};

marathonUserSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password_hash;
    delete ret.token_version;
    delete ret.__v;
    return ret;
  },
});

const marathonDb = getMarathonDb();
const MarathonUser =
  marathonDb.models.MarathonUser || marathonDb.model('MarathonUser', marathonUserSchema, 'users');

export default MarathonUser;
