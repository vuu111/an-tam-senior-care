const mongoose = require('mongoose');

const careLogSchema = new mongoose.Schema(
  {
    seniorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Senior',
      required: [true, 'Vui lòng chọn người cao tuổi'],
      index: true,
    },
    shiftId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CareShift',
      default: null,
    },
    caregiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    logDate: {
      type: String, // YYYY-MM-DD
      required: [true, 'Ngày ghi nhật ký là bắt buộc'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Định dạng ngày phải là YYYY-MM-DD'],
      index: true,
    },
    logTime: {
      type: String, // HH:mm
      default: '08:00',
    },
    vitals: {
      bloodPressureSys: { type: Number, min: 50, max: 260, default: null },
      bloodPressureDia: { type: Number, min: 30, max: 160, default: null },
      heartRate: { type: Number, min: 30, max: 220, default: null },
      temperature: { type: Number, min: 33, max: 43, default: null },
      bloodSugar: { type: Number, min: 1, max: 35, default: null }, // mmol/L
      spo2: { type: Number, min: 60, max: 100, default: null },
    },
    mood: {
      type: String,
      enum: ['happy', 'calm', 'tired', 'anxious', 'unwell'],
      default: 'calm',
    },
    meals: {
      breakfast: { type: String, trim: true, default: '' },
      lunch: { type: String, trim: true, default: '' },
      dinner: { type: String, trim: true, default: '' },
      waterMl: { type: Number, min: 0, max: 6000, default: 0 },
    },
    sleepHours: {
      type: Number,
      min: 0,
      max: 24,
      default: null,
    },
    medicationTaken: {
      type: Boolean,
      default: true,
    },
    medicationNote: {
      type: String,
      trim: true,
      default: '',
    },
    activities: {
      type: String,
      trim: true,
      default: '',
    },
    summary: {
      type: String,
      required: [true, 'Nội dung tổng kết nhật ký là bắt buộc'],
      trim: true,
      maxlength: 1200,
    },
    concerns: {
      type: String,
      trim: true,
      default: '',
    },
    needsFollowUp: {
      type: Boolean,
      default: false,
      index: true,
    },
    acknowledgedByFamily: {
      type: Boolean,
      default: false,
    },
    familyReactionNote: {
      type: String,
      trim: true,
      default: '',
    },
    acknowledgedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CareLog', careLogSchema);
