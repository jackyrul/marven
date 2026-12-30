import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { iconPaths, type IconName } from '@/components/iconPaths';

export type IconProps = { name: IconName; size?: number; color: string };

export function Icon({ name, size = 20, color }: IconProps) {
  return <SymbolView name={iconPaths[name].sf as SymbolViewProps['name']} size={size} tintColor={color} />;
}
