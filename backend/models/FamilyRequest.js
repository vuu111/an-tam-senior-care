const mongoose = require('mongoose');

const familyRequestSchema = new mongoose.Schema(
  {
    seniorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Senior',
      required: [true, 'Vui lòng chọn người cao tuổi'],
      index: true,
    },
    familyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assignedCaregiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    shiftId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CareShift',
      default: null,
    },
    title: {
      type: String,
      required: [true, 'Tiêu đề yêu cầu là bắt buộc'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, 'Nội dung chi tiết là bắt buộc'],
      trim: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      enum: ['diet', 'medication', 'activity', 'medical', 'hygiene', 'other'],
      default: 'other',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
      index: true,
    },
    desiredDate: {
      type: String, // YYYY-MM-DD
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'acknowledged', 'in_progress', 'completed', 'rejected'],
      default: 'pending',
      index: true,
    },
    responseNote: {
      type: String,
      trim: true,
      default: '',
    },
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FamilyRequest', familyRequestSchema);
