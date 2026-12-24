export const ROLE_LABELS = {
  admin: 'Quản lý điều phối',
  caregiver: 'Người chăm sóc',
  family: 'Gia đình',
};

export const SHIFT_STATUS = {
  scheduled: { label: 'Đã phân ca', badge: 'badge-slate' },
  confirmed: { label: 'Đã nhận ca', badge: 'badge-blue' },
  in_progress: { label: 'Đang thực hiện', badge: 'badge-amber' },
  completed: { label: 'Hoàn thành', badge: 'badge-green' },
  cancelled: { label: 'Đã hủy', badge: 'badge-red' },
};

export const SHIFT_TYPE_LABELS = {
  morning: 'Ca sáng',
  afternoon: 'Ca chiều',
  evening: 'Ca tối',
  night: 'Ca đêm',
};

export const TASK_CATEGORY_LABELS = {
  meal: 'Bữa ăn',
  medication: 'Uống thuốc',
  hygiene: 'Vệ sinh',
  exercise: 'Vận động',
  vitals: 'Chỉ số sinh hiệu',
  companion: 'Trò chuyện',
  other: 'Khác',
};

export const REQUEST_STATUS = {
  pending: { label: 'Chờ tiếp nhận', badge: 'badge-slate' },
  acknowledged: { label: 'Đã ghi nhận', badge: 'badge-blue' },
  in_progress: { label: 'Đang thực hiện', badge: 'badge-amber' },
  completed: { label: 'Đã hoàn thành', badge: 'badge-green' },
  rejected: { label: 'Tạm từ chối', badge: 'badge-red' },
};

export const REQUEST_PRIORITY = {
  low: { label: 'Thấp', badge: 'badge-slate' },
  medium: { label: 'Trung bình', badge: 'badge-blue' },
  high: { label: 'Cao', badge: 'badge-amber' },
  urgent: { label: 'Khẩn cấp', badge: 'badge-red' },
};

export const REQUEST_CATEGORY_LABELS = {
  diet: 'Dinh dưỡng',
  medication: 'Thuốc men',
  activity: 'Sinh hoạt / Vận động',
  medical: 'Theo dõi y tế',
  hygiene: 'Vệ sinh / Phòng ở',
  other: 'Khác',
};

export const MOOD_OPTIONS = {
  happy: { label: 'Vui vẻ', color: '#059669', badge: 'badge-green' },
  calm: { label: 'Bình ổn', color: '#0F766E', badge: 'badge-teal' },
  tired: { label: 'Hơi mệt', color: '#D97706', badge: 'badge-amber' },
  anxious: { label: 'Lo lắng', color: '#EA580C', badge: 'badge-amber' },
  unwell: { label: 'Không khỏe', color: '#DC2626', badge: 'badge-red' },
};

export const SENIOR_STATUS = {
  stable: { label: 'Ổn định', badge: 'badge-green' },
  monitoring: { label: 'Cần theo dõi', badge: 'badge-amber' },
  attention: { label: 'Cần chú ý', badge: 'badge-red' },
};

export const MOBILITY_LABELS = {
  independent: 'Tự đi lại được',
  assisted: 'Cần hỗ trợ đi lại',
  wheelchair: 'Dùng xe lăn',
  bedridden: 'Nằm tại giường',
};

export const formatDateVN = (dateStr) => {
  if (!dateStr) return '—';
  const s = String(dateStr).slice(0, 10);
  const parts = s.split('-');
  if (parts.length !== 3) return s;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const initials = (name = '') => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return words[0][0].toUpperCase();
  return `${words[words.length - 2][0]}${words[words.length - 1][0]}`.toUpperCase();
};
