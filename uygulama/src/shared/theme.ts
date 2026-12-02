import { Platform } from 'react-native';
import type { WidgetTemplate } from '@/features/widgets/types';

export const colors = {
  background: '#F4EADB', surface: '#FFFAF1', ink: '#332821', muted: '#6C5849',
  line: '#E2D0BA', primary: '#795137', soft: '#EFE0CC', peach: '#F2E7DB',
  lavender: '#EDE9F4', danger: '#AC493C',
};
export type AppColors = typeof colors;

function mix(from: string, to: string, amount: number) {
  const channels = (hex: string) => [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16));
  const target = channels(to);
  return '#' + channels(from).map((value, index) =>
    Math.round(value + (target[index] - value) * amount).toString(16).padStart(2, '0')).join('');
}

export function designColors(template: WidgetTemplate): AppColors {
  const tint = mix(template.background, template.accent, 0.48);
  return {
    ...colors,
    background: mix('#FFFFFF', tint, 0.12),
    surface: mix('#FFFFFF', tint, 0.04),
    soft: mix('#FFFFFF', tint, 0.30),
    line: mix('#FFFFFF', tint, 0.38),
    ink: mix('#27272A', template.foreground, 0.12),
    muted: mix('#55555C', tint, 0.12),
    primary: mix('#17141D', template.accent, 0.41),
  };
}

export const whiteColors: AppColors = {
  ...colors,
  background: '#FFFFFF', surface: '#F7F8F9', ink: '#22262B', muted: '#595F68',
  line: '#DCE0E5', primary: '#343A44', soft: '#EAEDF1',
};
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const type = {
  regular: 'DMSans_400Regular', medium: 'DMSans_500Medium', bold: 'DMSans_700Bold',
  editorial: 'Lora_400Regular', mono: Platform.select({ ios: 'Menlo', default: 'monospace' }),
  size: { small: 12, body: 14, title: 28, display: 40 },
};
