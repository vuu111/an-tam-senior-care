import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
  Alert,
  Switch,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { colors, MOOD_MAP, formatDateVN, todayISO } from '../theme/theme';

export default function LogsScreen() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [seniors, setSeniors] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    seniorId: '',
    mood: 'calm',
    sys: '122',
    dia: '78',
    heartRate: '74',
    temp: '36.5',
    bloodSugar: '5.5',
    sleepHours: '7',
    waterMl: '1400',
    medicationTaken: true,
    needsFollowUp: false,
    summary: '',
    concerns: '',
  });

  const canCreate = user?.role === 'caregiver' || user?.role === 'admin';
  const canAck = user?.role === 'family' || user?.role === 'admin';

  const loadData = async () => {
    try {
      const [lRes, sRes] = await Promise.all([api.get('/logs'), api.get('/seniors')]);
      setLogs(lRes.data.data);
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

  const handleSave = async () => {
    if (!form.summary.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập nội dung tổng kết nhật ký');
      return;
    }
    try {
      await api.post('/logs', {
        seniorId: form.seniorId,
        logDate: todayISO(),
        mood: form.mood,
        vitals: {
          bloodPressureSys: form.sys ? Number(form.sys) : null,
          bloodPressureDia: form.dia ? Number(form.dia) : null,
          heartRate: form.heartRate ? Number(form.heartRate) : null,
          temperature: form.temp ? Number(form.temp) : null,
          bloodSugar: form.bloodSugar ? Number(form.bloodSugar) : null,
        },
        meals: { waterMl: Number(form.waterMl) || 0 },
        sleepHours: form.sleepHours ? Number(form.sleepHours) : null,
        medicationTaken: form.medicationTaken,
        needsFollowUp: form.needsFollowUp,
        summary: form.summary,
        concerns: form.concerns,
      });
      Alert.alert('Thành công', 'Đã cập nhật nhật ký chăm sóc');
      setCreateOpen(false);
      setForm((prev) => ({ ...prev, summary: '', concerns: '', needsFollowUp: false }));
      loadData();
    } catch (err) {
      Alert.alert('Lỗi', getErrorMessage(err));
    }
  };

  const handleAck = async (logId) => {
    try {
      await api.patch(`/logs/${logId}/acknowledge`, { familyReactionNote: 'Gia đình đã xem trên ứng dụng.' });
      Alert.alert('Đã xác nhận', 'Đã đánh dấu gia đình đã xem nhật ký');
      loadData();
    } catch (err) {
      Alert.alert('Lỗi', getErrorMessage(err));
    }
  };

  return (
    <View style={styles.screen}>
      <FlatList
        data={logs}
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
          const md = MOOD_MAP[item.mood] || MOOD_MAP.calm;
          return (
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.senior}>{item.seniorId?.fullName}</Text>
                <View style={[styles.badge, { backgroundColor: md.bg }]}>
                  <Text style={[styles.badgeText, { color: md.color }]}>{md.label}</Text>
                </View>
              </View>
              <Text style={styles.meta}>
                {formatDateVN(item.logDate)} lúc {item.logTime} · {item.caregiverId?.fullName}
              </Text>
              <View style={styles.vitalsRow}>
                {item.vitals?.bloodPressureSys ? (
                  <Text style={styles.pill}>HA {item.vitals.bloodPressureSys}/{item.vitals.bloodPressureDia}</Text>
                ) : null}
                {item.vitals?.heartRate ? <Text style={styles.pill}>Tim {item.vitals.heartRate}</Text> : null}
                {item.vitals?.temperature ? <Text style={styles.pill}>{item.vitals.temperature}°C</Text> : null}
                {item.vitals?.bloodSugar ? <Text style={styles.pill}>ĐH {item.vitals.bloodSugar}</Text> : null}
                <Text style={styles.pill}>{item.medicationTaken ? 'Đủ thuốc' : 'Trễ thuốc'}</Text>
              </View>
              <Text style={styles.summary}>{item.summary}</Text>
              {item.concerns ? <Text style={styles.concern}>Lưu ý: {item.concerns}</Text> : null}
              <View style={{ marginTop: 10 }}>
                {item.acknowledgedByFamily ? (
                  <Text style={{ color: colors.success, fontSize: 12.5, fontWeight: '600' }}>
                    ✓ Gia đình đã xem
                  </Text>
                ) : (
                  canAck && (
                    <TouchableOpacity style={styles.ackBtn} onPress={() => handleAck(item._id)}>
                      <Text style={styles.ackText}>Xác nhận đã xem</Text>
                    </TouchableOpacity>
                  )
                )}
              </View>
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
        <View style={{ flex: 1, backgroundColor: colors.bg }}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Ghi nhật ký chăm sóc</Text>
            <TouchableOpacity onPress={() => setCreateOpen(false)}>
              <Ionicons name="close" size={26} color={colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Text style={styles.label}>Chọn người cao tuổi</Text>
            <View style={styles.chipRow}>
              {seniors.map((s) => (
                <TouchableOpacity
                  key={s._id}
                  style={[styles.chip, form.seniorId === s._id && styles.chipActive]}
                  onPress={() => setForm({ ...form, seniorId: s._id })}
                >
                  <Text style={[styles.chipText, form.seniorId === s._id && { color: '#fff' }]}>
                    {s.fullName}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Tâm trạng</Text>
            <View style={styles.chipRow}>
              {Object.entries(MOOD_MAP).map(([k, v]) => (
                <TouchableOpacity
                  key={k}
                  style={[styles.chip, form.mood === k && styles.chipActive]}
                  onPress={() => setForm({ ...form, mood: k })}
                >
                  <Text style={[styles.chipText, form.mood === k && { color: '#fff' }]}>{v.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.grid2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>HA tâm thu</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={form.sys} onChangeText={(v) => setForm({ ...form, sys: v })} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>HA tâm trương</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={form.dia} onChangeText={(v) => setForm({ ...form, dia: v })} />
              </View>
            </View>
            <View style={styles.grid2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Nhịp tim (bpm)</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={form.heartRate} onChangeText={(v) => setForm({ ...form, heartRate: v })} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Nhiệt độ (°C)</Text>
                <TextInput style={styles.input} keyboardType="decimal-pad" value={form.temp} onChangeText={(v) => setForm({ ...form, temp: v })} />
              </View>
            </View>

            <Text style={styles.label}>Tổng kết nhật ký *</Text>
            <TextInput
              style={[styles.input, { minHeight: 85, textAlignVertical: 'top' }]}
              multiline
              value={form.summary}
              onChangeText={(v) => setForm({ ...form, summary: v })}
              placeholder="Cụ ăn uống ngon miệng, tinh thần ổn định..."
            />

            <Text style={styles.label}>Lưu ý bất thường (nếu có)</Text>
            <TextInput
              style={styles.input}
              value={form.concerns}
              onChangeText={(v) => setForm({ ...form, concerns: v })}
            />

            <View style={styles.switchRow}>
              <Text style={styles.label}>Đã uống thuốc đúng giờ</Text>
              <Switch value={form.medicationTaken} onValueChange={(v) => setForm({ ...form, medicationTaken: v })} />
            </View>
            <View style={styles.switchRow}>
              <Text style={[styles.label, { color: colors.danger }]}>Cần theo dõi thêm</Text>
              <Switch value={form.needsFollowUp} onValueChange={(v) => setForm({ ...form, needsFollowUp: v })} />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveText}>Lưu nhật ký</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  senior: { fontSize: 15.5, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  badgeText: { fontSize: 11.5, fontWeight: '600' },
  vitalsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  pill: { backgroundColor: colors.surfaceMuted, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, fontSize: 12, color: colors.primaryDark, fontWeight: '600' },
  summary: { fontSize: 13.5, color: colors.text, marginTop: 8, lineHeight: 20 },
  concern: { fontSize: 12.5, color: colors.danger, marginTop: 5, fontWeight: '500' },
  ackBtn: { alignSelf: 'flex-start', backgroundColor: colors.primarySoft, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  ackText: { color: colors.primaryDark, fontWeight: '700', fontSize: 12.5 },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: colors.border },
  modalTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 5, marginTop: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#CBD5D1', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  grid2: { flexDirection: 'row', gap: 10 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12.5, color: colors.text, fontWeight: '500' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  saveBtn: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 22 },
  saveText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
