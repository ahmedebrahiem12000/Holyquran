/**
 * Unified audio caching layer.
 *
 * Web  : IndexedDB (blobs, cleared with browser data)
 * Native (Android/iOS via Capacitor): @capacitor/filesystem
 *   — files stored in Directory.Data (app-private, no WRITE_EXTERNAL_STORAGE needed)
 *   — no permissions required on Android 10+ scoped storage
 */
import { Capacitor } from '@capacitor/core';

/* ── Key helper (shared by both backends) ─────────────────────────────────── */

export function makeKey(server: string, surahNum: number): string {
  return `${server}__${surahNum}`;
}

function keyToFilename(key: string): string {
  // Replace any characters that are unsafe in filenames
  return `audio/${key.replace(/[^a-zA-Z0-9_-]/g, '_')}.mp3`;
}

/* ══════════════════════════════════════════════════════════════════════════
   NATIVE BACKEND  (@capacitor/filesystem)
   ══════════════════════════════════════════════════════════════════════════ */

async function getFS() {
  const { Filesystem, Directory } = await import('@capacitor/filesystem');
  return { Filesystem, Directory };
}

async function ensureAudioDir(): Promise<void> {
  const { Filesystem, Directory } = await getFS();
  try {
    await Filesystem.mkdir({
      path: 'audio',
      directory: Directory.Data,
      recursive: true,
    });
  } catch {
    // Directory already exists — ignore
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]); // strip data:*/*;base64, prefix
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64: string, mimeType = 'audio/mpeg'): Blob {
  const bytes = atob(base64);
  const buf = new ArrayBuffer(bytes.length);
  const view = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i++) view[i] = bytes.charCodeAt(i);
  return new Blob([buf], { type: mimeType });
}

async function nativeSave(key: string, blob: Blob): Promise<void> {
  const { Filesystem, Directory } = await getFS();
  await ensureAudioDir();
  const data = await blobToBase64(blob);
  await Filesystem.writeFile({
    path: keyToFilename(key),
    data,
    directory: Directory.Data,
    recursive: true,
  });
}

async function nativeLoad(key: string): Promise<Blob | null> {
  const { Filesystem, Directory } = await getFS();
  try {
    const { data } = await Filesystem.readFile({
      path: keyToFilename(key),
      directory: Directory.Data,
    });
    // `data` can be a string (base64) or a Blob depending on Capacitor version
    if (typeof data === 'string') return base64ToBlob(data);
    return data as Blob;
  } catch {
    return null;
  }
}

async function nativeDelete(key: string): Promise<void> {
  const { Filesystem, Directory } = await getFS();
  try {
    await Filesystem.deleteFile({
      path: keyToFilename(key),
      directory: Directory.Data,
    });
  } catch {
    // File didn't exist — ignore
  }
}

async function nativeGetAllKeys(): Promise<string[]> {
  const { Filesystem, Directory } = await getFS();
  try {
    const { files } = await Filesystem.readdir({
      path: 'audio',
      directory: Directory.Data,
    });
    return files
      .filter(f => f.name.endsWith('.mp3'))
      .map(f => f.name.replace(/\.mp3$/, '').replace(/_/g, '__'));
  } catch {
    return [];
  }
}

/* ══════════════════════════════════════════════════════════════════════════
   WEB BACKEND  (IndexedDB)
   ══════════════════════════════════════════════════════════════════════════ */

const DB_NAME = 'quran-audio-v1';
const STORE = 'surahs';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function webSave(key: string, blob: Blob): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function webLoad(key: string): Promise<Blob | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve((req.result as Blob) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function webDelete(key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function webGetAllKeys(): Promise<string[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).getAllKeys();
    req.onsuccess = () => resolve(req.result as string[]);
    req.onerror = () => reject(req.error);
  });
}

/* ══════════════════════════════════════════════════════════════════════════
   PUBLIC API — auto-selects the right backend
   ══════════════════════════════════════════════════════════════════════════ */

export async function saveAudio(key: string, blob: Blob): Promise<void> {
  if (Capacitor.isNativePlatform()) return nativeSave(key, blob);
  return webSave(key, blob);
}

export async function loadAudio(key: string): Promise<Blob | null> {
  if (Capacitor.isNativePlatform()) return nativeLoad(key);
  return webLoad(key);
}

export async function deleteAudio(key: string): Promise<void> {
  if (Capacitor.isNativePlatform()) return nativeDelete(key);
  return webDelete(key);
}

export async function getAllStoredKeys(): Promise<string[]> {
  if (Capacitor.isNativePlatform()) return nativeGetAllKeys();
  return webGetAllKeys();
}
