import { useId, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Header, IconButton, Txt } from '@/shared/ui';
import { space, type } from '@/shared/theme';
import { getCrop, type CalendarPhoto } from '@/features/calendar/photo/CalendarPhotoContext';
import { dateKey, fromKey, monthLabel, weekDays } from '@/features/calendar/utils/date';
import { headerPhotoRatio, photoRect } from './crop';

export function CalendarPhotoHeader({ photo, onAdd, preview, title = 'Takvim', selected = dateKey(new Date()), onSelect }: {
  photo: CalendarPhoto | null; onAdd?: () => void; preview?: boolean; title?: string; selected?: string; onSelect?: (day: string) => void;
}) {
  const gradientId = 'photo-' + useId().replace(/[^a-zA-Z0-9-]/g, '');
  const [frameWidth, setFrameWidth] = useState(0);
  const [failedJpeg, setFailedJpeg] = useState<string>();
  if (!photo || photo.jpeg === failedJpeg) {
    return <Header title={title} subtitle="ZAMANINA İYİ GELİR."
      right={onAdd && <IconButton icon={Plus} label="Yeni etkinlik oluştur" onPress={onAdd} filled />} />;
  }
  const crop = getCrop(photo);
  const rect = photoRect(photo, frameWidth, crop);
  const alignRight = rect.width > frameWidth + 1 && crop.x < 0.35;
  return <View style={styles.frame} onLayout={event => setFrameWidth(event.nativeEvent.layout.width)}>
    {frameWidth > 0 && <Image
      accessible={false}
      source={{ uri: `data:image/jpeg;base64,${photo.jpeg}` }}
      onError={() => setFailedJpeg(photo.jpeg)}
      style={{ position: 'absolute', ...rect }}
    />}
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#15191B" stopOpacity={0.85} />
            <Stop offset="48%" stopColor="#15191B" stopOpacity={0.08} />
            <Stop offset="64%" stopColor="#15191B" stopOpacity={0.70} />
            <Stop offset="100%" stopColor="#15191B" stopOpacity={0.91} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>
    </View>
    <View style={styles.caption}>
      <Txt maxFontSizeMultiplier={1.35} accessibilityRole={preview ? undefined : 'header'} style={[styles.title, alignRight && styles.titleRight]}>
        {monthLabel(fromKey(selected))}
      </Txt>
      {onAdd ? <Pressable accessibilityRole="button" accessibilityLabel="Yeni etkinlik oluştur" onPress={onAdd}
        style={({ pressed }) => [styles.add, pressed && styles.pressed]}><Plus size={23} strokeWidth={2.3} color="#fff" /></Pressable>
        : preview && <View aria-hidden style={styles.add}><Plus size={23} strokeWidth={2.3} color="#fff" /></View>}
    </View>
    <View style={styles.week}>
      {weekDays(selected).map(key => {
        const day = fromKey(key);
        const active = key === selected;
        const dayStyle = [styles.day, active && styles.selectedDay];
        const content = <>
          <Txt maxFontSizeMultiplier={1.25} style={[styles.weekday, active && styles.selectedInk]}>
            {day.toLocaleDateString('tr-TR', { weekday: 'short' }).slice(0, 3)}
          </Txt>
          <Txt maxFontSizeMultiplier={1.3} style={[styles.number, active && styles.selectedInk]}>{day.getDate()}</Txt>
        </>;
        return onSelect ? <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: active }}
          accessibilityLabel={day.toLocaleDateString('tr-TR', { dateStyle: 'full' })}
          onPress={() => onSelect(key)} style={({ pressed }) => [...dayStyle, pressed && styles.pressed]}>{content}</Pressable>
          : <View key={key} style={dayStyle}>{content}</View>;
      })}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: headerPhotoRatio, borderRadius: 24, overflow: 'hidden', backgroundColor: '#2C3330',
    padding: space.sm, justifyContent: 'space-between', marginBottom: space.xl },
  caption: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingLeft: space.sm },
  title: { flex: 1, color: '#FFFFFF', fontFamily: type.editorial, fontSize: 28, lineHeight: 36, textTransform: 'capitalize',
    textShadowColor: '#111618', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5 },
  titleRight: { textAlign: 'right' },
  week: { flexDirection: 'row', padding: 3 },
  day: { flex: 1, minWidth: 0, minHeight: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  weekday: { color: '#FFFFFF', fontSize: 10, lineHeight: 14, backgroundColor: 'transparent' },
  number: { color: '#FFFFFF', fontFamily: type.bold, fontSize: 15, lineHeight: 20 },
  selectedDay: { backgroundColor: '#FFFFFF' },
  selectedInk: { color: '#222824' },
  pressed: { opacity: 0.75 },
  add: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: '#FFFFFF88',
    backgroundColor: '#15191B7A', alignItems: 'center', justifyContent: 'center' },
});
