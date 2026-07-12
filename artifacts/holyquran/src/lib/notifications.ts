/**
 * Unified notification service.
 * Uses @capacitor/local-notifications on native Android/iOS,
 * falls back to the browser Notification API on web.
 */
import { Capacitor } from '@capacitor/core';

export type NotifPermState = 'granted' | 'denied' | 'prompt';

/* ── Notification IDs ─────────────────────────────────────────────────────── */
export const PRAYER_NOTIF_IDS: Record<string, number> = {
  Fajr: 1, Dhuhr: 2, Asr: 3, Maghrib: 4, Isha: 5,
};
const AZKAR_MORNING_ID = 10;
const AZKAR_EVENING_ID = 11;

export const PRAYER_NAMES_AR: Record<string, string> = {
  Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء',
};

/* ── Permission helpers ───────────────────────────────────────────────────── */

export async function checkNotificationPermission(): Promise<NotifPermState> {
  if (Capacitor.isNativePlatform()) {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const { display } = await LocalNotifications.checkPermissions();
    return display as NotifPermState;
  }
  if (!('Notification' in window)) return 'denied';
  return Notification.permission as NotifPermState;
}

export async function requestNotificationPermission(): Promise<NotifPermState> {
  if (Capacitor.isNativePlatform()) {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const { display } = await LocalNotifications.requestPermissions();
    return display as NotifPermState;
  }
  if (!('Notification' in window)) return 'denied';
  const result = await Notification.requestPermission();
  return result as NotifPermState;
}

/* ── Android notification channels (must be created before scheduling) ─────── */

export async function createNotificationChannels(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.createChannel({
      id: 'prayer-times',
      name: 'مواقيت الصلاة',
      description: 'تذكير بأوقات الصلاة الخمس',
      importance: 5, // IMPORTANCE_HIGH
      vibration: true,
      visibility: 1,
    });
    await LocalNotifications.createChannel({
      id: 'azkar',
      name: 'الأذكار اليومية',
      description: 'تذكير بأذكار الصباح والمساء',
      importance: 3, // IMPORTANCE_DEFAULT
      vibration: false,
      visibility: 1,
    });
  } catch {
    // Channels not supported on this version
  }
}

/* ── Prayer time notifications ───────────────────────────────────────────── */

function prayerTimeToDate(timeStr: string): Date {
  const [h, m] = timeStr.split(':').map(Number);
  const at = new Date();
  at.setHours(h, m, 0, 0);
  // If this time has already passed today, schedule for tomorrow
  if (at <= new Date()) at.setDate(at.getDate() + 1);
  return at;
}

/**
 * Cancel all existing prayer notifications and reschedule
 * the ones currently enabled. Safe to call whenever times or
 * alert preferences change.
 */
export async function reschedulePrayerNotifications(
  times: Record<string, string>,
  enabledPrayers: Record<string, boolean>,
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const { LocalNotifications } = await import('@capacitor/local-notifications');

  // Cancel all current prayer notifications
  await LocalNotifications.cancel({
    notifications: Object.values(PRAYER_NOTIF_IDS).map(id => ({ id })),
  }).catch(() => {});

  const toSchedule = Object.entries(PRAYER_NOTIF_IDS)
    .filter(([key]) => enabledPrayers[key] && times[key])
    .map(([key, id]) => ({
      title: `🕌 حان وقت صلاة ${PRAYER_NAMES_AR[key]}`,
      body: 'استجب لنداء الله وحافظ على الصلاة في وقتها',
      id,
      schedule: {
        at: prayerTimeToDate(times[key]),
        every: 'day' as const,
        allowWhileIdle: true,
      },
      channelId: 'prayer-times',
    }));

  if (toSchedule.length > 0) {
    await LocalNotifications.schedule({ notifications: toSchedule }).catch(() => {});
  }
}

/* ── Azkar (daily reminder) notifications ─────────────────────────────────── */

export async function scheduleAzkarReminders(enabled: boolean): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const { LocalNotifications } = await import('@capacitor/local-notifications');

  // Always cancel first
  await LocalNotifications.cancel({
    notifications: [{ id: AZKAR_MORNING_ID }, { id: AZKAR_EVENING_ID }],
  }).catch(() => {});

  if (!enabled) return;

  const makeDateAt = (hour: number): Date => {
    const d = new Date();
    d.setHours(hour, 0, 0, 0);
    if (d <= new Date()) d.setDate(d.getDate() + 1);
    return d;
  };

  await LocalNotifications.schedule({
    notifications: [
      {
        title: '☀️ أذكار الصباح',
        body: 'لا تنسَ أذكار الصباح — سبح الله واحمده واستفتح يومك بذكر الله',
        id: AZKAR_MORNING_ID,
        schedule: { at: makeDateAt(6), every: 'day' as const, allowWhileIdle: true },
        channelId: 'azkar',
      },
      {
        title: '🌙 أذكار المساء',
        body: 'لا تنسَ أذكار المساء — اختم يومك بذكر الله',
        id: AZKAR_EVENING_ID,
        schedule: { at: makeDateAt(17), every: 'day' as const, allowWhileIdle: true },
        channelId: 'azkar',
      },
    ],
  }).catch(() => {});
}
