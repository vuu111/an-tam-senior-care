const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const PROD_API_URL = 'https://an-tam-senior-care.onrender.com/api';
export const PROD_WEB_URL = 'https://an-tam-senior-care-1.onrender.com';

export const APP_CONFIG = {
  name: 'An Tâm Senior Care',
  version: '1.0.0',
  androidMinVersion: 'Android 8.0+',
  packageName: 'vn.antam.seniorcare',
  // Set VITE_APK_URL on Render/Vercel when your EAS Build APK link is ready,
  // or place a built APK file at web/public/downloads/an-tam-senior-care.apk
  apkUrl: import.meta.env.VITE_APK_URL || '',
  apkFallbackPath: '/downloads/an-tam-senior-care.apk',
  // Optional real MP4 showcase video URL (e.g. /videos/showcase.mp4 or Cloudinary URL)
  videoUrl: import.meta.env.VITE_VIDEO_URL || '',
  githubUrl: 'https://github.com/vuu111/an-tam-senior-care',
  webUrl: PROD_WEB_URL,
  apiBaseUrl: import.meta.env.VITE_API_URL || (isLocalHost ? '/api' : PROD_API_URL),
};

export const getEffectiveApkUrl = () => {
  if (APP_CONFIG.apkUrl) return APP_CONFIG.apkUrl;
  return '';
};
