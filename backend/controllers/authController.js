const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler } = require('../utils/helpers');

const signToken = (id) =>
  jwt.sign(
    { id },
    process.env.JWT_SECRET || 'antam_senior_care_super_secret_key_2026_dev',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { fullName, email, password, phone, role, specialization, address } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu',
    });
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'Email này đã được đăng ký',
    });
  }

  // Only allow public registration as family or caregiver; admin created via seed/admin panel
  const safeRole = ['caregiver', 'family'].includes(role) ? role : 'family';
  const palette = {
    caregiver: '#0F766E',
    family: '#2563EB',
  };

  const user = await User.create({
    fullName,
    email,
    password,
    phone: phone || '',
    role: safeRole,
    specialization: safeRole === 'caregiver' ? specialization || 'Chăm sóc sinh hoạt' : '',
    address: address || '',
    avatarColor: palette[safeRole],
  });

  const token = signToken(user._id);
  res.status(201).json({
    success: true,
    message: 'Đăng ký tài khoản thành công',
    data: { token, user },
  });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng nhập email và mật khẩu',
    });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({
      success: false,
      message: 'Email hoặc mật khẩu không chính xác',
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: 'Tài khoản đã bị tạm khóa, vui lòng liên hệ quản lý',
    });
  }

  const token = signToken(user._id);
  res.json({
    success: true,
    message: 'Đăng nhập thành công',
    data: { token, user: user.toJSON() },
  });
});

// GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: req.user,
  });
});

// PUT /api/auth/me
exports.updateMe = asyncHandler(async (req, res) => {
  const { fullName, phone, address, specialization } = req.body;
  const updates = {};
  if (fullName !== undefined) updates.fullName = fullName.trim();
  if (phone !== undefined) updates.phone = phone.trim();
  if (address !== undefined) updates.address = address.trim();
  if (specialization !== undefined && req.user.role === 'caregiver') {
    updates.specialization = specialization.trim();
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({
    success: true,
    message: 'Cập nhật hồ sơ thành công',
    data: user,
  });
});
