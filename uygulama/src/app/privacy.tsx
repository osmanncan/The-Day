import { useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';
import { Card, Header, Screen, Txt } from '@/shared/ui';
import { space, type } from '@/shared/theme';
import { useAppColors } from '@/state/AppContext';
import { accountPrivacy, kvkkSections, privacySections } from '@/features/settings/privacy';
import { supabase } from '@/services/supabase/client';

export default function PrivacyScreen() {
  const { document } = useLocalSearchParams<{ document?: string }>();
  const colors = useAppColors();
  const isKvkk = document === 'kvkk';
  const sections = isKvkk ? kvkkSections : [
    supabase ? accountPrivacy : { title: accountPrivacy.title, text: 'Hesap hizmeti bu derlemede bağlı değil.' },
    ...privacySections,
  ];

  return <Screen>
    <Header title={isKvkk ? 'KVKK aydınlatma metni' : 'Veri ve gizlilik'} back />
    {sections.map(({ title, text }) => <Card key={title} style={styles.section}>
      <Txt accessibilityRole="header" style={styles.heading}>{title}</Txt>
      <Txt style={[styles.body, { color: colors.muted }]}>{text}</Txt>
    </Card>)}
  </Screen>;
}

const styles = StyleSheet.create({
  section: { marginBottom: space.md, gap: space.sm },
  heading: { fontFamily: type.bold, fontSize: 16, lineHeight: 23 },
  body: { fontSize: 15, lineHeight: 23 },
});
