import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';

export const FormScrollView = ScrollView;
export function KeyboardProvider({ children }: { children: ReactNode }) {
  return children;
}
