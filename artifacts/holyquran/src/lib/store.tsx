import React, { createContext, useContext, useEffect, useState } from 'react';

type LastRead = { surahNumber: number; ayahNumber: number; page?: number };

export type UserLocation = { lat: number; lng: number };

type AppState = {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  readingTheme: string;
  setReadingTheme: (val: string) => void;
  lastRead: LastRead | null;
  setLastRead: (val: LastRead) => void;
  bookmarks: { surahNumber: number; ayahNumber: number }[];
  toggleBookmark: (surahNumber: number, ayahNumber: number) => void;
  tasbeehCounts: Record<string, number>;
  setTasbeehCount: (id: string, count: number) => void;
  favoriteSurahs: number[];
  toggleFavoriteSurah: (surahNumber: number) => void;
  selectedReciter: any | null;
  setSelectedReciter: (reciter: any) => void;
  /* Reading progress: maps surahNumber → last page index read (0-based) */
  readProgress: Record<number, number>;
  markProgress: (surahNumber: number, pageIdx: number) => void;
  /* Permissions */
  userLocation: UserLocation | null;
  setUserLocation: (loc: UserLocation) => void;
  notificationPermission: NotificationPermission | null;
  setNotificationPermission: (p: NotificationPermission) => void;
  salawatNotif: boolean;
  setSalawatNotif: (val: boolean) => void;
  azkarReminderEnabled: boolean;
  setAzkarReminderEnabled: (val: boolean) => void;
};

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState(() => {
    try { return JSON.parse(localStorage.getItem('darkMode') || 'false'); } catch { return false; }
  });

  const [readingTheme, setReadingThemeState] = useState<string>(() => {
    try { return JSON.parse(localStorage.getItem('readingTheme') || '"azure"'); } catch { return 'azure'; }
  });

  const [lastRead, setLastReadState] = useState<LastRead | null>(() => {
    try { return JSON.parse(localStorage.getItem('lastRead') || 'null'); } catch { return null; }
  });

  const [bookmarks, setBookmarks] = useState<{ surahNumber: number; ayahNumber: number }[]>(() => {
    try { return JSON.parse(localStorage.getItem('bookmarks') || '[]'); } catch { return []; }
  });

  const [tasbeehCounts, setTasbeehCounts] = useState<Record<string, number>>(() => {
    try { return JSON.parse(localStorage.getItem('tasbeehCounts') || '{}'); } catch { return {}; }
  });

  const [favoriteSurahs, setFavoriteSurahs] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem('favoriteSurahs') || '[]'); } catch { return []; }
  });

  const [selectedReciter, setSelectedReciterState] = useState(() => {
    try { return JSON.parse(localStorage.getItem('selectedReciter') || 'null'); } catch { return null; }
  });

  /* readProgress: { surahNumber: highestPageIdxReached } */
  const [readProgress, setReadProgress] = useState<Record<number, number>>(() => {
    try { return JSON.parse(localStorage.getItem('readProgress') || '{}'); } catch { return {}; }
  });

  const [userLocation, setUserLocationState] = useState<UserLocation | null>(() => {
    try { return JSON.parse(localStorage.getItem('userLocation') || 'null'); } catch { return null; }
  });

  const [notificationPermission, setNotificationPermissionState] = useState<NotificationPermission | null>(
    () => ('Notification' in window ? Notification.permission : null)
  );

  const [salawatNotif, setSalawatNotifState] = useState<boolean>(() => {
    try { return JSON.parse(localStorage.getItem('salawatNotif') || 'false'); } catch { return false; }
  });

  const setSalawatNotif = (val: boolean) => {
    setSalawatNotifState(val);
    localStorage.setItem('salawatNotif', JSON.stringify(val));
  };

  const [azkarReminderEnabled, setAzkarReminderEnabledState] = useState<boolean>(() => {
    try { return JSON.parse(localStorage.getItem('azkarReminderEnabled') || 'false'); } catch { return false; }
  });

  const setAzkarReminderEnabled = (val: boolean) => {
    setAzkarReminderEnabledState(val);
    localStorage.setItem('azkarReminderEnabled', JSON.stringify(val));
  };

  const setUserLocation = (loc: UserLocation) => {
    setUserLocationState(loc);
    localStorage.setItem('userLocation', JSON.stringify(loc));
  };

  const setNotificationPermission = (p: NotificationPermission) => setNotificationPermissionState(p);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const setReadingTheme = (val: string) => {
    setReadingThemeState(val);
    localStorage.setItem('readingTheme', JSON.stringify(val));
  };

  const setLastRead = (val: LastRead) => {
    setLastReadState(val);
    localStorage.setItem('lastRead', JSON.stringify(val));
  };

  const toggleBookmark = (surahNumber: number, ayahNumber: number) => {
    setBookmarks(prev => {
      const exists = prev.find(b => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber);
      const next = exists
        ? prev.filter(b => !(b.surahNumber === surahNumber && b.ayahNumber === ayahNumber))
        : [...prev, { surahNumber, ayahNumber }];
      localStorage.setItem('bookmarks', JSON.stringify(next));
      return next;
    });
  };

  const setTasbeehCount = (id: string, count: number) => {
    setTasbeehCounts(prev => {
      const next = { ...prev, [id]: count };
      localStorage.setItem('tasbeehCounts', JSON.stringify(next));
      return next;
    });
  };

  const toggleFavoriteSurah = (surahNumber: number) => {
    setFavoriteSurahs(prev => {
      const next = prev.includes(surahNumber)
        ? prev.filter(n => n !== surahNumber)
        : [...prev, surahNumber];
      localStorage.setItem('favoriteSurahs', JSON.stringify(next));
      return next;
    });
  };

  const setSelectedReciter = (reciter: any) => {
    setSelectedReciterState(reciter);
    localStorage.setItem('selectedReciter', JSON.stringify(reciter));
  };

  const markProgress = (surahNumber: number, pageIdx: number) => {
    setReadProgress(prev => {
      const current = prev[surahNumber] ?? -1;
      if (pageIdx <= current) return prev; // only move forward
      const next = { ...prev, [surahNumber]: pageIdx };
      localStorage.setItem('readProgress', JSON.stringify(next));
      return next;
    });
  };

  return (
    <AppContext.Provider value={{
      darkMode, setDarkMode,
      readingTheme, setReadingTheme,
      lastRead, setLastRead,
      bookmarks, toggleBookmark,
      tasbeehCounts, setTasbeehCount,
      favoriteSurahs, toggleFavoriteSurah,
      selectedReciter, setSelectedReciter,
      readProgress, markProgress,
      userLocation, setUserLocation,
      notificationPermission, setNotificationPermission,
      salawatNotif, setSalawatNotif,
      azkarReminderEnabled, setAzkarReminderEnabled,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used within AppProvider');
  return ctx;
}
