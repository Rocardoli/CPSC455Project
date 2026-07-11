import { createContext, useContext, useEffect, useState } from 'react';

const AdminModeContext = createContext(null);

export function AdminModeProvider({ children }) {
  const [isAdminMode, setIsAdminMode] = useState(() => {
    return localStorage.getItem('couchme-admin-mode') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('couchme-admin-mode', isAdminMode ? 'true' : 'false');
  }, [isAdminMode]);

  function enableAdminMode() {
    setIsAdminMode(true);
  }

  function disableAdminMode() {
    setIsAdminMode(false);
  }

  function toggleAdminMode() {
    setIsAdminMode((currentValue) => !currentValue);
  }

  return (
      <AdminModeContext.Provider
          value={{
            isAdminMode,
            enableAdminMode,
            disableAdminMode,
            toggleAdminMode,
          }}
      >
        {children}
      </AdminModeContext.Provider>
  );
}

export function useAdminMode() {
  const context = useContext(AdminModeContext);

  if (!context) {
    throw new Error('useAdminMode must be used within AdminModeProvider');
  }

  return context;
}
