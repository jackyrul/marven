import { iconPaths, type IconName } from '@/components/iconPaths';

export type IconProps = { name: IconName; size?: number; color: string };

/** SF Symbols do not exist on the web, so the web build draws its own strokes. */
export function Icon({ name, size = 20, color }: IconProps) {
  const icon = iconPaths[name];
  const filled = 'fill' in icon;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? color : 'none'}
      stroke={filled ? 'none' : color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}>
      <path d={icon.d} />
    </svg>
  );
}
