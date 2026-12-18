import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

/** The download site publishes `version.json` next to the APK; the app compares it with its own version. */
const SITE = 'https://chant-app-site.vercel.app';
const MANIFEST_URL = `${SITE}/version.json`;

export const CURRENT_VERSION = Constants.expoConfig?.version ?? '0.0.0';

export type UpdateInfo = { version: string; apkUrl: string };

function parts(version: string): number[] {
  return version.split('.').map((n) => parseInt(n, 10) || 0);
}

/** True when `remote` is a higher version number than `local` (e.g. 2.2.0 > 2.1.0). */
export function isNewer(remote: string, local: string): boolean {
  const a = parts(remote);
  const b = parts(local);
  for (let i = 0; i < 3; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x !== y) return x > y;
  }
  return false;
}

/** Asks the site for the latest version. Returns null when up to date, offline or on any problem. */
export async function checkForUpdate(): Promise<UpdateInfo | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${MANIFEST_URL}?t=${Date.now()}`, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    const version = typeof data?.version === 'string' ? data.version : '';
    const apkUrl = typeof data?.apkUrl === 'string' ? data.apkUrl : `${SITE}/downloads/recueil-cmp.apk`;
    if (!/^\d+(\.\d+){0,2}$/.test(version)) return null;
    // Only ever open a download from our own site.
    if (!apkUrl.startsWith(`${SITE}/`)) return null;
    return isNewer(version, CURRENT_VERSION) ? { version, apkUrl } : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

let pending: Promise<UpdateInfo | null> | null = null;

/** The available update, if any. Android app only (the web app always updates itself). Checked once per launch. */
export function useAvailableUpdate(): UpdateInfo | null {
  const [update, setUpdate] = useState<UpdateInfo | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    let alive = true;
    pending = pending ?? checkForUpdate();
    pending.then((info) => {
      if (alive) setUpdate(info);
    });
    return () => {
      alive = false;
    };
  }, []);

  return update;
}
