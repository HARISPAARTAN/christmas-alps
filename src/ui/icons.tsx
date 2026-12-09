import type { ActType, Status } from '../model/types';

export const P = {
  back: 'M15 5l-7 7 7 7',
  chev: 'M9 5l7 7-7 7',
  plus: 'M12 5v14M5 12h14',
  warn: 'M12 3l10 18H2zM12 10v5M12 18h.01',
  ext: 'M7 17L17 7M9 7h8v8',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  plan: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  acts: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  check: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
};

export const TYPE_ICON: Record<ActType, string> = {
  mountain: 'M3 19l6-10 4 6 3-4 5 8z',
  town: 'M4 20V10l8-6 8 6v10h-5v-6H9v6z',
  market: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1.5-3.5-6-3.5-5 0M12 7c1.5-3.5 6-3.5 5 0',
  museum: 'M3 9l9-5 9 5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18',
  water: 'M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0',
  fun: 'M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5',
  castle: 'M4 21V8h3v3h3V8h4v3h3V8h3v13zM10 21v-5h4v5',
  travel: 'M6 3h12v12H6zM6 9h12M9 18l-2 3M15 18l2 3M9 12.5h.01M15 12.5h.01',
  shop: 'M5 9h14l-1.5 11h-11zM9 9l3-5 3 5M9 13v3M15 13v3',
};

export const TINT: Record<ActType, [string, string]> = {
  mountain: ['#DCE8F5', '#1F4E86'],
  town: ['#F6E3E1', '#9B2C2C'],
  market: ['#FBEBD3', '#7A4A00'],
  museum: ['#E8E4F3', '#4D3B8C'],
  water: ['#D9EEF1', '#0E6470'],
  fun: ['#E2F0E5', '#23663A'],
  castle: ['#ECE6DF', '#5E4426'],
  travel: ['#E4E9F0', '#33475F'],
  shop: ['#F3EEDC', '#6B5A1E'],
};

export const BADGE: Record<Status, [string, string]> = {
  open: ['#E2F1E8', '#1B5E3B'],
  closed: ['#FBE4E4', '#9B1C1C'],
  unconfirmed: ['#FFF1D6', '#7A4A00'],
};

export function Icon({ d, size = 24, stroke = 2 }: { d: string; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={stroke}
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
