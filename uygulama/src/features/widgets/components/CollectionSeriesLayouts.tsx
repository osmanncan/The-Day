import { Fragment, type ReactNode } from 'react';
import type { TextStyle } from 'react-native';
import { dateKey, fromKey, monthLabel, weekDays } from '@/features/calendar/utils/date';
import { type } from '@/shared/theme';
import { seriesPalettes, type SeriesEntry, type SeriesFact, type SeriesFrame, type SeriesMotif } from '../data/collectionSeries';
import { centered, shifted, two, type GalleryCanvas } from './galleryCanvas';

type Fact = readonly [string, string];
type Mark = (x: number, y: number, width: number, height: number, shade?: string) => ReactNode;
const short = (date: Date) => date.getDate() + ' ' + monthLabel(date).slice(0, 3);
const compactDate = (date: Date) => two(date.getDate()) + '.' + two(date.getMonth() + 1);
const narrowCaptions: Record<SeriesFact, string> = {
  today: 'BUGÜN', weekday: 'GÜN', remaining: 'KALAN', year: 'YIL', tomorrow: 'YARIN',
  monthStart: 'İLK GÜN', monthEnd: 'SON GÜN', weekRange: 'HAFTA', nextMonth: 'SONRAKİ AY', monthLength: 'AYDA GÜN',
};
const rotate = (angle: number) => ({ transform: [{ rotate: angle + 'deg' }] });

function calendarFact(canvas: GalleryCanvas, fact: SeriesFact): Fact {
  const { date, day, month, weekday, year } = canvas;
  const end = new Date(year, date.getMonth() + 1, 0);
  switch (fact) {
    case 'today': return ['BUGÜN', weekday];
    case 'weekday': return ['HAFTANIN GÜNÜ', weekday];
    case 'remaining': return ['AYDA KALAN', (end.getDate() - day) + ' gün'];
    case 'year': return ['TAKVİM YILI', String(year)];
    case 'tomorrow': return ['YARIN', short(shifted(date, 1))];
    case 'monthStart': return ['AYIN İLK GÜNÜ', '1 ' + month];
    case 'monthEnd': return ['AYIN SON GÜNÜ', end.getDate() + ' ' + month];
    case 'weekRange': {
      const days = weekDays(dateKey(date));
      return ['BU HAFTA', compactDate(fromKey(days[0])) + '–' + compactDate(fromKey(days[6]))];
    }
    case 'nextMonth': return ['GELECEK AY', monthLabel(shifted(end, 1))];
    case 'monthLength': return ['AYIN UZUNLUĞU', end.getDate() + ' gün'];
  }
}

function drawMotif(canvas: GalleryCanvas, motif: SeriesMotif, x: number, y: number, w: number, h: number, ink: string, second: string) {
  const { block } = canvas;
  const unit = Math.min(w, h);
  const cx = x + w / 2;
  const cy = y + h / 2;
  const cells = (count: number, draw: (i: number) => ReactNode) =>
    Array.from({ length: count }, (_, i) => <Fragment key={i}>{draw(i)}</Fragment>);
  switch (motif) {
    case 'petals':
      return cells(6, i => {
        const angle = i * Math.PI / 3;
        return block(cx + Math.cos(angle) * unit * .23 - unit * .13, cy + Math.sin(angle) * unit * .23 - unit * .078,
          unit * .26, unit * .156, i % 2 ? ink : second, unit * .16, rotate(i * 60));
      });
    case 'ribs':
      return cells(7, i => block(x + w * (.12 + .11 * i), cy - h * (.12 + .04 * i), Math.max(2, w * .042),
        h * (.24 + .08 * i), i % 2 ? second : ink, 4));
    case 'checks':
      return cells(24, i => block(x + i % 6 * w / 6, y + Math.floor(i / 6) * h / 4,
        w / 6 - 1, h / 4 - 1, (i + Math.floor(i / 6)) % 2 ? second : ink, 1));
    case 'fan':
      return cells(6, i => block(cx - w * .37, cy - 2 + i * .6, w * .74, Math.max(2, h * .045),
        i % 2 ? second : ink, 3, rotate(-47 + i * 19)));
    case 'links':
      return cells(5, i => block(x + w * (.05 + i * .165), cy + (i % 2 ? 1 : -1) * h * .11 - unit * .155,
        unit * .31, unit * .31, 'transparent', unit, { borderWidth: Math.max(1, unit * .035), borderColor: i % 2 ? second : ink }));
    case 'rungs':
      return cells(5, i => block(x + i * w * .107, y + h * (.08 + i * .175),
        w * (.89 - i * .103), h * .102, i % 2 ? ink : second, 2));
    case 'pebbles':
      return cells(9, i => {
        const size = unit * [.11, .19, .13, .17, .23, .16, .14, .18, .12][i];
        return block(x + w * (.16 + i % 3 * .31) - size / 2, y + h * (.18 + Math.floor(i / 3) * .31) - size / 2,
          size, size * .79, i % 3 ? ink : second, size, rotate((i - 4) * 11));
      });
    case 'beams':
      return cells(6, i => block(x + w * (.11 + i * .14), y + h * (i % 2 ? .27 : .12),
        w * .075, h * (i % 2 ? .48 : .76), i % 2 ? second : ink, 1, rotate(16)));
    case 'gems':
      return cells(5, i => {
        const side = unit * (i === 2 ? .29 : .16);
        return block(x + w * (.13 + .185 * i) - side / 2, cy + h * (i % 2 ? .15 : -.06) - side / 2,
          side, side, i % 2 ? second : ink, 3, rotate(45));
      });
    case 'seams':
      return cells(12, i => block(x + w * (.08 + (i % 6) * .15), cy + (i < 6 ? -.17 : .17) * h,
        w * .077, Math.max(2, h * .039), i < 6 ? ink : second, 2, rotate(i % 2 ? -36 : 36)));
  }
}

export function seriesArtwork(canvas: GalleryCanvas, entry: SeriesEntry) {
  const [, , palette, frame, motif, fact] = entry;
  const { ink, block, day, month, span, wide, background, foreground, accent } = canvas;
  const deep = seriesPalettes[palette][4];
  const face = palette === 'e' || palette === 'n' || palette === 'p' ? type.editorial
    : palette === 'b' || palette === 'd' ? type.mono : type.bold;
  const [caption, value] = calendarFact(canvas, fact);
  const primary = fact === 'monthStart' || fact === 'monthEnd' || fact === 'tomorrow'
    ? two(day) : day + ' ' + month;
  const sized = (base: number, width: number, text: string) =>
    Math.min(base, width / Math.max(1, Array.from(text).length * .76));
  const title = (x: number, y: number, w: number, size: number, color = foreground, alignment: TextStyle = {}) =>
    ink(primary, x, y, w, sized(size, w, primary), { ...alignment, color, fontFamily: face });
  const detail = (x: number, y: number, w: number, color = foreground, alignment: TextStyle = {}) => {
    const label = w < 92 ? narrowCaptions[fact] : caption;
    return <>
      {ink(label, x, y, w, sized(10, w, label), { ...alignment, color, fontFamily: type.mono })}
      {ink(value, x, y + 17, w, sized(wide ? 18 : 15, w, value), { ...alignment, color, fontFamily: type.medium })}
    </>;
  };
  const mark: Mark = (x, y, w, h, shade = deep) => drawMotif(canvas, motif, x, y, w, h, shade, accent);
  const fill = span - 32;
  const half = span / 2;
  const panelInk = palette === 'd' ? foreground : background;
  const panel = palette === 'd' ? '#14202D' : foreground;
  const accentInk = palette === 'd' ? '#222C39' : foreground;

  const frames: Record<SeriesFrame, () => ReactNode> = {
    arch: () => <>
      {block(wide ? 22 : 29, 14, wide ? 174 : span - 58, wide ? 122 : 100, accent, 72)}
      {mark(wide ? 53 : 47, 29, wide ? 112 : span - 94, 77)}
      {title(wide ? 224 : 20, wide ? 45 : 118, wide ? span - 242 : span - 40, wide ? 54 : 26, foreground, centered)}
      {detail(wide ? 224 : 20, wide ? 110 : 151, wide ? span - 242 : span - 40, foreground, centered)}
    </>,
    ledger: () => <>
      {[31, 66, 100, 134, 170].map(y => <Fragment key={y}>{block(16, y, fill, 1, accent)}</Fragment>)}
      {block(38, 15, 2, 170, deep)}
      {title(48, 38, wide ? 188 : span - 65, wide ? 45 : 29)}
      {detail(48, 108, wide ? 158 : span - 65)}
      {mark(wide ? span - 165 : span - 53, wide ? 45 : 145, wide ? 148 : 34, wide ? 113 : 29)}
    </>,
    panorama: () => <>
      {block(0, wide ? 97 : 85, span, wide ? 103 : 115, panel)}
      {mark(12, wide ? 8 : 6, span - 24, wide ? 83 : 70)}
      {title(17, wide ? 119 : 102, wide ? half - 24 : fill, wide ? 42 : 32, panelInk)}
      {detail(wide ? half + 13 : 17, wide ? 124 : 150, wide ? half - 31 : fill, panelInk)}
    </>,
    centerpiece: () => <>
      {block(16, 16, fill, 168, 'transparent', 14, { borderColor: accent, borderWidth: 2 })}
      {mark(24, 21, span - 48, 33)}
      {mark(24, 148, span - 48, 33)}
      {block(wide ? 110 : 24, 55, wide ? span - 220 : span - 48, 91, background, 7)}
      {title(wide ? 117 : 31, 62, wide ? span - 234 : span - 62, 30, foreground, centered)}
      {detail(wide ? 117 : 31, 103, wide ? span - 234 : span - 62, foreground, centered)}
    </>,
    column: () => <>
      {block(span - (wide ? 127 : 56), 0, wide ? 127 : 56, 200, accent)}
      {mark(span - (wide ? 122 : 52), 14, wide ? 115 : 49, 170)}
      {title(14, 32, span - (wide ? 157 : 80), wide ? 59 : 31)}
      {block(14, 104, span - (wide ? 165 : 83), 2, deep)}
      {detail(14, 126, span - (wide ? 155 : 76))}
    </>,
    matrix: () => <>
      {block(12, 14, span - 24, 173, accent, 7)}
      {block(18, 20, wide ? half - 26 : span - 36, wide ? 161 : 56, background, 6)}
      {block(wide ? half : 18, wide ? 20 : 84, wide ? half - 18 : half - 20, wide ? 76 : 97, panel, 6)}
      {block(wide ? half : half + 3, wide ? 104 : 84, wide ? half - 18 : half - 21, wide ? 77 : 97, background, 6)}
      {title(26, wide ? 79 : 33, wide ? half - 42 : span - 52, wide ? 46 : 34)}
      {detail(wide ? half + 9 : 23, wide ? 42 : 111, wide ? half - 36 : half - 30, panelInk)}
      {mark(wide ? half + 8 : half + 7, wide ? 109 : 90, wide ? half - 34 : half - 29, wide ? 65 : 83)}
    </>,
    offset: () => <>
      {block(14, 24, wide ? span - 70 : span - 41, 125, deep, 3, rotate(-6))}
      {block(wide ? 87 : 35, 46, wide ? span - 104 : span - 53, 128, accent, 5, rotate(3))}
      {mark(wide ? span - 117 : span - 71, 49, wide ? 87 : 48, wide ? 116 : 54)}
      {title(wide ? 103 : 43, 54, wide ? span - 232 : span - 119, wide ? 49 : 29, accentInk)}
      {detail(wide ? 103 : 43, 120, wide ? span - 235 : span - 68, accentInk)}
    </>,
    underlay: () => <>
      {mark(wide ? half + 4 : 8, 13, wide ? half - 14 : span - 16, 174)}
      {block(13, wide ? 38 : 74, wide ? half + 20 : span - 26, wide ? 124 : 110, background, 9,
        { borderColor: accent, borderWidth: 2 })}
      {title(25, wide ? 49 : 87, wide ? half - 7 : span - 50, wide ? 43 : 35)}
      {detail(25, wide ? 106 : 134, wide ? half - 7 : span - 50)}
    </>,
    dial: () => <>
      {block(wide ? 20 : 35, 15, wide ? 170 : span - 70, wide ? 170 : 105, panel, 100)}
      {mark(wide ? 48 : 55, wide ? 34 : 30, wide ? 112 : span - 110, wide ? 132 : 89, panelInk)}
      {title(wide ? 218 : 16, wide ? 48 : 125, wide ? span - 232 : fill, wide ? 56 : 25)}
      {detail(wide ? 218 : 16, wide ? 117 : 158, wide ? span - 232 : fill)}
    </>,
    border: () => <>
      {block(10, 10, span - 20, 180, panel, 10)}
      {mark(22, 15, span - 44, 35, panelInk)}
      {mark(22, 157, span - 44, 29, panelInk)}
      {title(24, 54, span - 48, wide ? 46 : 36, panelInk, centered)}
      {detail(24, 115, span - 48, panelInk, centered)}
    </>,
    cutout: () => <>
      {block(0, 0, wide ? half + 51 : span, wide ? 200 : 117, accent)}
      {block(wide ? half + 32 : 15, wide ? 23 : 97, wide ? 71 : span - 30, wide ? 153 : 39, background, 7, rotate(wide ? 14 : -5))}
      {mark(wide ? span - 117 : span - 65, wide ? 29 : 10, wide ? 97 : 56, wide ? 140 : 58)}
      {title(14, wide ? 35 : 23, wide ? half - 3 : span - 86, wide ? 62 : 36, accentInk)}
      {detail(16, wide ? 126 : 137, wide ? half - 15 : span - 32, wide ? accentInk : foreground)}
    </>,
    stack: () => <>
      {block(11, 14, span - 22, 170, accent, 14)}
      {block(wide ? 29 : 27, 29, wide ? span - 56 : span - 47, 155, deep, 13, rotate(-4))}
      {block(20, 28, span - 40, 144, panel, 11, rotate(3))}
      {mark(wide ? span - 142 : span - 70, 55, wide ? 115 : 48, wide ? 92 : 49, panelInk)}
      {title(34, 51, wide ? span - 195 : span - 104, wide ? 47 : 28, panelInk)}
      {detail(35, 108, wide ? span - 198 : span - 70, panelInk)}
    </>,
    banner: () => <>
      {block(0, 55, span, 77, panel)}
      {mark(15, 7, span - 30, 41)}
      {title(19, 69, span - 38, wide ? 48 : 42, panelInk, centered)}
      {detail(19, 143, span - 38, foreground, centered)}
    </>,
    route: () => <>
      {block(19, 31, 2, 139, deep)}
      {[32, 100, 169].map(y => <Fragment key={y}>{block(15, y, 10, 10, accent, 6)}</Fragment>)}
      {title(37, 35, wide ? half - 44 : span - 55, wide ? 46 : 34)}
      {detail(38, 114, wide ? half - 44 : span - 55)}
      {mark(wide ? half : span - 78, wide ? 19 : 89, wide ? half - 14 : 63, wide ? 154 : 25)}
    </>,
    case: () => <>
      {block(13, 22, span - 26, 156, background, 17, { borderColor: foreground, borderWidth: 2 })}
      {block(20, 29, span - 40, 142, accent, 12)}
      {mark(wide ? 29 : 31, 37, wide ? half - 37 : span - 62, wide ? 123 : 45)}
      {block(wide ? half + 9 : 29, wide ? 43 : 87, wide ? half - 39 : span - 58, wide ? 115 : 75, background, 5)}
      {title(wide ? half + 17 : 36, wide ? 52 : 93, wide ? half - 55 : span - 72, wide ? 45 : 25)}
      {detail(wide ? half + 17 : 36, wide ? 109 : 123, wide ? half - 55 : span - 72)}
    </>,
  };

  return { artwork: frames[frame](), hint: ', ' + caption.toLocaleLowerCase('tr-TR') + ' ' + value };
}
