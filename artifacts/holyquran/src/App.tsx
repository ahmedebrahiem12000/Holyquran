import React from 'react';
import { Switch, Route } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { AppProvider, useAppStore } from '@/lib/store';
import { Layout } from '@/components/layout';
import { getReadingTheme, applyThemeGlobally } from '@/lib/reading-themes';

import Home from '@/pages/home';
import QuranList from '@/pages/quran';
import SurahReader from '@/pages/surah';
import Audio from '@/pages/audio';
import Hadith from '@/pages/hadith';
import Azkar from '@/pages/azkar';
import Tasbeeh from '@/pages/tasbeeh';
import Calendar from '@/pages/calendar';
import PrayerTimes from '@/pages/prayer-times';
import QiblaPage from '@/pages/qibla';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/quran" component={QuranList} />
        <Route path="/quran/:surahNumber" component={SurahReader} />
        <Route path="/audio" component={Audio} />
        <Route path="/hadith" component={Hadith} />
        <Route path="/azkar" component={Azkar} />
        <Route path="/tasbeeh" component={Tasbeeh} />
        <Route path="/calendar" component={Calendar} />
        <Route path="/prayer-times" component={PrayerTimes} />
        <Route path="/qibla" component={QiblaPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

/* ── Syncs readingTheme → global CSS vars on every change ─────────────────── */
function ThemeSync() {
  const { readingTheme } = useAppStore();
  React.useEffect(() => {
    applyThemeGlobally(getReadingTheme(readingTheme));
  }, [readingTheme]);
  return null;
}

function PermissionBootstrap() {
  const { setUserLocation, setNotificationPermission } = useAppStore();

  React.useEffect(() => {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(p => setNotificationPermission(p));
    }

    // Request geolocation permission and cache the result
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => { /* denied or unavailable — silently ignore */ },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 5 * 60 * 1000 },
      );
    }
  }, []);

  return null;
}

function App() {
  React.useEffect(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
  }, []);

  return (
    <AppProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ThemeSync />
          <PermissionBootstrap />
          <Router />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </AppProvider>
  );
}

export default App;
