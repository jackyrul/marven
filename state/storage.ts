import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export function readStoredJsonWebSync(key: string): unknown | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.localStorage) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export async function readStoredJson(key: string): Promise<unknown | null> {
  if (Platform.OS === 'web') {
    return readStoredJsonWebSync(key);
  }

  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

/** Resolves to false when the device refused to save (private mode, storage full). */
export async function writeStoredJson(key: string, value: unknown): Promise<boolean> {
  try {
    const serialized = JSON.stringify(value);
    if (Platform.OS === 'web') {
      window.localStorage.setItem(key, serialized);
    } else {
      await AsyncStorage.setItem(key, serialized);
    }
    return true;
  } catch {
    return false;
  }
}
