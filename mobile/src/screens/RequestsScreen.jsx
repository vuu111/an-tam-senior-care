import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { colors, REQUEST_STATUS, PRIORITY_MAP, formatDateVN, todayISO } from '../theme/theme';

export default function RequestsScreen() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [seniors, setSeniors] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [responding, setResponding] = useState(null);
  const [respNote, setRespNote] = useState('');
  const [form, setForm] = useState({ seniorId: '', title: '', description: '', priority: 'medium' });

  const canCreate = user?.role === 'family' || user?.role === 'admin';
  const canRespond = user?.role === 'caregiver' || user?.role === 'admin';

  const loadData = async () => {
    try {
      const [rRes, sRes] = await Promise.all([api.get('/requests'), api.get('/seniors')]);
      setRequests(rRes.data.data);
      setSeniors(sRes.data.data);
      if (!form.seniorId && sRes.data.data.length > 0) {
        setForm((prev) => ({ ...prev, seniorId: sRes.data.data[0]._id }));
      }
    } catch (err) {
      Alert.alert('Lỗi', getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleCreate = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tiêu đề và nội dung yêu cầu');
      return;
    }
    try {
      await api.post('/requests', { ...form, desiredDate: todayISO() });
      Alert.alert('Thành công', 'Đã gửi yêu cầu gia đình');
      setCreateOpen(false);
      setForm((prev) => ({ ...prev, title: '', description: '' }));
      loadData();
    } catch (err) {
      Alert.alert('Lỗi', getErrorMessage(err));
    }
  };

  const handleRespond = async (status) => {
    try {
      await api.patch(`/requests/${responding._id}/respond`, { status, responseNote: respNote });
      Alert.alert('Thành công', 'Đã cập nhật phản hồi yêu cầu');
      setResponding(null);
      setRespNote('');
      loadData();
    } catch (err) {
      Alert.alert('Lỗi', getErrorMessage(err));
    }
  };

  return (
    <View style={styles.screen}>
      <FlatList
        data={requests}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
            colors={[colors.primary]}
          />
        }
        renderItem={({ item }) => {
          const st = REQUEST_STATUS[item.status] || REQUEST_STATUS.pending;
          const pr = PRIORITY_MAP[item.priority] || PRIORITY_MAP.medium;
          return (
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={[styles.badge, { backgroundColor: pr.bg }]}>
                  <Text style={[styles.badgeText, { color: pr.color }]}>Ưu tiên: {pr.label}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: st.bg }]}>
                  <Text style={[styles.badgeText, { color: st.color }]}>{st.label}</Text>
                </View>
              </View>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.meta}>
                {item.seniorId?.fullName} · Mong muốn: {item.desiredDate ? formatDateVN(item.desiredDate) : 'Linh hoạt'}
              </Text>
              <Text style={styles.desc}>{item.description}</Text>
              {item.responseNote ? (
                <View style={styles.replyBox}>
                  <Text style={styles.replyText}>Phản hồi: {item.responseNote}</Text>
                </View>
              ) : null}
              {canRespond && (
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => {
                    setResponding(item);
                    setRespNote(item.responseNote || '');
                  }}
                >
                  <Text style={styles.actionText}>Phản hồi / Cập nhật</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        }}
      />

      {canCreate && (
        <TouchableOpacity style={styles.fab} onPress={() => setCreateOpen(true)}>
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      )}

      <Modal visible={createOpen} animationType="slide" onRequestClose={() => setCreateOpen(false)}>
        <View style={{ flex: 1, backgroundColor: colors.bg, padding: 16 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.modalTitle}>Gửi yêu cầu gia đình</Text>
            <TouchableOpacity onPress={() => setCreateOpen(false)}>
              <Ionicons name="close" size={26} color={colors.text} />
            </TouchableOpacity>
          </View>
          <Text style={styles.label}>Người cao tuổi</Text>
          <View style={styles.chipRow}>
            {seniors.map((s) => (
              <TouchableOpacity
                key={s._id}
                style={[styles.chip, form.seniorId === s._id && styles.chipActive]}
                onPress={() => setForm({ ...form, seniorId: s._id })}
              >
                <Text style={[styles.chipText, form.seniorId === s._id && { color: '#fff' }]}>{s.fullName}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>Mức ưu tiên</Text>
          <View style={styles.chipRow}>
            {Object.entries(PRIORITY_MAP).map(([k, v]) => (
              <TouchableOpacity
                key={k}
                style={[styles.chip, form.priority === k && styles.chipActive]}
                onPress={() => setForm({ ...form, priority: k })}
              >
                <Text style={[styles.chipText, form.priority === k && { color: '#fff' }]}>{v.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>Tiêu đề *</Text>
          <TextInput style={styles.input} value={form.title} onChangeText={(v) => setForm({ ...form, title: v })} />
          <Text style={styles.label}>Nội dung chi tiết *</Text>
          <TextInput
            style={[styles.input, { minHeight: 100, textAlignVertical: 'top' }]}
            multiline
            value={form.description}
            onChangeText={(v) => setForm({ ...form, description: v })}
          />
          <TouchableOpacity style={styles.saveBtn} onPress={handleCreate}>
            <Text style={styles.saveText}>Gửi yêu cầu</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal visible={Boolean(responding)} transparent animationType="fade" onRequestClose={() => setResponding(null)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text style={styles.modalTitle}>Phản hồi yêu cầu</Text>
            <TextInput
              style={[styles.input, { minHeight: 80, textAlignVertical: 'top', marginTop: 12 }]}
              multiline
              value={respNote}
              onChangeText={setRespNote}
              placeholder="Nhập ghi chú gửi gia đình..."
            />
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              <TouchableOpacity style={[styles.smallAction, { backgroundColor: colors.infoBg }]} onPress={() => handleRespond('acknowledged')}>
                <Text style={{ color: colors.info, fontWeight: '700' }}>Ghi nhận</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.smallAction, { backgroundColor: colors.primary }]} onPress={() => handleRespond('completed')}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Hoàn thành</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={{ marginTop: 12, alignItems: 'center' }} onPress={() => setResponding(null)}>
              <Text style={{ color: colors.textMuted }}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  badgeText: { fontSize: 11.5, fontWeight: '600' },
  title: { fontSize: 15.5, fontWeight: '700', color: colors.text, marginTop: 8 },
  meta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  desc: { fontSize: 13.5, color: '#334155', marginTop: 6, lineHeight: 19 },
  replyBox: { backgroundColor: colors.primarySoft, padding: 10, borderRadius: 8, marginTop: 8 },
  replyText: { color: colors.primaryDark, fontSize: 12.5, fontWeight: '500' },
  actionBtn: { alignSelf: 'flex-start', backgroundColor: colors.primarySoft, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, marginTop: 10 },
  actionText: { color: colors.primaryDark, fontWeight: '700', fontSize: 12.5 },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#CBD5D1', borderRadius: 10, padding: 12, fontSize: 14 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12.5, color: colors.text },
  saveBtn: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  saveText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'center', padding: 20 },
  dialog: { backgroundColor: '#fff', borderRadius: 14, padding: 18 },
  smallAction: { flex: 1, paddingVertical: 11, borderRadius: 8, alignItems: 'center' },
});
