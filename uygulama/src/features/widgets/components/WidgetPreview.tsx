import React from 'react';
import { StyleSheet, Text, View, type TextStyle } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { WidgetTemplate } from '@/features/widgets/types';
import { type } from '@/shared/theme';
import { monthLabel, monthDays } from '@/features/calendar/utils/date';
import { CollectionLayouts } from '@/features/widgets/components/CollectionLayouts';
import { DateCollectionLayouts, hasDateCollectionLayout } from '@/features/widgets/components/DateCollectionLayouts';
import { ReferenceLayouts, showsEvents } from '@/features/widgets/components/ReferenceLayouts';
import { CalendarEvent } from '@/features/calendar/types';
import { StudioWidgetPreview, hasStudioLayout } from '@/features/widgets/components/StudioWidgetPreview';

type ArtworkProps = { template: WidgetTemplate; width: number; height: number; date: Date; events?: readonly CalendarEvent[] };
type PreviewProps = { template: WidgetTemplate; width?: number; height?: number; date?: Date; events?: readonly CalendarEvent[] };

export function WidgetPreview({ template, width = 160, height = 168, date = new Date(), events }: PreviewProps) {
  if (hasStudioLayout(template.style)) return <StudioWidgetPreview template={template} width={width} height={height} date={date} events={events} />;
  const scale = Math.min(width, height) / 200;
  const canvasWidth = width / scale;
  const canvasHeight = height / scale;
  return <View accessible accessibilityRole="image"
    accessibilityLabel={`${template.name}, ${date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}`}
    style={[styles.frame, { width, height, backgroundColor: template.background, borderRadius: 19 * scale }]}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{
      position: 'absolute', width: canvasWidth, height: canvasHeight, padding: 16,
      left: (width - canvasWidth) / 2, top: (height - canvasHeight) / 2, transform: [{ scale }],
    }}>
      <WidgetArtwork template={template} width={canvasWidth} height={canvasHeight} date={date} events={events} />
    </View>
  </View>;
}

function WidgetArtwork({ template: w, width, height, date, events }: ArtworkProps) {
  const wide = width >= 300;
  const day = String(date.getDate()).padStart(2, '0');
  const month = monthLabel(date);
  const weekday = date.toLocaleDateString('tr-TR', { weekday: 'long' });
  const label = (text: string, size = 10, extra: TextStyle = {}) => <Text allowFontScaling={false} style={{
    color: w.foreground, fontFamily: type.medium, fontSize: size, lineHeight: Math.ceil(size * 1.2), includeFontPadding: false, ...extra,
  }}>{text}</Text>;
  const number = (extra: TextStyle = {}) => label(day, 65, { fontFamily: type.editorial, lineHeight: 76, letterSpacing: -3, ...extra });

  if (showsEvents(w.style) || w.style === 'weekArc') return <ReferenceLayouts template={w} date={date} width={width} height={height} events={events} />;
  if (hasDateCollectionLayout(w.style)) return <DateCollectionLayouts template={w} date={date} width={width} height={height} />;
  if (w.style === 'flip' || w.style === 'week' || w.style === 'landscape' || w.style === 'swiss') {
    return <CollectionLayouts template={w} date={date} width={width} height={height} />;
  }
  if (w.style === 'quiet' || w.style === 'midnight') {
    const days = monthDays(date);
    const cells = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pa', ...days.map(item => item ? String(item.getDate()) : '')];
    const rows = Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, (index + 1) * 7));
    return <View style={[styles.fill, wide && { flexDirection: 'row', alignItems: 'center', gap: 18 }]}>
      <View style={[styles.between, wide && { width: '30%', alignItems: 'flex-start', flexDirection: 'column', gap: 6 }]}>
        {label(month, wide ? 27 : 16, { fontFamily: type.editorial })}
        {label(String(date.getFullYear()), wide ? 12 : 10, { opacity: 0.76 })}
      </View>
      <View style={[styles.fill, { justifyContent: 'center' }, wide ? { paddingLeft: 16, borderLeftWidth: 1, borderColor: w.accent }
        : w.style === 'midnight' && { marginTop: 8, borderTopWidth: 1, borderColor: w.accent }]}>
        {rows.map((row, rowIndex) => <View key={rowIndex} style={styles.between}>
          {row.map((value, index) => {
            const today = rowIndex > 0 && value === String(date.getDate());
            return <View key={index} style={{ flex: 1, height: 19, alignItems: 'center', justifyContent: 'center' }}>
              {label(value, 11, { color: today ? w.background : w.foreground, backgroundColor: today ? w.foreground : 'transparent',
                borderRadius: 12, minWidth: 18, textAlign: 'center', opacity: rowIndex === 0 ? 0.7 : 1 })}
            </View>;
          })}
        </View>)}
      </View>
    </View>;
  }
  return <>
    {w.style === 'bloom' && <><View style={[styles.flower, { backgroundColor: w.accent, right: -25, top: 14, transform: [{ rotate: '-25deg' }] }]} /><View style={[styles.flower, { backgroundColor: w.accent, right: -25, top: 14, transform: [{ rotate: '45deg' }] }]} />{label(month.toLocaleUpperCase('tr-TR'), 10, { letterSpacing: 2 })}<View style={{ flex: 1, justifyContent: 'flex-end' }}>{number()}{label(weekday, 12)}</View></>}
    {w.style === 'ticket' && <><View style={[styles.between, { borderBottomWidth: 1, borderStyle: 'dashed', borderColor: w.foreground, paddingBottom: 8 }]}>{label('ONE DAY PASS', 8, { fontFamily: type.mono })}{label('№ 016', 8)}</View><View style={[styles.between, { flex: 1 }]}>{number({ fontFamily: type.bold })}<View>{label(month.toLocaleUpperCase('tr-TR'), 12, { fontFamily: type.mono })}{label(String(date.getFullYear()), 12)}</View></View><View style={{ flexDirection: 'row', gap: 3 }}>{Array.from({ length: 32 }, (_, i) => <View key={i} style={{ flex: i % 3 === 0 ? 2 : 1, height: 17, backgroundColor: w.foreground, opacity: 0.8 }} />)}</View><View style={[styles.notch, { left: -7 }]} /><View style={[styles.notch, { right: -7 }]} /></>}
    {w.style === 'botanical' && <><Svg width="100%" height="100%" style={StyleSheet.absoluteFill}><Path d={`M ${width * .7} ${height + 10} Q ${width * .55} ${height * .5} ${width * .9} 0`} stroke={w.accent} strokeWidth="2" fill="none" />{[0, 1, 2, 3, 4].map(i => <Ellipse key={i} cx={width * (.7 + (i % 2 ? .1 : -.07))} cy={height * (.2 + i * .16)} rx={width * .16} ry={height * .065} transform={`rotate(${i % 2 ? -40 : 35} ${width * .7} ${height * (.2 + i * .16)})`} fill={w.accent} opacity={.5} />)}</Svg>{label('yavaşla.', 13, { fontFamily: type.editorial, fontStyle: 'italic' })}<View style={{ flex: 1, justifyContent: 'flex-end' }}>{number()}{label(`${month} / ${weekday}`, 9)}</View></>}
    {w.style === 'editorial' && <><View style={[styles.between, { borderBottomWidth: 2, borderColor: w.foreground, paddingBottom: 7 }]}>{label('THE DAILY', 15, { fontFamily: type.editorial })}{label('VOL. 11', 9)}</View><View style={[styles.fill, { justifyContent: 'center' }, wide && styles.between]}>{number({ fontSize: 76, lineHeight: 85 })}{wide && label(weekday, 24, { fontFamily: type.editorial })}</View><View style={styles.between}>{label(month.toLocaleUpperCase('tr-TR'), 10, { letterSpacing: 1 })}{label('a fresh start.', 9, { fontStyle: 'italic', color: w.accent })}</View></>}
    {w.style === 'mono' && <View style={styles.fill}><View style={styles.between}>{label(weekday.slice(0, 3).toLocaleUpperCase('tr-TR'), 11, { fontFamily: type.bold })}<View style={{ width: 10, height: 10, backgroundColor: w.foreground, borderRadius: 5 }} /></View><View style={[styles.fill, { justifyContent: 'center' }, wide && { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>{number({ fontFamily: type.bold, fontSize: 78, lineHeight: 88, letterSpacing: -6 })}{wide && label(month, 32, { fontFamily: type.bold })}</View>{label(wide ? String(date.getFullYear()) : `${String(date.getMonth() + 1).padStart(2, '0')} — ${date.getFullYear()}`, 10, { fontFamily: type.mono })}</View>}
    {w.style === 'sunrise' && <><View style={{ position: 'absolute', width: height * .8, height: height * .8, backgroundColor: w.accent, borderRadius: height, left: wide ? width * .55 : width * .1, top: height * .4, opacity: .45 }} /><View style={[styles.fill, { alignItems: wide ? 'flex-start' : 'center', justifyContent: 'center' }]}>{label('YENİ BİR GÜN', 9, { letterSpacing: 3 })}{number()}{label(month, 14)}</View><View style={{ height: 1, backgroundColor: w.foreground, opacity: .2 }} /></>}
    {w.style === 'orbit' && <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><View style={{ position: 'absolute', width: height * .8, height: height * .8, borderRadius: height, borderWidth: 1, borderColor: w.accent, opacity: .4 }} /><View style={{ position: 'absolute', top: 3, width: 9, height: 9, borderRadius: 5, backgroundColor: w.accent }} />{label(month.toLocaleUpperCase('tr-TR'), 10, { letterSpacing: 3 })}{number({ fontSize: 51, lineHeight: 62 })}{label(weekday, 12)}</View>}
    {w.style === 'paper' && <>{Array.from({ length: 8 }, (_, i) => <View key={i} style={{ position: 'absolute', top: 24 + i * 21, left: 0, right: 0, height: 1, backgroundColor: w.accent, opacity: .16 }} />)}<View style={{ borderLeftWidth: 1, borderColor: '#C2A594', paddingLeft: 12, flex: 1 }}>{label('DATE / ARCHIVE', 8, { fontFamily: type.mono })}{number({ fontStyle: 'italic' })}{label(month, 14, { fontFamily: type.editorial, fontStyle: 'italic' })}{label('make a little time.', 8, { marginTop: 8, fontFamily: type.mono })}</View></>}
    {w.style === 'terrazzo' && <><View style={{ position: 'absolute', right: -5, top: 6, width: width * .45, height: height * .6, borderTopLeftRadius: 90, borderBottomLeftRadius: 35, borderBottomRightRadius: 80, backgroundColor: w.accent, transform: [{ rotate: '20deg' }] }} /><View style={{ position: 'absolute', left: -15, bottom: -20, width: 90, height: 70, borderRadius: 40, backgroundColor: '#D6B7A1' }} /><View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>{label(weekday, 10)}{number()}{label(month.toLocaleUpperCase('tr-TR'), 9, { letterSpacing: 3 })}</View></>}
  </>;
}
const styles = StyleSheet.create({ frame: { overflow: 'hidden' }, fill: { flex: 1 }, between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, flower: { position: 'absolute', width: 100, height: 55, borderRadius: 45, opacity: .4 }, notch: { position: 'absolute', width: 14, height: 14, borderRadius: 7, top: '45%', backgroundColor: '#F8F7F3' } });
