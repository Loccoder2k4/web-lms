import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'lms_language';

const LanguageContext = createContext({
  locale: 'vi',
  setLocale: () => {},
});

export const LanguageProvider = ({ children }) => {
  const [locale, setLocale] = useState(() => {
    const storedLocale = localStorage.getItem(STORAGE_KEY);
    return storedLocale === 'en' ? 'en' : 'vi';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, locale);
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
    }),
    [locale],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
