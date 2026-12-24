import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const STORAGE_URL_KEY = 'sc_api_base_url';
const TOKEN_KEY = 'sc_token';

export const DEFAULT_API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'android'
    ? 'http://10.0.2.2:5000/api'
    : 'http://localhost:5000/api');

let cachedBaseUrl = DEFAULT_API_URL;

export const loadApiBaseUrl = async () => {
  const saved = await AsyncStorage.getItem(STORAGE_URL_KEY);
  cachedBaseUrl = saved || DEFAULT_API_URL;
  return cachedBaseUrl;
};

export const saveApiBaseUrl = async (url) => {
  const clean = url.trim().replace(/\/+$/, '');
  cachedBaseUrl = clean || DEFAULT_API_URL;
  await AsyncStorage.setItem(STORAGE_URL_KEY, cachedBaseUrl);
  return cachedBaseUrl;
};

export const getApiBaseUrl = () => cachedBaseUrl;

const api = axios.create({
  timeout: 12000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  if (!config.baseURL) {
    config.baseURL = cachedBaseUrl || (await loadApiBaseUrl());
  }
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getErrorMessage = (err, fallback = 'Không thể kết nối máy chủ API') =>
  err?.response?.data?.message || err?.message || fallback;

export default api;
