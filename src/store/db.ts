import { get, set } from 'idb-keyval';

const KEY = 'christmas-alps-state';
const ASIDE_KEY = 'christmas-alps-state-unreadable';

export const loadRaw = (): Promise<unknown> => get(KEY);
export const saveRaw = (value: unknown): Promise<void> => set(KEY, value);
export const saveAside = (value: unknown): Promise<void> => set(ASIDE_KEY, value);

export async function askPersist(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
