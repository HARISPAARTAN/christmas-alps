import { get, set } from 'idb-keyval';

const KEY = 'christmas-alps-state';

export const loadRaw = (): Promise<unknown> => get(KEY);
export const saveRaw = (value: unknown): Promise<void> => set(KEY, value);

export async function askPersist(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
