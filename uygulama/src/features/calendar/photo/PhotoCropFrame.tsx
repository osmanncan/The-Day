import { useRef, useState } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { Button, Chip, Txt } from '@/shared/ui';
import { space } from '@/shared/theme';
import { getCrop, type CalendarPhoto } from './CalendarPhotoContext';
import { centeredCrop, clamp, headerPhotoRatio, photoRect, type Crop } from './crop';

export function PhotoCropFrame({ photo, onChange, onDragChange }: {
  photo: CalendarPhoto; onChange: (crop: Crop) => void; onDragChange: (dragging: boolean) => void;
}) {
  const [width, setWidth] = useState(0);
  const crop = getCrop(photo);
  const rect = photoRect(photo, width, crop);
  const horizontal = rect.width - width;
  const vertical = rect.height - width / headerPhotoRatio;
  const origin = useRef({ crop, x: 0, y: 0 });

  return <View style={styles.group}>
    <Txt accessibilityRole="header" style={styles.title}>Fotoğrafı çerçeveye yerleştir</Txt>
    <Txt>Çerçevenin içi başlıkta görünecek. Fotoğrafı sürükle veya aşağıdaki kontrolleri kullan.</Txt>
    <View style={styles.frame} onLayout={event => setWidth(event.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={({ nativeEvent }) => {
        origin.current = { crop, x: nativeEvent.pageX, y: nativeEvent.pageY };
        onDragChange(true);
      }}
      onResponderRelease={() => onDragChange(false)}
      onResponderTerminate={() => onDragChange(false)}
      onResponderMove={({ nativeEvent }) => {
        const gesture = origin.current;
        onChange({
          ...gesture.crop,
          x: horizontal > 0 ? clamp(gesture.crop.x - (nativeEvent.pageX - gesture.x) / horizontal) : 0.5,
          y: vertical > 0 ? clamp(gesture.crop.y - (nativeEvent.pageY - gesture.y) / vertical) : 0.5,
        });
      }}>
      {width > 0 && <Image accessible={false} pointerEvents="none" style={{ position: 'absolute', ...rect }}
        source={{ uri: `data:image/jpeg;base64,${photo.jpeg}` }} />}
      <View pointerEvents="none" style={styles.grid}>
        {[1, 2].map(line => <View key={line} style={[styles.vertical, { left: `${line * 100 / 3}%` }]} />)}
        {[1, 2].map(line => <View key={line} style={[styles.horizontal, { top: `${line * 100 / 3}%` }]} />)}
      </View>
    </View>
    <View style={styles.controls}>
      {[1, 1.5, 2, 2.5].map(zoom => <Chip key={zoom} title={`${String(zoom).replace('.', ',')}×`} active={crop.zoom === zoom}
        onPress={() => onChange({ ...crop, zoom })} />)}
    </View>
    <View style={styles.controls}>
      {horizontal > 1 && <>
        <Chip title="Sola kaydır" onPress={() => onChange({ ...crop, x: clamp(crop.x + 0.15) })} />
        <Chip title="Sağa kaydır" onPress={() => onChange({ ...crop, x: clamp(crop.x - 0.15) })} />
      </>}
      {vertical > 1 && <>
        <Chip title="Yukarı kaydır" onPress={() => onChange({ ...crop, y: clamp(crop.y + 0.15) })} />
        <Chip title="Aşağı kaydır" onPress={() => onChange({ ...crop, y: clamp(crop.y - 0.15) })} />
      </>}
    </View>
    <Button title="Konumu sıfırla" secondary onPress={() => onChange(centeredCrop)} />
  </View>;
}

const styles = StyleSheet.create({
  group: { gap: space.sm, marginVertical: space.md },
  title: { fontSize: 17, fontWeight: '700' },
  frame: { width: '100%', aspectRatio: headerPhotoRatio, backgroundColor: '#292A2F', borderRadius: 8, overflow: 'hidden',
    ...Platform.select({ web: { touchAction: 'none' } }) },
  grid: { ...StyleSheet.absoluteFill, borderWidth: 2, borderColor: '#D7CAE6', borderRadius: 8 },
  vertical: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: '#F1EBF4A8' },
  horizontal: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: '#F1EBF4A8' },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
