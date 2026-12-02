import { Image, StyleSheet, View } from 'react-native';
import { Clock3, Coffee, LockKeyhole, Moon } from 'lucide-react-native';
import { Txt } from '@/shared/ui';
import { WidgetThumbnail } from '@/features/widgets/components/WidgetThumbnail';
import { widgets } from '@/features/widgets/data/templates';
import { space, type } from '@/shared/theme';
import samplePhoto from '../../../assets/onboarding-calendar-photo.jpg';

const sampleDate = new Date(2026, 10, 19);
const examples = widgets.filter(widget => ['lila', 'gece', 'sade'].includes(widget.id));
const palettes = [
  { background: '#E8EDE4', accent: '#4F654D', name: 'Adaçayı' },
  { background: '#F0E6DB', accent: '#774E39', name: 'Toprak' },
];

export function IntroArtwork({ scene, width, colors }: {
  scene: number; width: number; colors: { background: string; stage: string; ink: string };
}) {
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    style={[styles.stage, { width, height: Math.min(width * 0.84, 300), backgroundColor: colors.stage }]}>
    {scene === 0 && <>
      <View style={[styles.halo, { width: width * 0.72, height: width * 0.72 }]} />
      <View style={[styles.halo, styles.innerHalo, { width: width * 0.5, height: width * 0.5 }]} />
      <View style={styles.opening}>
        <Txt allowFontScaling={false} style={styles.dateLabel}>PERŞEMBE / KASIM</Txt>
        <Txt allowFontScaling={false} style={[styles.dateNumber, { fontSize: width * 0.31, lineHeight: width * 0.34 }]}>19</Txt>
        <View style={styles.coffee}>
          <Coffee size={16} strokeWidth={2} color="#435449" />
          <Txt allowFontScaling={false} style={styles.coffeeText}>09:00 · Kahve molası</Txt>
        </View>
      </View>
    </>}
    {scene === 1 && <View style={styles.designStack}>
      {examples.map((widget, index) => <View key={widget.id} style={{
        position: 'absolute', left: (index - 1) * width * 0.23,
        transform: [{ translateY: index === 1 ? -10 : 13 }, { rotate: `${(index - 1) * 12}deg` }],
        zIndex: index === 1 ? 2 : 1,
      }}><WidgetThumbnail template={widget} date={sampleDate} width={width * 0.42} /></View>)}
    </View>}
    {scene === 2 && <View style={styles.paletteCard}>
      <View style={styles.paletteHeader}>
        <View>
          <Txt allowFontScaling={false} style={[styles.paletteDate, { color: colors.ink }]}>19 Kasım</Txt>
          <Txt allowFontScaling={false} style={[styles.paletteDay, { color: colors.ink }]}>Perşembe</Txt>
        </View>
        <View style={[styles.lock, { backgroundColor: colors.stage }]}><LockKeyhole size={19} strokeWidth={2.1} color={colors.ink} /></View>
      </View>
      <View style={styles.samples}>
        {[{ name: 'Lila', background: colors.background, accent: colors.ink }, ...palettes].map(({ background, accent, name }, index) => <View key={name}
          style={[styles.sample, { backgroundColor: background, borderColor: index === 0 ? accent : 'transparent' }]}>
          <View style={[styles.dot, { backgroundColor: accent }]} />
          <Txt allowFontScaling={false} style={styles.sampleName}>{name}</Txt>
        </View>)}
      </View>
    </View>}
    {scene === 3 && <View style={[styles.photo, { height: width * 0.62 }]}>
      <Image source={samplePhoto} style={styles.photoImage} resizeMode="cover" />
      <View style={styles.photoShade} />
      <View style={styles.photoText}>
        <Txt allowFontScaling={false} style={styles.photoMonth}>Kasım 2026</Txt>
        <View style={styles.photoWeek}>
          {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((day, index) => <View key={day}
            style={[styles.photoDay, index === 3 && styles.photoToday]}>
            <Txt allowFontScaling={false} style={[styles.photoLabel, index === 3 && styles.selectedPhotoText]}>{day}</Txt>
            <Txt allowFontScaling={false} style={[styles.photoNumber, index === 3 && styles.selectedPhotoText]}>{16 + index}</Txt>
          </View>)}
        </View>
      </View>
    </View>}
    {scene === 4 && <View style={styles.paperShell}>
      <View style={styles.paperBehind} />
      <View style={styles.paper}>
        <View style={styles.paperHeading}>
          <Txt allowFontScaling={false} style={styles.paperDate}>19 Kasım</Txt>
          <Txt allowFontScaling={false} style={styles.paperDay}>Perşembe</Txt>
        </View>
        <View style={styles.paperEvent}>
          <Clock3 size={16} color="#5C496F" />
          <Txt allowFontScaling={false} style={styles.paperEventText}>09:00 · Kahve molası</Txt>
        </View>
        <View style={styles.paperEvent}>
          <Moon size={16} color="#5C496F" />
          <Txt allowFontScaling={false} style={styles.paperEventText}>19:00 · Kendime zaman</Txt>
        </View>
      </View>
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  stage: { alignSelf: 'center', justifyContent: 'center', alignItems: 'center', borderRadius: 26, overflow: 'hidden' },
  halo: { position: 'absolute', borderRadius: 300, borderWidth: 1, borderColor: '#C3AF7E66', right: '-3%', top: '-22%', backgroundColor: '#6A6A424D' },
  innerHalo: { right: '8%', top: '-12%', backgroundColor: '#8A7F4A35' },
  opening: { width: '100%', paddingHorizontal: space.xl, gap: space.xs, alignItems: 'flex-start' },
  dateLabel: { fontFamily: type.bold, fontSize: 10, letterSpacing: 2.4, color: '#F0D9AB' },
  dateNumber: { fontFamily: type.editorial, letterSpacing: -5, color: '#F9EBD2' },
  coffee: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: '#F4E9D4', paddingHorizontal: space.md, paddingVertical: 6, borderRadius: 20 },
  coffeeText: { fontSize: 12, color: '#3A493D', fontFamily: type.bold },
  designStack: { width: '42%', height: '50%', justifyContent: 'center' },
  paletteCard: { width: '88%', backgroundColor: '#FAF6FC', borderRadius: 18, padding: space.md, gap: space.lg },
  paletteHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  paletteDate: { fontFamily: type.editorial, fontSize: 24, lineHeight: 30 },
  paletteDay: { fontSize: 12 },
  lock: { width: 37, height: 37, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  samples: { flexDirection: 'row', gap: space.xs },
  sample: { flex: 1, borderWidth: 1, borderRadius: 10, paddingVertical: 6, alignItems: 'center', gap: 2 },
  dot: { width: 16, height: 16, borderRadius: 8 },
  sampleName: { fontSize: 10, lineHeight: 15, color: '#473C43' },
  photo: { width: '88%', borderRadius: 18, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: '#263E3B' },
  photoImage: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  photoShade: { ...StyleSheet.absoluteFill, backgroundColor: '#10272173' },
  photoText: { paddingHorizontal: 12, paddingBottom: 12, gap: 8 },
  photoMonth: { fontFamily: type.editorial, fontSize: 22, color: '#FFFBED' },
  photoWeek: { flexDirection: 'row', padding: 4, backgroundColor: '#102721D9', borderRadius: 12 },
  photoDay: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 4, borderRadius: 8 },
  photoToday: { backgroundColor: '#E9E9D3' },
  photoLabel: { color: '#FFF9E6', fontSize: 9 },
  photoNumber: { color: '#FFF9E6', fontFamily: type.bold, fontSize: 13 },
  selectedPhotoText: { color: '#183429' },
  paperShell: { width: '79%' },
  paperBehind: { ...StyleSheet.absoluteFill, borderRadius: 16, backgroundColor: '#A999C0', transform: [{ rotate: '8deg' }, { translateX: 6 }] },
  paper: { borderRadius: 16, backgroundColor: '#F4EDDD', padding: space.md, gap: space.sm, transform: [{ rotate: '-4deg' }] },
  paperHeading: { borderBottomWidth: 1, borderColor: '#B8A898', paddingBottom: space.sm },
  paperDate: { fontFamily: type.editorial, fontSize: 25, lineHeight: 30, color: '#312742' },
  paperDay: { fontSize: 12, color: '#584D63' },
  paperEvent: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  paperEventText: { color: '#382E43', fontSize: 12, fontFamily: type.medium },
});
