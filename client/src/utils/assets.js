export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const ASSET_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, '');

/**
 * Convert backend relative /uploads/... paths into full browser-accessible URLs.
 */
export const resolveAssetUrl = (pathOrUrl) => {
  if (!pathOrUrl) {
    return '';
  }
  if (
    pathOrUrl.startsWith('http://') ||
    pathOrUrl.startsWith('https://') ||
    pathOrUrl.startsWith('blob:') ||
    pathOrUrl.startsWith('data:')
  ) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${ASSET_BASE_URL}${normalized}`;
};
