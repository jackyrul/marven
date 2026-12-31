/** IndexedDB: localStorage stops at about 5 MB, which years of notes would outgrow. */
const DATABASE = 'marven';
const TABLE = 'values';

let connection: Promise<IDBDatabase> | null = null;

function connect(): Promise<IDBDatabase> {
  connection ??= new Promise((resolve, reject) => {
    const opening = indexedDB.open(DATABASE, 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore(TABLE);
    opening.onsuccess = () => resolve(opening.result);
    opening.onerror = () => reject(opening.error);
  });
  return connection;
}

async function run<T>(mode: IDBTransactionMode, action: (table: IDBObjectStore) => IDBRequest<T>, retry = true): Promise<T> {
  try {
    const database = await connect();
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(TABLE, mode);
      const request = action(transaction.objectStore(TABLE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    // iOS drops the connection of an app that stayed long in the background; a fresh one works.
    connection = null;
    if (retry) return run(mode, action, false);
    throw error;
  }
}

export async function readStored(key: string): Promise<unknown> {
  try {
    return (await run('readonly', (table) => table.get(key))) ?? null;
  } catch {
    return null;
  }
}

/** Resolves to false when the device refused to save (private mode, storage full). */
export async function writeStored(key: string, value: unknown): Promise<boolean> {
  try {
    await run('readwrite', (table) => table.put(value, key));
    return true;
  } catch {
    return false;
  }
}
