export const colors = {
  bg: '#F6F8F7',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F3',
  primary: '#0F766E',
  primaryDark: '#115E59',
  primarySoft: '#E6F5F2',
  text: '#1E293B',
  textMuted: '#64748B',
  border: '#E2E8E5',
  success: '#059669',
  successBg: '#ECFDF5',
  warning: '#D97706',
  warningBg: '#FFFBEB',
  danger: '#DC2626',
  dangerBg: '#FEF2F2',
  info: '#2563EB',
  infoBg: '#EFF6FF',
};

export const ROLE_LABELS = {
  admin: 'Quản lý điều phối',
  caregiver: 'Người chăm sóc',
  family: 'Gia đình',
};

export const SHIFT_STATUS = {
  scheduled: { label: 'Đã phân ca', color: '#475569', bg: '#F1F5F9' },
  confirmed: { label: 'Đã nhận ca', color: '#2563EB', bg: '#EFF6FF' },
  in_progress: { label: 'Đang thực hiện', color: '#D97706', bg: '#FFFBEB' },
  completed: { label: 'Hoàn thành', color: '#059669', bg: '#ECFDF5' },
  cancelled: { label: 'Đã hủy', color: '#DC2626', bg: '#FEF2F2' },
};

export const REQUEST_STATUS = {
  pending: { label: 'Chờ tiếp nhận', color: '#475569', bg: '#F1F5F9' },
  acknowledged: { label: 'Đã ghi nhận', color: '#2563EB', bg: '#EFF6FF' },
  in_progress: { label: 'Đang xử lý', color: '#D97706', bg: '#FFFBEB' },
  completed: { label: 'Hoàn thành', color: '#059669', bg: '#ECFDF5' },
  rejected: { label: 'Từ chối', color: '#DC2626', bg: '#FEF2F2' },
};

export const PRIORITY_MAP = {
  low: { label: 'Thấp', color: '#475569', bg: '#F1F5F9' },
  medium: { label: 'Trung bình', color: '#2563EB', bg: '#EFF6FF' },
  high: { label: 'Cao', color: '#D97706', bg: '#FFFBEB' },
  urgent: { label: 'Khẩn cấp', color: '#DC2626', bg: '#FEF2F2' },
};

export const MOOD_MAP = {
  happy: { label: 'Vui vẻ', color: '#059669', bg: '#ECFDF5' },
  calm: { label: 'Bình ổn', color: '#0F766E', bg: '#E6F5F2' },
  tired: { label: 'Hơi mệt', color: '#D97706', bg: '#FFFBEB' },
  anxious: { label: 'Lo lắng', color: '#EA580C', bg: '#FFF7ED' },
  unwell: { label: 'Không khỏe', color: '#DC2626', bg: '#FEF2F2' },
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
