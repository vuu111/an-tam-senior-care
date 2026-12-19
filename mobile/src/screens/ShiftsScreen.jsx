import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { colors, SHIFT_STATUS, formatDateVN } from '../theme/theme';

export default function ShiftsScreen() {
  const { user } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [handoverNote, setHandoverNote] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const canEdit = user?.role === 'caregiver' || user?.role === 'admin';

  const loadShifts = async () => {
    try {
      const res = await api.get('/shifts');
      setShifts(res.data.data);
      if (selected) {
        const fresh = res.data.data.find((s) => s._id === selected._id);
        if (fresh) setSelected(fresh);
      }
    } catch (err) {
      Alert.alert('Lỗi', getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadShifts();
    }, [])
  );

  const toggleTask = async (shiftId, taskId, completed) => {
    if (!canEdit) return;
    try {
      const res = await api.patch(`/shifts/${shiftId}/tasks/${taskId}`, { completed });
      setSelected(res.data.data);
      loadShifts();
    } catch (err) {
      Alert.alert('Lỗi', getErrorMessage(err));
    }
  };

  const changeStatus = async (shiftId, status) => {
    try {
      const res = await api.patch(`/shifts/${shiftId}/status`, { status, handoverNote });
      setSelected(res.data.data);
      Alert.alert('Thành công', 'Đã cập nhật trạng thái ca hỗ trợ');
      loadShifts();
    } catch (err) {
      Alert.alert('Lỗi', getErrorMessage(err));
    }
  };

  return (
    <View style={styles.screen}>
      <FlatList
        data={shifts}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadShifts();
            }}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <Text style={{ textAlign: 'center', color: colors.textMuted, marginTop: 40 }}>
            Chưa có ca hỗ trợ nào.
          </Text>
        }
        renderItem={({ item }) => {
          const st = SHIFT_STATUS[item.status] || SHIFT_STATUS.scheduled;
          const pct = item.taskProgress?.percent || 0;
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => {
                setSelected(item);
                setHandoverNote(item.handoverNote || '');
              }}
            >
              <View style={styles.rowBetween}>
                <Text style={styles.date}>{formatDateVN(item.shiftDate)} · {item.startTime}–{item.endTime}</Text>
                <View style={[styles.badge, { backgroundColor: st.bg }]}>
                  <Text style={[styles.badgeText, { color: st.color }]}>{st.label}</Text>
                </View>
              </View>
              <Text style={styles.senior}>{item.seniorId?.fullName}</Text>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.meta}>Phụ trách: {item.caregiverId?.fullName}</Text>

              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${pct}%` }]} />
              </View>
              <Text style={styles.progressText}>
                Hoàn thành {item.taskProgress?.completed || 0}/{item.taskProgress?.total || 0} đầu việc ({pct}%)
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      <Modal visible={Boolean(selected)} animationType="slide" onRequestClose={() => setSelected(null)}>
        {selected && (
          <View style={{ flex: 1, backgroundColor: colors.bg }}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {selected.seniorId?.fullName}
              </Text>
              <TouchableOpacity onPress={() => setSelected(null)}>
                <Ionicons name="close" size={26} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ padding: 16 }}>
              <Text style={styles.title}>{selected.title}</Text>
              <Text style={[styles.meta, { marginBottom: 14 }]}>
                {formatDateVN(selected.shiftDate)} · {selected.startTime}–{selected.endTime}
              </Text>

              <Text style={styles.sectionLabel}>Checklist công việc</Text>
              {(selected.tasks || []).map((t) => (
                <TouchableOpacity
                  key={t._id}
                  style={[styles.taskRow, t.completed && styles.taskDone]}
                  onPress={() => toggleTask(selected._id, t._id, !t.completed)}
                  disabled={!canEdit}
                >
                  <Ionicons
                    name={t.completed ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={t.completed ? colors.primary : colors.textMuted}
                  />
                  <Text style={[styles.taskText, t.completed && { textDecorationLine: 'line-through', color: colors.textMuted }]}>
                    {t.title}
                  </Text>
                </TouchableOpacity>
              ))}

              <Text style={[styles.sectionLabel, { marginTop: 16 }]}>Ghi chú bàn giao ca</Text>
              <TextInput
                style={styles.textarea}
                multiline
                editable={canEdit}
                value={handoverNote}
                onChangeText={setHandoverNote}
                placeholder="Ghi nhận tình trạng sức khỏe khi bàn giao..."
              />

              {canEdit && selected.status !== 'completed' && (
                <View style={styles.actionRow}>
                  {selected.status === 'scheduled' && (
                    <TouchableOpacity
                      style={[styles.btn, { backgroundColor: colors.infoBg }]}
                      onPress={() => changeStatus(selected._id, 'confirmed')}
                    >
                      <Text style={{ color: colors.info, fontWeight: '700' }}>Xác nhận nhận ca</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[styles.btn, { backgroundColor: colors.primary }]}
                    onPress={() => changeStatus(selected._id, 'completed')}
                  >
                    <Text style={{ color: '#fff', fontWeight: '700' }}>Hoàn thành ca</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontSize: 12.5, fontWeight: '600', color: colors.primaryDark },
  senior: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 6 },
  title: { fontSize: 14, color: '#334155', marginTop: 2 },
  meta: { fontSize: 12.5, color: colors.textMuted, marginTop: 4 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  badgeText: { fontSize: 11.5, fontWeight: '600' },
  progressTrack: { height: 7, backgroundColor: colors.surfaceMuted, borderRadius: 99, marginTop: 10, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 99 },
  progressText: { fontSize: 12, color: colors.textMuted, marginTop: 5 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: colors.text, flex: 1 },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 8 },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  taskDone: { backgroundColor: colors.primarySoft, borderColor: '#B7E4DC' },
  taskText: { flex: 1, fontSize: 14, color: colors.text },
  textarea: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#CBD5D1',
    borderRadius: 10,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
  btn: { flex: 1, paddingVertical: 13, borderRadius: 10, alignItems: 'center' },
});
