const FamilyRequest = require('../models/FamilyRequest');
const Senior = require('../models/Senior');
const { asyncHandler, getAccessibleSeniorIds, canAccessSenior } = require('../utils/helpers');

const populateRequest = (query) =>
  query
    .populate('seniorId', 'fullName roomOrAddress status avatarColor primaryCaregiverId')
    .populate('familyId', 'fullName email phone avatarColor')
    .populate('assignedCaregiverId', 'fullName email phone specialization avatarColor')
    .populate('respondedBy', 'fullName role');

// GET /api/requests
exports.getRequests = asyncHandler(async (req, res) => {
  const { seniorId, status, priority, category } = req.query;
  const filter = {};

  if (req.user.role === 'family') {
    const ids = await getAccessibleSeniorIds(req.user);
    filter.$or = [{ familyId: req.user._id }, { seniorId: { $in: ids } }];
  } else if (req.user.role === 'caregiver') {
    const ids = await getAccessibleSeniorIds(req.user);
    filter.$or = [{ assignedCaregiverId: req.user._id }, { seniorId: { $in: ids } }];
  }

  if (seniorId) {
    const allowed = await canAccessSenior(req.user, seniorId);
    if (!allowed) {
      return res.status(403).json({ success: false, message: 'Không có quyền xem yêu cầu của hồ sơ này' });
    }
    filter.seniorId = seniorId;
  }
  if (status && ['pending', 'acknowledged', 'in_progress', 'completed', 'rejected'].includes(status)) {
    filter.status = status;
  }
  if (priority && ['low', 'medium', 'high', 'urgent'].includes(priority)) {
    filter.priority = priority;
  }
  if (category && ['diet', 'medication', 'activity', 'medical', 'hygiene', 'other'].includes(category)) {
    filter.category = category;
  }

  const requests = await populateRequest(
    FamilyRequest.find(filter).sort({ createdAt: -1 })
  );
  res.json({ success: true, data: requests });
});

// GET /api/requests/:id
exports.getRequestById = asyncHandler(async (req, res) => {
  const request = await populateRequest(FamilyRequest.findById(req.params.id));
  if (!request) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu gia đình' });
  }
  const allowed = await canAccessSenior(req.user, request.seniorId._id);
  if (!allowed && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Không có quyền xem yêu cầu này' });
  }
  res.json({ success: true, data: request });
});

// POST /api/requests (family or admin)
exports.createRequest = asyncHandler(async (req, res) => {
  const { seniorId, title, description, category, priority, desiredDate, assignedCaregiverId, shiftId } = req.body;

  const senior = await Senior.findById(seniorId);
  if (!senior) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy người cao tuổi' });
  }
  if (req.user.role === 'family') {
    const allowed = await canAccessSenior(req.user, seniorId);
    if (!allowed) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền gửi yêu cầu cho người này' });
    }
  }

  const created = await FamilyRequest.create({
    seniorId,
    familyId: req.user._id,
    assignedCaregiverId: assignedCaregiverId || senior.primaryCaregiverId || null,
    shiftId: shiftId || null,
    title,
    description,
    category: category || 'other',
    priority: priority || 'medium',
    desiredDate: desiredDate || '',
    status: 'pending',
  });

  const populated = await populateRequest(FamilyRequest.findById(created._id));
  res.status(201).json({
    success: true,
    message: 'Gửi yêu cầu gia đình thành công',
    data: populated,
  });
});

// PATCH /api/requests/:id/respond (caregiver or admin updates status & response)
exports.respondRequest = asyncHandler(async (req, res) => {
  const { status, responseNote, assignedCaregiverId } = req.body;
  const request = await FamilyRequest.findById(req.params.id);
  if (!request) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu gia đình' });
  }

  if (req.user.role === 'caregiver') {
    const allowed = await canAccessSenior(req.user, request.seniorId);
    if (!allowed && String(request.assignedCaregiverId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Không có quyền xử lý yêu cầu này' });
    }
  }

  if (status && ['pending', 'acknowledged', 'in_progress', 'completed', 'rejected'].includes(status)) {
    request.status = status;
  }
  if (responseNote !== undefined) {
    request.responseNote = responseNote.trim();
  }
  if (assignedCaregiverId !== undefined && req.user.role === 'admin') {
    request.assignedCaregiverId = assignedCaregiverId || null;
  }
  request.respondedBy = req.user._id;
  request.respondedAt = new Date();

  await request.save();
  const populated = await populateRequest(FamilyRequest.findById(request._id));
  res.json({
    success: true,
    message: 'Cập nhật phản hồi yêu cầu thành công',
    data: populated,
  });
});

// PUT /api/requests/:id (family edits own pending request, or admin edits)
exports.updateRequest = asyncHandler(async (req, res) => {
  const request = await FamilyRequest.findById(req.params.id);
  if (!request) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu gia đình' });
  }
  if (req.user.role === 'family') {
    if (String(request.familyId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Bạn chỉ có thể sửa yêu cầu do mình tạo' });
    }
    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Yêu cầu đã được tiếp nhận, không thể chỉnh sửa' });
    }
  }

  ['title', 'description', 'category', 'priority', 'desiredDate'].forEach((field) => {
    if (req.body[field] !== undefined) request[field] = req.body[field];
  });
  await request.save();
  const populated = await populateRequest(FamilyRequest.findById(request._id));
  res.json({
    success: true,
    message: 'Cập nhật yêu cầu thành công',
    data: populated,
  });
});

// DELETE /api/requests/:id
exports.deleteRequest = asyncHandler(async (req, res) => {
  const request = await FamilyRequest.findById(req.params.id);
  if (!request) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu gia đình' });
  }
  if (req.user.role === 'family' && String(request.familyId) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: 'Bạn không thể xóa yêu cầu này' });
  }
  await request.deleteOne();
  res.json({ success: true, message: 'Đã xóa yêu cầu gia đình' });
});
