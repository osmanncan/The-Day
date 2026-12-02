import { StyleSheet, View } from 'react-native';
import { BatteryFull, Camera, Mail, Music2, Phone, Wifi } from 'lucide-react-native';
import { SizedWidgetPreview } from '@/features/widgets/components/SizedWidgetPreview';
import { CalendarEvent } from '@/features/calendar/types';
import { WidgetSize, WidgetTemplate } from '@/features/widgets/types';
import { Txt } from '@/shared/ui';
import { space, type } from '@/shared/theme';

export function PhonePreview({ template, size, width, date, events }: {
  template: WidgetTemplate; size: WidgetSize; width: number; date: Date; events?: readonly CalendarEvent[];
}) {
  const screenContent = width - 32;
  const widgetWidth = size === 'Küçük' ? (screenContent - 8) / 2 : screenContent;
  const tileWidth = (screenContent - 24) / 4;
  return <View accessible accessibilityRole="image" accessibilityLabel={`Telefon ana ekranında ${size.toLocaleLowerCase('tr-TR')} ${template.name} önizlemesi`}
    style={[styles.phone, { width, height: width * 2.06 }]}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.screen}>
      <View style={styles.status}>
        <Txt allowFontScaling={false} style={styles.time}>09:41</Txt>
        <View style={styles.camera} />
        <View style={styles.indicators}><Wifi size={11} color="#34413A" /><BatteryFull size={14} color="#34413A" /></View>
      </View>
      <SizedWidgetPreview template={template} size={size} width={widgetWidth} date={date} events={events} />
      <View style={styles.apps}>
        {[Phone, Mail, Camera, Music2].map((Icon, index) => <View key={index}
          style={[styles.tile, { width: tileWidth, height: tileWidth }]}>
          <Icon size={tileWidth * 0.47} strokeWidth={2} color="#43584A" />
        </View>)}
      </View>
      <View style={styles.home} />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  phone: { padding: 4, backgroundColor: '#303831', borderWidth: 1, borderColor: '#69736B', borderRadius: 32 },
  screen: { flex: 1, borderRadius: 27, backgroundColor: '#D8E2D7', paddingHorizontal: 11, paddingTop: 7, overflow: 'hidden' },
  status: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, height: 22 },
  time: { fontFamily: type.bold, fontSize: 10, lineHeight: 14, color: '#34413A' },
  camera: { position: 'absolute', alignSelf: 'center', left: '48%', width: 8, height: 8, borderRadius: 4, backgroundColor: '#303831' },
  indicators: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  apps: { flexDirection: 'row', justifyContent: 'space-between', gap: space.sm, marginTop: 'auto',
    backgroundColor: '#F8FAF5A0', paddingVertical: space.sm, borderRadius: 14 },
  tile: { alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#F8FAF5' },
  home: { width: '32%', height: 3, borderRadius: 3, backgroundColor: '#435147', alignSelf: 'center', marginVertical: 8 },
});
