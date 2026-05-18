const STORAGE_KEY = 'lms_user';
const AUTH_NOTICE_KEY = 'lms_auth_notice';

const getSafeStorage = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage;
};

const isObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const normalizeStoredAuth = (value) => {
  if (!isObject(value)) {
    return null;
  }

  if ('user' in value || 'token' in value) {
    return {
      token: typeof value.token === 'string' && value.token ? value.token : null,
      user: isObject(value.user) ? value.user : null,
    };
  }

  return {
    token: null,
    user: value,
  };
};

const extractUser = (value) => {
  if (value && isObject(value.user)) {
    return value.user;
  }

  return isObject(value) ? value : null;
};

const extractRole = (value) => {
  const user = extractUser(value);
  const role = user?.role ?? value?.role;
  return typeof role === 'string' ? role : role ?? null;
};

export const getStoredAuth = () => {
  const storage = getSafeStorage();
  const rawValue = storage?.getItem(STORAGE_KEY);

  if (!rawValue) {
    return null;
  }

  try {
    return normalizeStoredAuth(JSON.parse(rawValue));
  } catch {
    storage?.removeItem(STORAGE_KEY);
    return null;
  }
};

export const getStoredToken = () => getStoredAuth()?.token ?? null;

export const getStoredUser = () => getStoredAuth()?.user ?? null;

export const setStoredAuth = (auth) => {
  const storage = getSafeStorage();
  const normalizedAuth = normalizeStoredAuth(auth);

  if (!storage || !normalizedAuth?.user) {
    return;
  }

  storage.setItem(STORAGE_KEY, JSON.stringify(normalizedAuth));
};

export const clearStoredAuth = () => {
  const storage = getSafeStorage();
  storage?.removeItem(STORAGE_KEY);
};

export const setStoredUser = (user) => {
  const currentAuth = getStoredAuth();
  setStoredAuth({ token: currentAuth?.token ?? null, user });
};

export const clearStoredUser = () => {
  clearStoredAuth();
};

export const isAuthenticated = () => {
  const auth = getStoredAuth();
  return Boolean(auth?.token && auth?.user);
};

export const setAuthNotice = (notice) => {
  const storage = getSafeStorage();

  if (!storage) {
    return;
  }

  if (!notice) {
    storage.removeItem(AUTH_NOTICE_KEY);
    return;
  }

  storage.setItem(AUTH_NOTICE_KEY, notice);
};

export const consumeAuthNotice = () => {
  const storage = getSafeStorage();
  const notice = storage?.getItem(AUTH_NOTICE_KEY) ?? null;
  storage?.removeItem(AUTH_NOTICE_KEY);
  return notice;
};

export const getRoleName = (value) => {
  const role = extractRole(value);
  return typeof role === 'string' ? role : role?.name ?? null;
};

export const isAdmin = (value) => getRoleName(value) === 'ROLE_ADMIN';
export const isTeacher = (value) => getRoleName(value) === 'ROLE_TEACHER';
export const isStudent = (value) => getRoleName(value) === 'ROLE_STUDENT';
export const isTeacherOrAdmin = (value) => isTeacher(value) || isAdmin(value);

export const getDefaultRouteForUser = (value) => {
  const roleName = getRoleName(value);

  if (roleName === 'ROLE_ADMIN') {
    return '/admin';
  }

  if (roleName === 'ROLE_TEACHER') {
    return '/courses';
  }

  if (roleName === 'ROLE_STUDENT') {
    return '/student/dashboard';
  }

  return '/login';
};

export const getRoleLabel = (value, locale = 'vi') => {
  const roleName = getRoleName(value);

  if (!roleName) {
    return locale === 'en' ? 'Guest' : 'Khách';
  }

  if (roleName === 'ROLE_ADMIN') {
    return locale === 'en' ? 'Administrator' : 'Quản trị viên';
  }

  if (roleName === 'ROLE_TEACHER') {
    return locale === 'en' ? 'Lecturer' : 'Giảng viên';
  }

  return locale === 'en' ? 'Student' : 'Học viên';
};
