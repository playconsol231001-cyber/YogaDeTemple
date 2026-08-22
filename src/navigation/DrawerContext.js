import React, {createContext, useContext, useMemo, useState} from 'react';

const DrawerContext = createContext(null);

export function DrawerProvider({children}) {
  const [visible, setVisible] = useState(false);
  const value = useMemo(
    () => ({
      visible,
      openDrawer: () => setVisible(true),
      closeDrawer: () => setVisible(false),
    }),
    [visible],
  );
  return <DrawerContext.Provider value={value}>{children}</DrawerContext.Provider>;
}

export function useDrawer() {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error('useDrawer must be used within DrawerProvider');
  return ctx;
}
