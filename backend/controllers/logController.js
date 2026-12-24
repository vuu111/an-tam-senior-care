const CareLog = require('../models/CareLog');
const { asyncHandler, getAccessibleSeniorIds, canAccessSenior, formatDate } = require('../utils/helpers');

const populateLog = (query) =>
  query
    .populate('seniorId', 'fullName roomOrAddress status avatarColor')
    .populate('caregiverId', 'fullName email phone specialization avatarColor')
    .populate('shiftId', 'title shiftDate shiftType startTime endTime');

// GET /api/logs?seniorId=&shiftId=&from=&to=&needsFollowUp=&mood=
exports.getLogs = asyncHandler(async (req, res) => {
  const { seniorId, shiftId, from, to, needsFollowUp, mood, limit } = req.query;
  const filter = {};

  if (req.user.role === 'family') {
    const ids = await getAccessibleSeniorIds(req.user);
    filter.seniorId = { $in: ids };
  } else if (req.user.role === 'caregiver') {
    const ids = await getAccessibleSeniorIds(req.user);
    filter.$or = [{ caregiverId: req.user._id }, { seniorId: { $in: ids } }];
  }

  if (seniorId) {
    const allowed = await canAccessSenior(req.user, seniorId);
    if (!allowed) {
      return res.status(403).json({ success: false, message: 'Không có quyền xem nhật ký của người này' });
    }
    filter.seniorId = seniorId;
  }
  if (shiftId) filter.shiftId = shiftId;
  if (needsFollowUp === 'true') filter.needsFollowUp = true;
  if (mood && ['happy', 'calm', 'tired', 'anxious', 'unwell'].includes(mood)) {
    filter.mood = mood;
  }
  if (from || to) {
    filter.logDate = {};
    if (from) filter.logDate.$gte = from;
    if (to) filter.logDate.$lte = to;
  }

  let query = populateLog(
    CareLog.find(filter).sort({ logDate: -1, logTime: -1, createdAt: -1 })
  );
  if (limit && Number(limit) > 0) {
    query = query.limit(Math.min(Number(limit), 200));
  }

  const logs = await query;
  res.json({ success: true, data: logs });
});

// GET /api/logs/:id
exports.getLogById = asyncHandler(async (req, res) => {
  const log = await populateLog(CareLog.findById(req.params.id));
  if (!log) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy nhật ký chăm sóc' });
  }
  const allowed = await canAccessSenior(req.user, log.seniorId._id);
  if (!allowed && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Không có quyền xem nhật ký này' });
  }
  res.json({ success: true, data: log });
});

// POST /api/logs (caregiver or admin)
exports.createLog = asyncHandler(async (req, res) => {
  const {
    seniorId,
    shiftId,
    logDate,
    logTime,
    vitals,
    mood,
    meals,
    sleepHours,
    medicationTaken,
    medicationNote,
    activities,
    summary,
    concerns,
    needsFollowUp,
  } = req.body;

  const now = new Date();
  const defaultTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const created = await CareLog.create({
    seniorId,
    shiftId: shiftId || null,
    caregiverId: req.user._id,
    logDate: logDate || formatDate(now),
    logTime: logTime || defaultTime,
    vitals: {
      bloodPressureSys: vitals?.bloodPressureSys !== '' ? vitals?.bloodPressureSys ?? null : null,
      bloodPressureDia: vitals?.bloodPressureDia !== '' ? vitals?.bloodPressureDia ?? null : null,
      heartRate: vitals?.heartRate !== '' ? vitals?.heartRate ?? null : null,
      temperature: vitals?.temperature !== '' ? vitals?.temperature ?? null : null,
      bloodSugar: vitals?.bloodSugar !== '' ? vitals?.bloodSugar ?? null : null,
      spo2: vitals?.spo2 !== '' ? vitals?.spo2 ?? null : null,
    },
    mood: mood || 'calm',
    meals: {
      breakfast: meals?.breakfast || '',
      lunch: meals?.lunch || '',
      dinner: meals?.dinner || '',
      waterMl: Number(meals?.waterMl) || 0,
    },
    sleepHours: sleepHours !== '' && sleepHours !== undefined ? Number(sleepHours) : null,
    medicationTaken: medicationTaken !== undefined ? Boolean(medicationTaken) : true,
    medicationNote: medicationNote || '',
    activities: activities || '',
    summary,
    concerns: concerns || '',
    needsFollowUp: Boolean(needsFollowUp),
  });

  const populated = await populateLog(CareLog.findById(created._id));
  res.status(201).json({
    success: true,
    message: 'Cập nhật nhật ký chăm sóc thành công',
    data: populated,
  });
});

// PUT /api/logs/:id (caregiver owner or admin)
exports.updateLog = asyncHandler(async (req, res) => {
  const log = await CareLog.findById(req.params.id);
  if (!log) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy nhật ký chăm sóc' });
  }
  if (req.user.role === 'caregiver' && String(log.caregiverId) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: 'Bạn chỉ có thể chỉnh sửa nhật ký do mình ghi' });
  }

  const fields = [
    'logDate',
    'logTime',
    'vitals',
    'mood',
    'meals',
    'sleepHours',
    'medicationTaken',
    'medicationNote',
    'activities',
    'summary',
    'concerns',
    'needsFollowUp',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) log[f] = req.body[f];
  });

  await log.save();
  const populated = await populateLog(CareLog.findById(log._id));
  res.json({
    success: true,
    message: 'Cập nhật nhật ký chăm sóc thành công',
    data: populated,
  });
});

// PATCH /api/logs/:id/acknowledge (family confirms reading care log & leaves note)
exports.acknowledgeLog = asyncHandler(async (req, res) => {
  const log = await CareLog.findById(req.params.id);
  if (!log) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy nhật ký chăm sóc' });
  }
  const allowed = await canAccessSenior(req.user, log.seniorId);
  if (!allowed && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Không có quyền phản hồi nhật ký này' });
  }

  log.acknowledgedByFamily = true;
  log.acknowledgedAt = new Date();
  if (req.body.familyReactionNote !== undefined) {
    log.familyReactionNote = req.body.familyReactionNote.trim();
  }
  await log.save();

  const populated = await populateLog(CareLog.findById(log._id));
  res.json({
    success: true,
    message: 'Đã xác nhận đã xem nhật ký chăm sóc',
    data: populated,
  });
});

// DELETE /api/logs/:id (admin or caregiver owner)
exports.deleteLog = asyncHandler(async (req, res) => {
  const log = await CareLog.findById(req.params.id);
  if (!log) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy nhật ký chăm sóc' });
  }
  if (req.user.role === 'caregiver' && String(log.caregiverId) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: 'Bạn không có quyền xóa nhật ký này' });
  }
  await log.deleteOne();
  res.json({ success: true, message: 'Đã xóa nhật ký chăm sóc' });
});
