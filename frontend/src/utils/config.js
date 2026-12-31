// Backend address. REACT_APP_API_URL may be given with or without the /api suffix.
const raw = process.env.REACT_APP_API_URL || 'https://borrow-on-rent-website.onrender.com';

export const SERVER_URL = raw.replace(/\/+$/, '').replace(/\/api$/, '');
export const API_URL = `${SERVER_URL}/api`;

// Turn a stored image path into a full URL
export const resolveUrl = (url) => {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith('//')) return url;
  return `${SERVER_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};
