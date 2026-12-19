const Senior = require('../models/Senior');

const formatDate = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDays = (baseDate, offset) => {
  const dt = new Date(baseDate);
  dt.setDate(dt.getDate() + offset);
  return dt;
};

const getAccessibleSeniorIds = async (user) => {
  if (user.role === 'admin') {
    const all = await Senior.find().select('_id').lean();
    return all.map((s) => s._id);
  }
  if (user.role === 'family') {
    const linked = await Senior.find({ familyIds: user._id }).select('_id').lean();
    return linked.map((s) => s._id);
  }
  // caregiver: seniors where they are primary caregiver OR have any shift assigned
  const CareShift = require('../models/CareShift');
  const [primary, shifted] = await Promise.all([
    Senior.find({ primaryCaregiverId: user._id }).select('_id').lean(),
    CareShift.distinct('seniorId', { caregiverId: user._id }),
  ]);
  const map = new Map();
  primary.forEach((s) => map.set(String(s._id), s._id));
  shifted.forEach((id) => map.set(String(id), id));
  return Array.from(map.values());
};

const canAccessSenior = async (user, seniorId) => {
  if (user.role === 'admin') return true;
  const ids = await getAccessibleSeniorIds(user);
  return ids.some((id) => String(id) === String(seniorId));
};

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = {
  formatDate,
  addDays,
  getAccessibleSeniorIds,
  canAccessSenior,
  asyncHandler,
};
