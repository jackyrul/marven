import { Share } from 'react-native';

export async function saveBackup(json: string): Promise<void> {
  await Share.share({ message: json });
}

/** File picking needs a native module; the web build has it for free. */
export const canRestore = false;
export async function pickBackup(): Promise<string | null> {
  return null;
}
