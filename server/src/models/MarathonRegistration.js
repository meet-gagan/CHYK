import mongoose from 'mongoose';
import { getMarathonDb } from '../config/marathonDb.js';

const marathonRegistrationSchema = new mongoose.Schema(
  {
    registrationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    registrationYear: {
      type: Number,
      required: true,
      default: 2026,
      index: true,
    },
    registrationType: {
      type: String,
      required: true,
      enum: ['individual', 'school_college', 'FORM', 'SCHOOL_COLLEGE'],
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      index: true,
    },
    marathonUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MarathonUser',
      default: null,
      index: true,
    },
    registeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      index: true,
    },
    dob: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    age: {
      type: Number,
      required: false,
    },
    standard: {
      type: String,
      trim: true,
      default: null,
    },
    profession: {
      type: String,
      trim: true,
      default: null,
    },
    isStudent: {
      type: Boolean,
      default: false,
    },
    institutionType: {
      type: String,
      enum: ['SCHOOL', 'COLLEGE', 'OTHER', 'INDIVIDUAL'],
      default: 'INDIVIDUAL',
    },
    institutionName: {
      type: String,
      trim: true,
      default: 'N/A',
    },
    contactNumber: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    tShirtSize: {
      type: String,
      required: true,
      enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'S-M', 'M-L'],
      default: 'M',
    },
    batchId: {
      type: String,
      default: null,
      index: true,
    },
    contactPersonName: {
      type: String,
      trim: true,
      default: null,
    },
    registrationIndex: {
      type: Number,
      default: 0,
    },
    isGroupRegistration: {
      type: Boolean,
      default: false,
    },
    groupId: {
      type: String,
      default: null,
      index: true,
    },
    groupRole: {
      type: String,
      enum: ['primary', 'friend', 'PRIMARY', 'FRIEND', null],
      default: null,
    },
    linkedRegistrations: [
      {
        registrationId: { type: String },
        fullName: { type: String },
        role: { type: String },
      },
    ],
    entryPassId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['CONFIRMED', 'CANCELLED'],
      default: 'CONFIRMED',
    },
    googleSheetsSync: {
      status: {
        type: String,
        enum: ['pending', 'success', 'failed'],
        default: 'pending',
      },
      lastSyncedAt: { type: Date },
      errorMessage: { type: String },
    },
  },
  {
    timestamps: true,
    collection: 'marathon_registrations',
  }
);

marathonRegistrationSchema.index({ createdAt: -1 });
marathonRegistrationSchema.index({ email: 1, registrationYear: 1 });
marathonRegistrationSchema.index({ contactNumber: 1, registrationYear: 1 });
marathonRegistrationSchema.index({ marathonUserId: 1, createdAt: -1 });

const marathonDb = getMarathonDb();
const MarathonRegistration =
  marathonDb.models.MarathonRegistration ||
  marathonDb.model('MarathonRegistration', marathonRegistrationSchema, 'marathon_registrations');

export default MarathonRegistration;
