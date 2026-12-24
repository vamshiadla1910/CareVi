/**
 * DEMO ONLY (no backend): keeps uploaded files (e.g. job-application resumes)
 * in this browser's IndexedDB, keyed by an id such as "APP-504", so the admin
 * dashboard can open the exact file the applicant uploaded.
 * A real backend must upload files to server storage instead.
 */

import { STORAGE_KEYS } from '../app/config/storageKeys';
const DB_NAME = STORAGE_KEYS.FILES_DB;
const STORE = 'files';

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('File storage is not available in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Could not open file storage.'));
  });
}

function run(mode, action) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = action(tx.objectStore(STORE));
    tx.oncomplete = () => { db.close(); resolve(req?.result); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error('File storage failed.')); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error('File storage failed.')); };
  }));
}

/** Save a File/Blob with its name and type. */
export function saveFile(id, file) {
  const record = { blob: file, name: file.name || 'file', type: file.type || '', size: file.size || 0, savedAt: Date.now() };
  return run('readwrite', (store) => store.put(record, id));
}

/** { blob, name, type, size } or null when nothing was saved for this id. */
export async function getFile(id) {
  try {
    return (await run('readonly', (store) => store.get(id))) || null;
  } catch {
    return null;
  }
}

export function deleteFile(id) {
  return run('readwrite', (store) => store.delete(id)).catch(() => {});
}
