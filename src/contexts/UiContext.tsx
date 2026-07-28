import React, { createContext, useContext, useState } from 'react';

interface UiContextType {
  walletOpen: boolean;
  cashierOpen: boolean;
  searchOpen: boolean;
  sidebarCollapsed: boolean;
  activityOpen: boolean;
  cashierTab: string;
  openWallet: () => void;
  openCashier: (tab?: string) => void;
  openSearch: () => void;
  setWalletOpen: (v: boolean) => void;
  setCashierOpen: (v: boolean) => void;
  setSearchOpen: (v: boolean) => void;
  toggleSidebar: () => void;
  toggleActivity: () => void;
}

const UiContext = createContext<UiContextType | null>(null);

export const useUi = () => {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('useUi must be used inside UiProvider');
  return ctx;
};

export const UiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [walletOpen, setWalletOpen] = useState(false);
  const [cashierOpen, setCashierOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cashierTab, setCashierTab] = useState('demo');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activityOpen, setActivityOpen] = useState(true);

  return (
    <UiContext.Provider
      value={{
        walletOpen, cashierOpen, searchOpen, sidebarCollapsed, activityOpen, cashierTab,
        openWallet: () => setWalletOpen(true),
        openCashier: (tab = 'demo') => { setCashierTab(tab); setCashierOpen(true); },
        openSearch: () => setSearchOpen(true),
        setWalletOpen, setCashierOpen, setSearchOpen,
        toggleSidebar: () => setSidebarCollapsed((v) => !v),
        toggleActivity: () => setActivityOpen((v) => !v),
      }}
    >
      {children}
    </UiContext.Provider>
  );
};
