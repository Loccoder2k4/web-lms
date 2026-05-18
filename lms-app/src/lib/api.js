import { clearStoredAuth, getStoredToken, setAuthNotice } from './auth';

const DEFAULT_API_BASE_URL = 'http://localhost:8080';
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const getApiMessage = (value, fallback = '') => {
  if (typeof value === 'string' && value.trim()) {
    return value;
  }

  if (isPlainObject(value)) {
    if (typeof value.message === 'string' && value.message.trim()) {
      return value.message;
    }

    if (typeof value.error === 'string' && value.error.trim()) {
      return value.error;
    }
  }

  return fallback;
};

const getApiErrorMessage = (error, fallback = 'Request failed') =>
  getApiMessage(error?.data, error?.message || fallback);

const getApiUrlValue = (value) => {
  if (typeof value === 'string' && value.trim()) {
    return value;
  }

  if (isPlainObject(value)) {
    if (typeof value.url === 'string' && value.url.trim()) {
      return value.url;
    }

    if (typeof value.fileUrl === 'string' && value.fileUrl.trim()) {
      return value.fileUrl;
    }
  }

  return null;
};

const buildUrl = (path, params) => {
  const url = new URL(path, API_BASE_URL);

  if (!params) {
    return url.toString();
  }

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => url.searchParams.append(key, item));
      return;
    }

    url.searchParams.set(key, value);
  });

  return url.toString();
};

const parseResponse = async (response) => {
  const contentType = response.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    return response.json();
  }

  return response.text();
};

const createHeaders = ({ headers = {}, isFormData = false }) => {
  const token = getStoredToken();
  const finalHeaders = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...headers,
  };

  if (token && !finalHeaders.Authorization) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  return finalHeaders;
};

const handleUnauthorized = () => {
  setAuthNotice('session-expired');
  clearStoredAuth();

  if (typeof window === 'undefined') {
    return;
  }

  window.dispatchEvent(new CustomEvent('auth:unauthorized'));

  if (window.location.pathname !== '/login') {
    window.location.replace('/login');
  }
};

const request = async (path, options = {}) => {
  const {
    method = 'GET',
    params,
    body,
    headers = {},
    isFormData = false,
    handle401 = true,
  } = options;

  const response = await fetch(buildUrl(path, params), {
    method,
    headers: createHeaders({ headers, isFormData }),
    body:
      body === undefined
        ? undefined
        : isFormData
          ? body
          : JSON.stringify(body),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    if (response.status === 401 && handle401) {
      handleUnauthorized();
    }

    const error = new Error(getApiMessage(data, 'Request failed'));
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
};

export const api = {
  get: (path, params, options = {}) =>
    request(path, { method: 'GET', params, ...options }),
  post: (path, body, options = {}) =>
    request(path, { method: 'POST', body, ...options }),
  put: (path, body, options = {}) =>
    request(path, { method: 'PUT', body, ...options }),
  delete: (path, params, options = {}) =>
    request(path, { method: 'DELETE', params, ...options }),
  upload: (path, formData, params, options = {}) =>
    request(path, {
      method: 'POST',
      body: formData,
      params,
      isFormData: true,
      ...options,
    }),
};

export { getApiErrorMessage, getApiMessage, getApiUrlValue };
