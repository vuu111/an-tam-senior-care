const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const PROD_API_URL = 'https://an-tam-senior-care.onrender.com/api';
export const PROD_WEB_URL = 'https://an-tam-senior-care-1.onrender.com';
export const GITHUB_REPO_URL = 'https://github.com/vuu111/an-tam-senior-care';
export const DEFAULT_APK_URL = `${GITHUB_REPO_URL}/releases/latest/download/an-tam-senior-care.apk`;

export const APP_CONFIG = {
  name: 'An Tâm Senior Care',
  version: '1.0.0',
  apkSizeLabel: '58.9 MB',
  androidMinVersion: 'Android 8.0+',
  packageName: 'vn.antam.seniorcare',
  // Automatically points to the latest APK published by GitHub Actions Release
  // (or override via VITE_APK_URL environment variable)
  apkUrl: import.meta.env.VITE_APK_URL || DEFAULT_APK_URL,
  releasesUrl: `${GITHUB_REPO_URL}/releases`,
  actionsUrl: `${GITHUB_REPO_URL}/actions`,
  videoUrl: import.meta.env.VITE_VIDEO_URL || '',
  githubUrl: GITHUB_REPO_URL,
  webUrl: PROD_WEB_URL,
  apiBaseUrl: import.meta.env.VITE_API_URL || (isLocalHost ? '/api' : PROD_API_URL),
};
