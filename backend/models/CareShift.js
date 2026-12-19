const mongoose = require('mongoose');

const shiftTaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['meal', 'medication', 'hygiene', 'exercise', 'vitals', 'companion', 'other'],
      default: 'other',
    },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    note: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const careShiftSchema = new mongoose.Schema(
  {
    seniorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Senior',
      required: [true, 'Vui lòng chọn người cao tuổi'],
      index: true,
    },
    caregiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Vui lòng phân công người chăm sóc'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Tên ca hỗ trợ là bắt buộc'],
      trim: true,
      maxlength: 140,
    },
    shiftDate: {
      type: String, // Format: YYYY-MM-DD
      required: [true, 'Ngày thực hiện là bắt buộc'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Định dạng ngày phải là YYYY-MM-DD'],
      index: true,
    },
    shiftType: {
      type: String,
      enum: ['morning', 'afternoon', 'evening', 'night'],
      default: 'morning',
    },
    startTime: { type: String, required: true, default: '07:00' },
    endTime: { type: String, required: true, default: '11:30' },
    status: {
      type: String,
      enum: ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled'],
      default: 'scheduled',
      index: true,
    },
    tasks: [shiftTaskSchema],
    caregiverConfirmedAt: { type: Date, default: null },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    handoverNote: { type: String, trim: true, default: '' },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

careShiftSchema.virtual('taskProgress').get(function () {
  const total = Array.isArray(this.tasks) ? this.tasks.length : 0;
  if (total === 0) return { completed: 0, total: 0, percent: 0 };
  const completed = this.tasks.filter((t) => t.completed).length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
});

careShiftSchema.set('toJSON', { virtuals: true });
careShiftSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('CareShift', careShiftSchema);
