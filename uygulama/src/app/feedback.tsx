import { useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { openURL } from 'expo-linking';
import { Mail } from 'lucide-react-native';
import { supportAddress, supportEmail } from '@/features/settings/support';
import { space } from '@/shared/theme';
import { Button, Card, Header, Screen, Txt, s } from '@/shared/ui';
import { useAppColors } from '@/state/AppContext';

const maxLength = 600;

export default function FeedbackScreen() {
  const colors = useAppColors();
  const [wanted, setWanted] = useState('');
  const [unwanted, setUnwanted] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const opening = useRef(false);
  const fields = [
    { label: 'Ne eklememizi istersin?', value: wanted, change: setWanted },
    { label: 'Neyi değiştirelim veya kaldıralım?', value: unwanted, change: setUnwanted },
  ];
  const sections = fields.filter(field => field.value.trim()).map(field => `${field.label}\n${field.value.trim()}`);

  async function draft() {
    if (!sections.length || opening.current) return;
    opening.current = true;
    setBusy(true);
    setError(false);
    try {
      await openURL(supportEmail('The Day geri bildirim', sections.join('\n\n')));
    } catch {
      setError(true);
    } finally {
      opening.current = false;
      setBusy(false);
    }
  }

  return <Screen keyboardAware>
    <Header title="Geri bildirim" back />
    <Card style={styles.form}>
      <Txt>İki sorudan birini veya ikisini yanıtlayabilirsin.</Txt>
      {fields.map(field => <View key={field.label} style={styles.field}>
        <Txt style={s.sectionTitle}>{field.label}</Txt>
        <TextInput accessibilityLabel={field.label} multiline maxLength={maxLength}
          placeholder="Düşünceni yaz…" placeholderTextColor={colors.muted}
          value={field.value} onChangeText={field.change}
          style={[s.text, styles.input, { color: colors.ink, borderColor: colors.line, backgroundColor: colors.background }]} />
      </View>)}
      <Button title="E-posta taslağını aç" icon={Mail} disabled={busy || !sections.length} onPress={() => void draft()} />
      <Txt style={{ color: colors.muted }}>Yanıtların e-posta taslağına eklenir. Göndermeden önce düzenleyebilirsin.</Txt>
      {error && <Txt accessibilityRole="alert" style={{ color: colors.danger }}>
        E-posta uygulaması açılamadı. Geri bildirimini {supportAddress} adresine gönderebilirsin.
      </Txt>}
    </Card>
  </Screen>;
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
  field: { gap: space.sm },
  input: { minHeight: 106, borderWidth: 1, borderRadius: 12, padding: space.md, textAlignVertical: 'top' },
});
