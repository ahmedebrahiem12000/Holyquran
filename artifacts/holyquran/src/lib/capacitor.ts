/**
 * Thin wrapper around @capacitor/core.
 * Import this (not @capacitor/core directly) everywhere in the app
 * so there is a single point to check native vs. web.
 */
import { Capacitor } from '@capacitor/core';

/** True only when running as a compiled native Android / iOS app. */
export const isNative = (): boolean => Capacitor.isNativePlatform();

/** Current platform: 'android' | 'ios' | 'web' */
export const getPlatform = (): string => Capacitor.getPlatform();

/** Convert a native filesystem URI to a URL the WebView can load. */
export const nativeFileUrl = (uri: string): string =>
  Capacitor.convertFileSrc(uri);
