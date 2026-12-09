import type { Activity } from '../../model/types';
import { Icon, TINT, TYPE_ICON } from '../icons';

export function Thumb({ a, size }: { a: Activity; size: 'card' | 'hero' }) {
  if (a.photo) {
    return <img class={`thumb ${size}`} src={`${import.meta.env.BASE_URL}${a.photo.file}`} alt="" loading="lazy" decoding="async" />;
  }
  const [bg, fg] = TINT[a.type];
  return (
    <span class={`thumb ${size}`} style={{ background: bg, color: fg }}>
      <Icon d={TYPE_ICON[a.type]} size={size === 'hero' ? 76 : 30} stroke={size === 'hero' ? 1.4 : 1.8} />
    </span>
  );
}
