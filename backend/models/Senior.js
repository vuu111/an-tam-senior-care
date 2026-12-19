const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    dosage: { type: String, trim: true, default: '' },
    timeOfDay: { type: String, trim: true, default: 'Sáng' },
    note: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const seniorSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Họ tên người cao tuổi là bắt buộc'],
      trim: true,
      maxlength: 120,
    },
    birthDate: {
      type: Date,
      required: [true, 'Ngày sinh là bắt buộc'],
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      default: 'male',
    },
    roomOrAddress: {
      type: String,
      trim: true,
      default: '',
    },
    bloodType: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown'],
      default: 'unknown',
    },
    medicalConditions: [{ type: String, trim: true }],
    allergies: [{ type: String, trim: true }],
    medications: [medicationSchema],
    mobilityLevel: {
      type: String,
      enum: ['independent', 'assisted', 'wheelchair', 'bedridden'],
      default: 'assisted',
    },
    emergencyContact: {
      name: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      relation: { type: String, trim: true, default: '' },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['stable', 'monitoring', 'attention'],
      default: 'stable',
    },
    avatarColor: {
      type: String,
      default: '#0D9488',
    },
    primaryCaregiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    familyIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

seniorSchema.virtual('age').get(function () {
  if (!this.birthDate) return null;
  const now = new Date();
  const dob = new Date(this.birthDate);
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age;
});

seniorSchema.set('toJSON', { virtuals: true });
seniorSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Senior', seniorSchema);
