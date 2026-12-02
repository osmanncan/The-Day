import type { ScrollViewProps } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { space } from '@/shared/theme';

export { KeyboardProvider } from 'react-native-keyboard-controller';

export function FormScrollView(props: ScrollViewProps) {
  return <KeyboardAwareScrollView {...props} bottomOffset={space.md} />;
}
