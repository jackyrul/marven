import { Platform } from 'react-native';

import { cloud } from '@/lib/cloud/api';
import { readStored, writeStored } from '@/state/storage';
import { createStore } from '@/state/store';

export const appStore = createStore({
  disk: { read: readStored, write: writeStored },
  cloud: Platform.OS === 'web' ? cloud : null,
});

void appStore.load();

if (Platform.OS === 'web') {
  // Coming back: get what other devices wrote. Leaving: send the last note at once.
  document.addEventListener('visibilitychange', () => void appStore.syncNow());
  window.addEventListener('online', () => void appStore.syncNow());
}
