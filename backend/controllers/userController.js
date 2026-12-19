const User = require('../models/User');
const { asyncHandler } = require('../utils/helpers');

// GET /api/users?role=caregiver|family|admin&q=
exports.getUsers = asyncHandler(async (req, res) => {
  const { role, q, includeInactive } = req.query;
  const filter = {};

  if (role && ['admin', 'caregiver', 'family'].includes(role)) {
    filter.role = role;
  }
  if (includeInactive !== 'true') {
    filter.isActive = true;
  }
  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { phone: regex }];
  }

  // Caregivers & family can list caregivers for display/assignment dropdowns
  if (req.user.role !== 'admin' && !role) {
    filter.role = 'caregiver';
  }

  const users = await User.find(filter).sort({ role: 1, fullName: 1 });
  res.json({ success: true, data: users });
});

// GET /api/users/:id
exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
  }
  res.json({ success: true, data: user });
});

// POST /api/users (admin only)
exports.createUser = asyncHandler(async (req, res) => {
  const { fullName, email, password, phone, role, specialization, address } = req.body;
  const colors = {
    admin: '#115E59',
    caregiver: '#0F766E',
    family: '#2563EB',
  };
  const user = await User.create({
    fullName,
    email,
    password: password || '123456',
    phone: phone || '',
    role: role || 'caregiver',
    specialization: specialization || '',
    address: address || '',
    avatarColor: colors[role] || '#0F766E',
  });
  res.status(201).json({
    success: true,
    message: 'Tạo tài khoản người dùng thành công',
    data: user,
  });
});

// PUT /api/users/:id (admin only)
exports.updateUser = asyncHandler(async (req, res) => {
  const { fullName, phone, role, specialization, address, isActive, password } = req.body;
  const user = await User.findById(req.params.id).select('+password');
  if (!user) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
  }

  if (fullName !== undefined) user.fullName = fullName.trim();
  if (phone !== undefined) user.phone = phone.trim();
  if (role !== undefined && ['admin', 'caregiver', 'family'].includes(role)) user.role = role;
  if (specialization !== undefined) user.specialization = specialization.trim();
  if (address !== undefined) user.address = address.trim();
  if (isActive !== undefined) user.isActive = Boolean(isActive);
  if (password && password.length >= 6) user.password = password;

  await user.save();
  res.json({
    success: true,
    message: 'Cập nhật người dùng thành công',
    data: user.toJSON(),
  });
});

// DELETE /api/users/:id (admin only - soft deactivate or hard delete)
exports.deleteUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === String(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Không thể tự xóa tài khoản quản trị đang đăng nhập',
    });
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!user) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
  }
  res.json({
    success: true,
    message: 'Đã tạm khóa tài khoản người dùng',
    data: user,
  });
});
