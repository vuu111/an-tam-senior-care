import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { getApiBaseUrl, saveApiBaseUrl, getErrorMessage } from '../api/client';
import { colors } from '../theme/theme';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('mai.care@antam.vn');
  const [password, setPassword] = useState('Password@123');
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl());
  const [showConfig, setShowConfig] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (overrideEmail) => {
    const targetEmail = overrideEmail || email;
    setLoading(true);
    try {
      await saveApiBaseUrl(apiUrl);
      await login(targetEmail.trim(), password);
    } catch (err) {
      Alert.alert('Đăng nhập thất bại', getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={styles.iconBox}>
            <Ionicons name="heart-half" size={34} color="#fff" />
          </View>
          <Text style={styles.brand}>An Tâm Senior Care</Text>
          <Text style={styles.subtitle}>Chăm sóc người cao tuổi – Ứng dụng Android</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Đăng nhập</Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="email@antam.vn"
          />

          <Text style={styles.label}>Mật khẩu</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
          />

          <TouchableOpacity
            style={[styles.btnPrimary, loading && { opacity: 0.65 }]}
            onPress={() => handleLogin()}
            disabled={loading}
          >
            <Text style={styles.btnPrimaryText}>
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </Text>
          </TouchableOpacity>

          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Đăng nhập nhanh (MK: Password@123)</Text>
            <View style={styles.demoRow}>
              <TouchableOpacity
                style={styles.demoBtn}
                onPress={() => {
                  setEmail('mai.care@antam.vn');
                  handleLogin('mai.care@antam.vn');
                }}
              >
                <Text style={styles.demoBtnText}>Điều dưỡng</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.demoBtn}
                onPress={() => {
                  setEmail('ha.family@antam.vn');
                  handleLogin('ha.family@antam.vn');
                }}
              >
                <Text style={styles.demoBtnText}>Gia đình</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.demoBtn}
                onPress={() => {
                  setEmail('admin@antam.vn');
                  handleLogin('admin@antam.vn');
                }}
              >
                <Text style={styles.demoBtnText}>Quản lý</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={styles.configToggle}
            onPress={() => setShowConfig(!showConfig)}
          >
            <Ionicons name="settings-outline" size={16} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, fontSize: 12.5, marginLeft: 6 }}>
              Cấu hình địa chỉ máy chủ API
            </Text>
          </TouchableOpacity>

          {showConfig && (
            <View style={{ marginTop: 8 }}>
              <TextInput
                style={styles.input}
                value={apiUrl}
                onChangeText={setApiUrl}
                autoCapitalize="none"
                placeholder="https://an-tam-senior-care.onrender.com/api"
              />
              <Text style={styles.hint}>
                Mặc định (Online Render + Atlas): https://an-tam-senior-care.onrender.com/api · Local máy ảo: http://10.0.2.2:5000/api
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  hero: { alignItems: 'center', marginBottom: 24 },
  iconBox: {
    width: 68,
    height: 68,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brand: { fontSize: 24, fontWeight: '700', color: colors.primaryDark },
  subtitle: { fontSize: 13.5, color: colors.textMuted, marginTop: 4 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 5, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5D1',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14.5,
    color: colors.text,
    backgroundColor: '#fff',
  },
  btnPrimary: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 18,
  },
  btnPrimaryText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  demoBox: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  demoTitle: { fontSize: 12, color: colors.textMuted, fontWeight: '600', marginBottom: 8 },
  demoRow: { flexDirection: 'row', gap: 8 },
  demoBtn: {
    flex: 1,
    backgroundColor: colors.primarySoft,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  demoBtnText: { color: colors.primaryDark, fontWeight: '600', fontSize: 12.5 },
  configToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  hint: { fontSize: 11.5, color: colors.textMuted, marginTop: 4 },
});
