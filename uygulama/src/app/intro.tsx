import { router } from 'expo-router';
import { IntroExperience } from '@/features/onboarding/IntroExperience';

export default function IntroScreen() {
  return <IntroExperience replay onFinish={() => router.dismissTo('/settings')} />;
}
