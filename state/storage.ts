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

export async function writeStoredJson(key: string, value: unknown): Promise<void> {
  try {
    const serialized = JSON.stringify(value);
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, serialized);
      }
      return;
    }
    await AsyncStorage.setItem(key, serialized);
  } catch {
    // Ignore storage write failures to avoid app crashes.
  }
}
