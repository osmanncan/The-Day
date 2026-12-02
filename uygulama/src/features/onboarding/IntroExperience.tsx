import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { IntroArtwork } from '@/features/onboarding/IntroArtwork';
import { Txt } from '@/shared/ui';
import { space, type } from '@/shared/theme';

const scenes = [
  { title: 'Gününde sana da yer var.', body: 'Bir kahve molası, akşam için bir plan. Gününü açtığında ikisi de yerli yerinde.', background: '#1C2624', stage: '#303F35', ink: '#F9EBD2', actionText: '#233128', dark: true },
  { title: 'Aynı gün, başka bir his.', body: 'O perşembe, sade bir takvimde de güzel. Lila bir widget’ta bambaşka duruyor.', background: '#F4EDF5', stage: '#E7D8EB', ink: '#49344F', actionText: '#FFFFFF', dark: false },
  { title: 'Bu renk burada kalsın.', body: 'Sevdiğin renk tüm takvime eşlik etsin. Widget değişse de istersen aynı kalsın.', background: '#EFE6F5', stage: '#DCCCE9', ink: '#4C355C', actionText: '#FFFFFF', dark: false },
  { title: 'Takviminde kendi fotoğrafın.', body: 'Sevdiğin bir kareyi takvimine yerleştir. Hangi günü planladığın fotoğrafın üzerinde görünsün.', label: 'Premium', background: '#E7EEE6', stage: '#A7B6A5', ink: '#204439', actionText: '#FFFFFF', dark: false },
  { title: 'İlk sayfa senin.', body: 'Belki küçük bir mola. Belki haftalardır beklediğin o plan. Nereden başlayacağına sen karar ver.', background: '#242333', stage: '#39334C', ink: '#F3E9DA', actionText: '#2C2438', dark: true },
];

export function IntroExperience({ onFinish, replay = false }: { onFinish: () => void; replay?: boolean }) {
  const { width: windowWidth } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const width = measuredWidth || windowWidth;
  const [page, setPage] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(true);
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const [offset] = useState(() => new Animated.Value(0));
  const [arrival] = useState(() => new Animated.Value(0));
  const current = useRef(0);
  const target = useRef<number | null>(null);
  const finished = useRef(false);
  const last = scenes.length - 1;
  const scene = scenes[page];

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const animation = Animated.timing(arrival, {
      toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [arrival, reduceMotion]);

  useEffect(() => {
    target.current = null;
    offset.setValue(current.current * width);
    pager.current?.scrollTo({ x: current.current * width, animated: false });
  }, [offset, width]);

  const select = (index: number) => {
    current.current = index;
    setPage(index);
  };
  const go = (index: number) => {
    target.current = index;
    select(index);
    pager.current?.scrollTo({ x: index * width, animated: !reduceMotion });
  };
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onFinish();
  };
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = event.nativeEvent.contentOffset.x;
    offset.setValue(x);
    const index = Math.min(last, Math.max(0, Math.round(x / width)));
    if (target.current !== null && target.current !== index) return;
    target.current = null;
    if (index !== current.current) select(index);
  };

  return <SafeAreaView style={[styles.safe, { backgroundColor: scene.background }]}>
    <StatusBar style={scene.dark ? 'light' : 'dark'} />
    <View style={styles.navigation}>
      <View style={styles.progress} accessibilityRole="progressbar" accessibilityLabel="Tanıtım ilerlemesi"
        aria-valuemin={1} aria-valuemax={scenes.length} aria-valuenow={page + 1}
        accessibilityValue={{ min: 1, max: scenes.length, now: page + 1, text: `${page + 1} / ${scenes.length}` }}>
        {scenes.map((item, index) => <View key={item.title} style={[styles.segment, { backgroundColor: scene.ink, opacity: index <= page ? 1 : 0.18 }]} />)}
      </View>
      <Pressable accessibilityRole="button" onPress={finish} style={styles.skip}><Txt style={[styles.actionText, { color: scene.ink }]}>Atla</Txt></Pressable>
    </View>
    <View style={styles.flex} onLayout={event => setMeasuredWidth(event.nativeEvent.layout.width)}>
      <ScrollView ref={pager} horizontal pagingEnabled bounces={false} showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16} onScroll={onScroll} onScrollBeginDrag={() => { target.current = null; }}>
        {scenes.map((item, index) => {
          const range = [(index - 1) * width, index * width, (index + 1) * width];
          return <ScrollView key={item.title} style={{ width, backgroundColor: item.background }} contentContainerStyle={styles.scene}
            nestedScrollEnabled showsVerticalScrollIndicator={false} aria-hidden={index !== page}
            accessibilityElementsHidden={index !== page} importantForAccessibility={index === page ? 'auto' : 'no-hide-descendants'}>
            <Animated.View style={reduceMotion ? undefined : {
              opacity: Animated.multiply(
                offset.interpolate({ inputRange: range, outputRange: [0.45, 1, 0.45], extrapolate: 'clamp' }),
                index === 0 ? arrival.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] }) : 1,
              ),
              transform: [
                { translateX: offset.interpolate({ inputRange: range, outputRange: [28, 0, -28], extrapolate: 'clamp' }) },
                { scale: offset.interpolate({ inputRange: range, outputRange: [0.92, 1, 0.92], extrapolate: 'clamp' }) },
              ],
            }}>
              <IntroArtwork scene={index} width={Math.min(width - 48, 380)} colors={item} />
            </Animated.View>
            <Animated.View style={[styles.copy, reduceMotion ? undefined : {
              opacity: offset.interpolate({ inputRange: range, outputRange: [0.35, 1, 0.35], extrapolate: 'clamp' }),
              transform: [{ translateY: Animated.add(
                offset.interpolate({ inputRange: range, outputRange: [14, 0, 14], extrapolate: 'clamp' }),
                index === 0 ? arrival.interpolate({ inputRange: [0, 1], outputRange: [15, 0] }) : 0,
              ) }],
            }]}>
              {item.label && <Txt style={[styles.badge, { color: item.ink, borderColor: item.ink }]}>{item.label}</Txt>}
              <Txt accessibilityRole="header" style={[styles.title, { color: item.ink }]}>{item.title}</Txt>
              <Txt style={[styles.body, { color: item.ink }]}>{item.body}</Txt>
            </Animated.View>
          </ScrollView>;
        })}
      </ScrollView>
    </View>
    <View style={styles.footer}>
      {page > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Önceki sahne" onPress={() => go(page - 1)}
        style={[styles.back, { borderColor: scene.ink }]}>
        <ArrowLeft size={22} strokeWidth={2.3} color={scene.ink} />
      </Pressable>}
      <Pressable accessibilityRole="button" onPress={page === last ? finish : () => go(page + 1)}
        style={({ pressed }) => [styles.next, { backgroundColor: scene.ink, opacity: pressed ? 0.78 : 1 }]}>
        <Txt style={[styles.actionText, { color: scene.actionText }]}>{page === last ? (replay ? 'Bitti' : 'Başla') : 'İleri'}</Txt>
        {page === last ? <Check size={22} strokeWidth={2.3} color={scene.actionText} /> : <ArrowRight size={22} strokeWidth={2.3} color={scene.actionText} />}
      </Pressable>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  navigation: { flexDirection: 'row', alignItems: 'center', gap: space.lg, paddingHorizontal: space.xl, paddingVertical: space.sm },
  progress: { flex: 1, flexDirection: 'row', gap: 5 },
  segment: { flex: 1, height: 4, borderRadius: 3 },
  skip: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center' },
  scene: { flexGrow: 1, justifyContent: 'center', paddingVertical: space.md, paddingHorizontal: space.xl, gap: space.xl },
  copy: { width: '100%', maxWidth: 380, alignSelf: 'center', gap: space.sm },
  title: { fontFamily: type.editorial, fontSize: 39, lineHeight: 47, letterSpacing: -1.4 },
  body: { fontSize: 16, lineHeight: 25, opacity: 0.93 },
  badge: { alignSelf: 'flex-start', fontFamily: type.bold, fontSize: 12, borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.xl, paddingTop: space.md,
    width: '100%', maxWidth: 428, alignSelf: 'center' },
  back: { width: 54, height: 54, borderWidth: 1, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  next: { minHeight: 54, flex: 1, paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  actionText: { fontFamily: type.bold, fontSize: 15 },
});
