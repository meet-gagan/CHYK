import mongoose from 'mongoose';

const registrationCounterSchema = new mongoose.Schema(
  {
    year: { type: Number, required: true },
    type: {
      type: String,
      required: true,
      enum: ['individual', 'school_college'],
    },
    lastIndex: { type: Number, required: true, default: 0 },
  },
  { timestamps: true }
);

registrationCounterSchema.index({ year: 1, type: 1 }, { unique: true });

export default mongoose.model('RegistrationCounter', registrationCounterSchema);
