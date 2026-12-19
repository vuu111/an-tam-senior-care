const CareShift = require('../models/CareShift');
const { asyncHandler, getAccessibleSeniorIds, canAccessSenior } = require('../utils/helpers');

const populateShift = (query) =>
  query
    .populate('seniorId', 'fullName roomOrAddress status avatarColor mobilityLevel birthDate')
    .populate('caregiverId', 'fullName email phone specialization avatarColor')
    .populate('createdBy', 'fullName role');

// GET /api/shifts?seniorId=&caregiverId=&status=&date=&from=&to=
exports.getShifts = asyncHandler(async (req, res) => {
  const { seniorId, caregiverId, status, date, from, to, shiftType } = req.query;
  const filter = {};

  if (req.user.role === 'caregiver') {
    filter.caregiverId = req.user._id;
  } else if (req.user.role === 'family') {
    const ids = await getAccessibleSeniorIds(req.user);
    filter.seniorId = { $in: ids };
  }

  if (seniorId) {
    const allowed = await canAccessSenior(req.user, seniorId);
    if (!allowed) {
      return res.status(403).json({ success: false, message: 'Không có quyền xem lịch ca này' });
    }
    filter.seniorId = seniorId;
  }
  if (caregiverId && req.user.role === 'admin') {
    filter.caregiverId = caregiverId;
  }
  if (status && ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled'].includes(status)) {
    filter.status = status;
  }
  if (shiftType && ['morning', 'afternoon', 'evening', 'night'].includes(shiftType)) {
    filter.shiftType = shiftType;
  }
  if (date) {
    filter.shiftDate = date;
  } else if (from || to) {
    filter.shiftDate = {};
    if (from) filter.shiftDate.$gte = from;
    if (to) filter.shiftDate.$lte = to;
  }

  const shifts = await populateShift(
    CareShift.find(filter).sort({ shiftDate: -1, startTime: 1 })
  );
  res.json({ success: true, data: shifts });
});

// GET /api/shifts/:id
exports.getShiftById = asyncHandler(async (req, res) => {
  const shift = await populateShift(CareShift.findById(req.params.id));
  if (!shift) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy ca hỗ trợ' });
  }

  if (req.user.role === 'caregiver' && String(shift.caregiverId._id) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: 'Bạn không phụ trách ca hỗ trợ này' });
  }
  if (req.user.role === 'family') {
    const allowed = await canAccessSenior(req.user, shift.seniorId._id);
    if (!allowed) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền xem ca hỗ trợ này' });
    }
  }

  res.json({ success: true, data: shift });
});

// POST /api/shifts (admin only)
exports.createShift = asyncHandler(async (req, res) => {
  const { seniorId, caregiverId, title, shiftDate, shiftType, startTime, endTime, tasks, handoverNote } = req.body;

  const shift = await CareShift.create({
    seniorId,
    caregiverId,
    title,
    shiftDate,
    shiftType: shiftType || 'morning',
    startTime: startTime || '07:00',
    endTime: endTime || '11:30',
    tasks: Array.isArray(tasks)
      ? tasks
          .filter((t) => t && t.title && t.title.trim())
          .map((t) => ({
            title: t.title.trim(),
            category: t.category || 'other',
            completed: false,
            note: t.note || '',
          }))
      : [],
    handoverNote: handoverNote || '',
    createdBy: req.user._id,
  });

  const populated = await populateShift(CareShift.findById(shift._id));
  res.status(201).json({
    success: true,
    message: 'Phân ca hỗ trợ sinh hoạt thành công',
    data: populated,
  });
});

// PUT /api/shifts/:id (admin full update)
exports.updateShift = asyncHandler(async (req, res) => {
  const shift = await CareShift.findById(req.params.id);
  if (!shift) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy ca hỗ trợ' });
  }

  const fields = ['seniorId', 'caregiverId', 'title', 'shiftDate', 'shiftType', 'startTime', 'endTime', 'status', 'handoverNote'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) shift[f] = req.body[f];
  });

  if (Array.isArray(req.body.tasks)) {
    shift.tasks = req.body.tasks
      .filter((t) => t && t.title && t.title.trim())
      .map((t) => ({
        _id: t._id,
        title: t.title.trim(),
        category: t.category || 'other',
        completed: Boolean(t.completed),
        completedAt: t.completed ? t.completedAt || new Date() : null,
        note: t.note || '',
      }));
  }

  await shift.save();
  const populated = await populateShift(CareShift.findById(shift._id));
  res.json({
    success: true,
    message: 'Cập nhật ca hỗ trợ thành công',
    data: populated,
  });
});

// PATCH /api/shifts/:id/confirm (caregiver confirms assigned shift)
exports.confirmShift = asyncHandler(async (req, res) => {
  const shift = await CareShift.findById(req.params.id);
  if (!shift) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy ca hỗ trợ' });
  }
  if (req.user.role === 'caregiver' && String(shift.caregiverId) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: 'Bạn không phụ trách ca này' });
  }
  if (shift.status === 'cancelled' || shift.status === 'completed') {
    return res.status(400).json({ success: false, message: 'Không thể xác nhận ca đã kết thúc hoặc bị hủy' });
  }

  shift.status = 'confirmed';
  shift.caregiverConfirmedAt = new Date();
  await shift.save();

  const populated = await populateShift(CareShift.findById(shift._id));
  res.json({
    success: true,
    message: 'Đã xác nhận nhận ca hỗ trợ',
    data: populated,
  });
});

// PATCH /api/shifts/:id/status (caregiver / admin: start or complete shift)
exports.updateShiftStatus = asyncHandler(async (req, res) => {
  const { status, handoverNote } = req.body;
  const shift = await CareShift.findById(req.params.id);
  if (!shift) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy ca hỗ trợ' });
  }
  if (req.user.role === 'caregiver' && String(shift.caregiverId) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: 'Bạn không phụ trách ca này' });
  }

  if (!['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Trạng thái ca không hợp lệ' });
  }

  shift.status = status;
  if (status === 'confirmed' && !shift.caregiverConfirmedAt) {
    shift.caregiverConfirmedAt = new Date();
  }
  if (status === 'in_progress' && !shift.startedAt) {
    shift.startedAt = new Date();
    if (!shift.caregiverConfirmedAt) shift.caregiverConfirmedAt = new Date();
  }
  if (status === 'completed') {
    shift.completedAt = new Date();
    if (!shift.startedAt) shift.startedAt = new Date();
  }
  if (handoverNote !== undefined) shift.handoverNote = handoverNote;

  await shift.save();
  const populated = await populateShift(CareShift.findById(shift._id));
  res.json({
    success: true,
    message: 'Đã cập nhật trạng thái ca hỗ trợ',
    data: populated,
  });
});

// PATCH /api/shifts/:id/tasks/:taskId (caregiver / admin checks off a task)
exports.toggleShiftTask = asyncHandler(async (req, res) => {
  const shift = await CareShift.findById(req.params.id);
  if (!shift) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy ca hỗ trợ' });
  }
  if (req.user.role === 'caregiver' && String(shift.caregiverId) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: 'Bạn không phụ trách ca này' });
  }

  const task = shift.tasks.id(req.params.taskId);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy đầu việc trong ca' });
  }

  const nextCompleted = req.body.completed !== undefined ? Boolean(req.body.completed) : !task.completed;
  task.completed = nextCompleted;
  task.completedAt = nextCompleted ? new Date() : null;
  if (req.body.note !== undefined) task.note = req.body.note;

  // Auto move scheduled/confirmed shift to in_progress when first task is checked
  if (nextCompleted && ['scheduled', 'confirmed'].includes(shift.status)) {
    shift.status = 'in_progress';
    if (!shift.startedAt) shift.startedAt = new Date();
    if (!shift.caregiverConfirmedAt) shift.caregiverConfirmedAt = new Date();
  }

  await shift.save();
  const populated = await populateShift(CareShift.findById(shift._id));
  res.json({
    success: true,
    message: nextCompleted ? 'Đã xác nhận hoàn thành công việc' : 'Đã bỏ đánh dấu công việc',
    data: populated,
  });
});

// DELETE /api/shifts/:id (admin only)
exports.deleteShift = asyncHandler(async (req, res) => {
  const shift = await CareShift.findByIdAndDelete(req.params.id);
  if (!shift) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy ca hỗ trợ' });
  }
  res.json({ success: true, message: 'Đã xóa ca hỗ trợ' });
});
