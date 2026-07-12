/**
 * Unified geolocation service.
 * Uses @capacitor/geolocation on native Android/iOS (with proper
 * runtime permission request), falls back to browser API on web.
 *
 * IMPORTANT: callers must show an Arabic rationale dialog BEFORE
 * calling getCurrentPosition() so the user understands why the
 * app needs their location. The OS permission dialog appears after.
 */
import { Capacitor } from '@capacitor/core';

export interface GeoPosition {
  lat: number;
  lng: number;
}

export type GeoErrorCode = 'PERMISSION_DENIED' | 'UNAVAILABLE' | 'TIMEOUT';

export class GeoError extends Error {
  constructor(
    public readonly code: GeoErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'GeoError';
  }
}

/** Check the current location permission without prompting. */
export async function checkLocationPermission(): Promise<'granted' | 'denied' | 'prompt'> {
  if (Capacitor.isNativePlatform()) {
    const { Geolocation } = await import('@capacitor/geolocation');
    const { location } = await Geolocation.checkPermissions();
    if (location === 'granted') return 'granted';
    if (location === 'denied') return 'denied';
    return 'prompt';
  }
  // Browser: permission state can be queried via Permissions API if available
  if ('permissions' in navigator) {
    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      return result.state as 'granted' | 'denied' | 'prompt';
    } catch { /* ignore */ }
  }
  return 'prompt';
}

/**
 * Get the user's current GPS position.
 * On native: uses Capacitor Geolocation (triggers OS dialog if not yet granted).
 * On web: uses navigator.geolocation.
 *
 * Throws GeoError on failure.
 */
export async function getCurrentPosition(): Promise<GeoPosition> {
  if (Capacitor.isNativePlatform()) {
    const { Geolocation } = await import('@capacitor/geolocation');
    try {
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 12000,
      });
      return { lat: pos.coords.latitude, lng: pos.coords.longitude };
    } catch (err: any) {
      const msg: string = err?.message ?? '';
      if (msg.includes('denied') || msg.includes('permission')) {
        throw new GeoError('PERMISSION_DENIED', 'تم رفض إذن تحديد الموقع. يرجى تفعيله من إعدادات التطبيق.');
      }
      if (msg.includes('timeout')) {
        throw new GeoError('TIMEOUT', 'انتهت مهلة تحديد الموقع. حاول مجدداً.');
      }
      throw new GeoError('UNAVAILABLE', 'تعذر تحديد موقعك. حاول مجدداً.');
    }
  }

  // Web fallback
  return new Promise<GeoPosition>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new GeoError('UNAVAILABLE', 'متصفحك لا يدعم تحديد الموقع'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      err => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new GeoError('PERMISSION_DENIED', 'تم رفض إذن تحديد الموقع. يرجى تفعيله من إعدادات المتصفح.'));
        } else if (err.code === err.TIMEOUT) {
          reject(new GeoError('TIMEOUT', 'انتهت مهلة تحديد الموقع. حاول مجدداً.'));
        } else {
          reject(new GeoError('UNAVAILABLE', 'تعذر تحديد موقعك. حاول مجدداً.'));
        }
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  });
}
