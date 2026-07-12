import { useEffect, useRef } from 'react';

/** Play "اللهم صلِّ على محمد" via SpeechSynthesis in Arabic. */
function speakSalawat() {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance('اللهم صلِّ على محمد وعلى آل محمد');
  utter.lang = 'ar-SA';
  utter.rate = 0.85;
  utter.pitch = 1.0;
  utter.volume = 1.0;

  const setVoiceAndSpeak = () => {
    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find(v => v.lang.startsWith('ar'));
    if (arabicVoice) utter.voice = arabicVoice;
    window.speechSynthesis.speak(utter);
  };

  // Chrome loads voices asynchronously on first call
  if (window.speechSynthesis.getVoices().length === 0) {
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.onvoiceschanged = null;
      setVoiceAndSpeak();
    };
  } else {
    setVoiceAndSpeak();
  }
}

/** Show a browser notification (requires granted permission). */
function showNotification() {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    new Notification('🕌 HolyQuran', {
      body: 'اللهم صلِّ وسلِّم وبارك على نبينا محمد ﷺ',
      icon: '/favicon.svg',
      tag: 'salawat-hourly',
      silent: true, // audio handled by SpeechSynthesis
    });
  } catch {
    // Notification API unavailable in this context
  }
}

/** Hook: schedule salawat reminder on the hour, every hour. */
export function useHourlySalawatNotif(enabled: boolean) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const clear = () => {
      if (timeoutRef.current)  { clearTimeout(timeoutRef.current);  timeoutRef.current  = null; }
      if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    };

    if (!enabled) { clear(); return; }

    const tick = () => {
      speakSalawat();
      showNotification();
    };

    const now = new Date();
    const msUntilNextHour =
      (60 - now.getMinutes()) * 60 * 1000 -
      now.getSeconds() * 1000 -
      now.getMilliseconds();

    // Fire on the next exact clock-hour, then every 60 min aligned to that
    timeoutRef.current = setTimeout(() => {
      tick();
      intervalRef.current = setInterval(tick, 60 * 60 * 1000);
    }, msUntilNextHour);

    return clear;
  }, [enabled]);
}

/** Request notification permission and return the result. */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) return 'denied';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}
