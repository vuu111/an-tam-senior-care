import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api, { getErrorMessage } from '../api/client';
import { colors, MOOD_MAP, formatDateVN } from '../theme/theme';

export default function ReportsScreen() {
  const [seniors, setSeniors] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [report, setReport] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadSeniorsAndReport = async (idOverride) => {
    try {
      const sRes = await api.get('/seniors');
      const list = sRes.data.data;
      setSeniors(list);
      const targetId = idOverride || selectedId || list[0]?._id;
      if (targetId) {
        setSelectedId(targetId);
        const rRes = await api.get(`/reports/senior/${targetId}`, { params: { days: 14 } });
        setReport(rRes.data.data);
      }
    } catch (err) {
      Alert.alert('Lỗi', getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSeniorsAndReport();
    }, [])
  );

  const st = report?.stats || {};

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadSeniorsAndReport();
          }}
          colors={[colors.primary]}
        />
      }
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
        {seniors.map((s) => (
          <TouchableOpacity
            key={s._id}
            style={[styles.chip, selectedId === s._id && styles.chipActive]}
            onPress={() => loadSeniorsAndReport(s._id)}
          >
            <Text style={[styles.chipText, selectedId === s._id && { color: '#fff' }]}>{s.fullName}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {report ? (
        <>
          <View style={styles.card}>
            <Text style={styles.senior}>{report.senior?.fullName}</Text>
            <Text style={styles.meta}>
              Kỳ 14 ngày: {formatDateVN(report.range.from)} – {formatDateVN(report.range.to)}
            </Text>
            <Text style={styles.meta}>
              Phụ trách chính: {report.senior?.primaryCaregiverId?.fullName || 'Chưa phân công'}
            </Text>
          </View>

          <View style={styles.kpiGrid}>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiVal}>{st.shiftCompletionRate}%</Text>
              <Text style={styles.kpiLbl}>Hoàn thành ca ({st.completedShifts}/{st.totalShifts})</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiVal}>{st.medicationAdherenceRate}%</Text>
              <Text style={styles.kpiLbl}>Tuân thủ uống thuốc</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiVal}>
                {st.avgBloodPressureSys ? `${Math.round(st.avgBloodPressureSys)}/${Math.round(st.avgBloodPressureDia)}` : '—'}
              </Text>
              <Text style={styles.kpiLbl}>Huyết áp trung bình</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={[styles.kpiVal, { color: colors.danger }]}>{st.followUpAlerts}</Text>
              <Text style={styles.kpiLbl}>Lưu ý theo dõi</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Chỉ số sinh hoạt trung bình</Text>
            <Text style={styles.rowText}>Nhịp tim: {st.avgHeartRate ?? '—'} bpm</Text>
            <Text style={styles.rowText}>Đường huyết: {st.avgBloodSugar ?? '—'} mmol/L</Text>
            <Text style={styles.rowText}>Nhiệt độ: {st.avgTemperature ?? '—'} °C</Text>
            <Text style={styles.rowText}>Giấc ngủ: {st.avgSleepHours ?? '—'} giờ/đêm</Text>
            <Text style={styles.rowText}>Lượng nước: {st.avgWaterMl ? `${Math.round(st.avgWaterMl)} ml/ngày` : '—'}</Text>
            <Text style={styles.rowText}>Yêu cầu gia đình đã xong: {st.requestsCompleted}/{st.requestsTotal}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Phân bố tâm trạng</Text>
            {Object.entries(report.moodDistribution || {}).map(([k, count]) => {
              const pct = st.totalLogs ? Math.round((count / st.totalLogs) * 100) : 0;
              return (
                <View key={k} style={{ marginTop: 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 13 }}>{MOOD_MAP[k]?.label}</Text>
                    <Text style={{ fontSize: 13, fontWeight: '600' }}>{count} lần ({pct}%)</Text>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${pct}%`, backgroundColor: MOOD_MAP[k]?.color }]} />
                  </View>
                </View>
              );
            })}
          </View>
        </>
      ) : (
        <Text style={{ textAlign: 'center', color: colors.textMuted, marginTop: 40 }}>
          Chưa có dữ liệu báo cáo.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  chip: { backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, marginRight: 8 },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: 15, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  senior: { fontSize: 18, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12.5, color: colors.textMuted, marginTop: 3 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  kpiBox: { width: '48%', backgroundColor: '#fff', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.border },
  kpiVal: { fontSize: 21, fontWeight: '700', color: colors.primaryDark },
  kpiLbl: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 8 },
  rowText: { fontSize: 13.5, color: '#334155', marginTop: 4 },
  track: { height: 7, backgroundColor: colors.surfaceMuted, borderRadius: 99, marginTop: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 99 },
});
