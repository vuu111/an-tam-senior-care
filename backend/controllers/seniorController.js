const Senior = require('../models/Senior');
const CareShift = require('../models/CareShift');
const CareLog = require('../models/CareLog');
const FamilyRequest = require('../models/FamilyRequest');
const { asyncHandler, getAccessibleSeniorIds, canAccessSenior } = require('../utils/helpers');

const populateSenior = (query) =>
  query
    .populate('primaryCaregiverId', 'fullName email phone specialization avatarColor')
    .populate('familyIds', 'fullName email phone address avatarColor');

// GET /api/seniors
exports.getSeniors = asyncHandler(async (req, res) => {
  const { q, status } = req.query;
  const accessibleIds = await getAccessibleSeniorIds(req.user);

  const filter = {};
  if (req.user.role !== 'admin') {
    filter._id = { $in: accessibleIds };
  }
  if (status && ['stable', 'monitoring', 'attention'].includes(status)) {
    filter.status = status;
  }
  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ fullName: regex }, { roomOrAddress: regex }, { medicalConditions: regex }];
  }

  const seniors = await populateSenior(Senior.find(filter).sort({ createdAt: -1 }));
  res.json({ success: true, data: seniors });
});

// GET /api/seniors/:id
exports.getSeniorById = asyncHandler(async (req, res) => {
  const allowed = await canAccessSenior(req.user, req.params.id);
  if (!allowed) {
    return res.status(403).json({
      success: false,
      message: 'Bạn không có quyền xem hồ sơ người cao tuổi này',
    });
  }

  const senior = await populateSenior(Senior.findById(req.params.id));
  if (!senior) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ người cao tuổi' });
  }

  const [latestLog, recentShifts, openRequests] = await Promise.all([
    CareLog.findOne({ seniorId: senior._id })
      .sort({ logDate: -1, logTime: -1, createdAt: -1 })
      .populate('caregiverId', 'fullName avatarColor'),
    CareShift.find({ seniorId: senior._id })
      .sort({ shiftDate: -1, startTime: -1 })
      .limit(5)
      .populate('caregiverId', 'fullName avatarColor'),
    FamilyRequest.countDocuments({
      seniorId: senior._id,
      status: { $in: ['pending', 'acknowledged', 'in_progress'] },
    }),
  ]);

  res.json({
    success: true,
    data: {
      senior,
      latestLog,
      recentShifts,
      openRequests,
    },
  });
});

// POST /api/seniors (admin or family)
exports.createSenior = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (typeof payload.medicalConditions === 'string') {
    payload.medicalConditions = payload.medicalConditions
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof payload.allergies === 'string') {
    payload.allergies = payload.allergies
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  // Family accounts automatically link newly created senior profiles to themselves
  if (req.user.role === 'family') {
    payload.familyIds = [req.user._id];
    if (!payload.emergencyContact?.name) {
      payload.emergencyContact = {
        name: req.user.fullName || '',
        phone: req.user.phone || '',
        relation: payload.emergencyContact?.relation || 'Người thân',
      };
    }
  }

  const senior = await Senior.create(payload);
  const populated = await populateSenior(Senior.findById(senior._id));
  res.status(201).json({
    success: true,
    message: 'Thêm hồ sơ người cao tuổi thành công',
    data: populated,
  });
});

// PUT /api/seniors/:id (admin, caregiver updating status/notes, or family updating own linked senior)
exports.updateSenior = asyncHandler(async (req, res) => {
  const senior = await Senior.findById(req.params.id);
  if (!senior) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ người cao tuổi' });
  }

  if (req.user.role === 'caregiver') {
    const allowed = await canAccessSenior(req.user, senior._id);
    if (!allowed) {
      return res.status(403).json({ success: false, message: 'Không có quyền cập nhật hồ sơ này' });
    }
    if (req.body.status) senior.status = req.body.status;
    if (req.body.notes !== undefined) senior.notes = req.body.notes;
    await senior.save();
    const populated = await populateSenior(Senior.findById(senior._id));
    return res.json({
      success: true,
      message: 'Cập nhật tình trạng người cao tuổi thành công',
      data: populated,
    });
  }

  if (req.user.role === 'family') {
    const allowed = await canAccessSenior(req.user, senior._id);
    if (!allowed) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền cập nhật hồ sơ này' });
    }
  }

  const fields = [
    'fullName',
    'birthDate',
    'gender',
    'roomOrAddress',
    'bloodType',
    'medicalConditions',
    'allergies',
    'medications',
    'mobilityLevel',
    'emergencyContact',
    'notes',
    'status',
    'primaryCaregiverId',
    'avatarColor',
  ];
  if (req.user.role === 'admin') {
    fields.push('familyIds');
  }

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      if ((field === 'medicalConditions' || field === 'allergies') && typeof req.body[field] === 'string') {
        senior[field] = req.body[field]
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      } else {
        senior[field] = req.body[field];
      }
    }
  });

  await senior.save();
  const populated = await populateSenior(Senior.findById(senior._id));
  res.json({
    success: true,
    message: 'Cập nhật hồ sơ người cao tuổi thành công',
    data: populated,
  });
});

// DELETE /api/seniors/:id (admin only)
exports.deleteSenior = asyncHandler(async (req, res) => {
  const senior = await Senior.findByIdAndDelete(req.params.id);
  if (!senior) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ người cao tuổi' });
  }
  res.json({
    success: true,
    message: 'Đã xóa hồ sơ người cao tuổi',
  });
});
