import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { colors, ROLE_LABELS, SHIFT_STATUS, MOOD_MAP, formatDateVN } from '../theme/theme';

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const res = await api.get('/reports/overview');
      setData(res.data.data);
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

  const handleConfirm = async (shiftId) => {
    try {
      await api.patch(`/shifts/${shiftId}/confirm`);
      Alert.alert('Thành công', 'Đã xác nhận nhận ca hỗ trợ');
      loadData();
    } catch (err) {
      Alert.alert('Lỗi', getErrorMessage(err));
    }
  };

  const s = data?.summary || {};

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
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
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greet}>Xin chào,</Text>
          <Text style={styles.name}>{user?.fullName}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{ROLE_LABELS[user?.role]}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
        </TouchableOpacity>
      </View>

      <View style={styles.kpiRow}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiNum}>
            {s.todayCompletedCount ?? 0}/{s.todayShiftsCount ?? 0}
          </Text>
          <Text style={styles.kpiLabel}>Ca hôm nay</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={[styles.kpiNum, { color: colors.primary }]}>{s.completionRate7d ?? 0}%</Text>
          <Text style={styles.kpiLabel}>Hoàn thành 7 ngày</Text>
        </View>
      </View>
      <View style={[styles.kpiRow, { marginTop: 10 }]}>
        <View style={styles.kpiCard}>
          <Text style={[styles.kpiNum, { color: colors.warning }]}>{s.openRequests ?? 0}</Text>
          <Text style={styles.kpiLabel}>Yêu cầu đang mở</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={[styles.kpiNum, { color: colors.danger }]}>{s.followUpCount ?? 0}</Text>
          <Text style={styles.kpiLabel}>Cần theo dõi (7n)</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Ca hỗ trợ hôm nay</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Shifts')}>
          <Text style={styles.link}>Xem tất cả</Text>
        </TouchableOpacity>
      </View>

      {(data?.todayShifts || []).length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={{ color: colors.textMuted }}>Hôm nay chưa có ca hỗ trợ nào.</Text>
        </View>
      ) : (
        data.todayShifts.map((shift) => {
          const st = SHIFT_STATUS[shift.status] || SHIFT_STATUS.scheduled;
          return (
            <TouchableOpacity
              key={shift._id}
              style={styles.card}
              onPress={() => navigation.navigate('Shifts')}
            >
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>{shift.seniorId?.fullName}</Text>
                <View style={[styles.badge, { backgroundColor: st.bg }]}>
                  <Text style={[styles.badgeText, { color: st.color }]}>{st.label}</Text>
                </View>
              </View>
              <Text style={styles.cardSub}>{shift.title}</Text>
              <View style={[styles.rowBetween, { marginTop: 8 }]}>
                <Text style={styles.meta}>
                  {shift.startTime}–{shift.endTime} · {shift.caregiverId?.fullName}
                </Text>
                {(user?.role === 'caregiver' || user?.role === 'admin') &&
                  shift.status === 'scheduled' && (
                    <TouchableOpacity
                      style={styles.smallBtn}
                      onPress={() => handleConfirm(shift._id)}
                    >
                      <Text style={styles.smallBtnText}>Nhận ca</Text>
                    </TouchableOpacity>
                  )}
              </View>
            </TouchableOpacity>
          );
        })
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Nhật ký gần nhất</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Logs')}>
          <Text style={styles.link}>Xem tất cả</Text>
        </TouchableOpacity>
      </View>

      {(data?.recentLogs || []).slice(0, 3).map((log) => {
        const md = MOOD_MAP[log.mood] || MOOD_MAP.calm;
        return (
          <View key={log._id} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>{log.seniorId?.fullName}</Text>
              <View style={[styles.badge, { backgroundColor: md.bg }]}>
                <Text style={[styles.badgeText, { color: md.color }]}>{md.label}</Text>
              </View>
            </View>
            <Text style={styles.meta}>
              {formatDateVN(log.logDate)} · {log.logTime} · {log.caregiverId?.fullName}
            </Text>
            <Text style={[styles.cardSub, { marginTop: 6 }]}>{log.summary}</Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  greet: { fontSize: 13, color: colors.textMuted },
  name: { fontSize: 21, fontWeight: '700', color: colors.text },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
    marginTop: 4,
  },
  roleText: { color: colors.primaryDark, fontSize: 12, fontWeight: '600' },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpiCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  kpiNum: { fontSize: 22, fontWeight: '700', color: colors.text },
  kpiLabel: { fontSize: 12, color: colors.textMuted, marginTop: 3 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  link: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.text, flex: 1, marginRight: 8 },
  cardSub: { fontSize: 13.5, color: '#334155', marginTop: 3 },
  meta: { fontSize: 12, color: colors.textMuted },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  badgeText: { fontSize: 11.5, fontWeight: '600' },
  smallBtn: { backgroundColor: colors.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  smallBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
