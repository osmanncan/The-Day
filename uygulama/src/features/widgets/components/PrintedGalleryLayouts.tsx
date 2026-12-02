import { View } from 'react-native';
import { type } from '@/shared/theme';
import type { GalleryLayout } from './galleryCanvas';
import { centered, two } from './galleryCanvas';

const serif = { fontFamily: type.editorial };
const mono = { fontFamily: type.mono };
const border = (color: string) => ({ borderColor: color, borderWidth: 1 });
const rotate = (degrees: number) => ({ transform: [{ rotate: degrees + 'deg' }] });

export const printedLayouts = {
  cyanotype: ({ ink, block, day, month, weekday, span, wide, foreground, accent }) => <>
    {block(13, 13, span - 26, 174, 'transparent', 0, border(accent))}
    {[0, 1, 2, 3, 4, 5].map(i => <View key={i}>
      {block(span - 46 - i * 7, 39 + i * 19, 43, 13, foreground, 12, { ...rotate(i % 2 ? 26 : -41), opacity: .32 })}
    </View>)}
    {block(span - 66, 38, 2, 126, accent, 0, rotate(20))}
    {ink(two(day), 27, 36, wide ? 155 : 97, 67, serif)}
    {ink(month, 28, 119, wide ? 164 : 105, 21, serif)}
    {ink(weekday, 28, 150, 104, 11)}
  </>,
  bauhausPrint: ({ ink, block, day, month, year, span, wide, accent, foreground }) => <>
    {block(wide ? 224 : 77, wide ? 25 : 17, wide ? 128 : 104, wide ? 128 : 104, accent, 70)}
    {Array.from({ length: 5 }, (_, i) => <View key={i}>{block(wide ? 291 : 112, 81 + i * 9, 64, 3, foreground)}</View>)}
    {ink(two(day), 17, 22, wide ? 190 : 110, wide ? 100 : 67, { letterSpacing: -4 })}
    {block(16, 144, span - 32, 3, foreground)}
    {ink(month.toLocaleUpperCase('tr-TR'), 17, 158, span - 88, 14, mono)}
    {ink(year, span - 61, 160, 46, 10, mono)}
  </>,
  envelopeDate: ({ ink, block, day, month, span, wide, accent, foreground }) => <>
    {block(14, 78, span - 28, 104, accent, 9)}
    {block(wide ? 37 : 25, 22, wide ? span - 74 : 150, 133, '#FAF4EA', 4, rotate(-3))}
    {block(15, 117, span - 30, 63, '#D8C5DF', 8)}
    {block(wide ? 126 : 45, 122, wide ? span - 252 : 110, 1, foreground, 0, { opacity: .28 })}
    {ink(two(day), wide ? 58 : 39, 43, wide ? 150 : 71, wide ? 59 : 45, serif)}
    {ink(month, wide ? 183 : 103, wide ? 67 : 82, wide ? span - 224 : 64, wide ? 25 : 12, serif)}
  </>,
  punchClock: ({ ink, block, day, month, year, span, wide, accent, foreground, background }) => <>
    {block(12, 17, span - 24, 165, '#F4E6CA', 7)}
    {ink(month, 24, 28, span - 46, 18, mono)}
    {block(22, 55, span - 44, 1, accent)}
    {ink(two(day), 24, 68, wide ? 120 : 73, wide ? 63 : 42, mono)}
    {Array.from({ length: 8 }, (_, i) => <View key={i}>
      {block((wide ? 160 : 103) + i % 4 * (wide ? 45 : 16), 83 + Math.floor(i / 4) * 25, wide ? 24 : 9, 10,
        (day & 1 << i) ? foreground : background, 4)}
    </View>)}
    {ink(year, 25, 153, 64, 10, mono)}
  </>,
  marqueeDate: ({ ink, block, day, month, span, accent, wide, foreground }) => <>
    {block(12, 23, span - 24, 151, '#161820', 16, border(accent))}
    {Array.from({ length: Math.floor((span - 34) / 15) }, (_, i) => <View key={i}>
      {block(21 + i * 15, 29, 5, 5, accent, 5)}{block(21 + i * 15, 161, 5, 5, accent, 5)}
    </View>)}
    {block(25, 58, span - 50, 23, '#352D3D', 3)}
    {ink(month.toLocaleUpperCase('tr-TR'), 26, 61, span - 52, wide ? 17 : 13, { ...mono, ...centered })}
    {ink(two(day), 25, 91, span - 50, 45, { ...mono, ...centered, color: foreground })}
  </>,
  brassPlaque: ({ ink, block, day, month, year, span, wide, accent, foreground }) => <>
    {block(12, 22, span - 24, 155, accent, 8)}
    {block(17, 27, span - 34, 145, '#4A3D2F', 5, border(foreground))}
    {[25, span - 30].map(x => <View key={x}>{block(x, 34, 5, 5, foreground, 4)}{block(x, 158, 5, 5, foreground, 4)}</View>)}
    {ink(day + ' ' + month, 26, 60, span - 52, wide ? 38 : 23, { ...serif, ...centered })}
    {block(wide ? 108 : 55, 113, wide ? span - 216 : 90, 1, accent)}
    {ink(year, 26, 130, span - 52, 13, { ...mono, ...centered })}
  </>,
  windowLight: ({ ink, block, day, month, weekday, span, wide, accent }) => <>
    {[0, 1, 2, 3].map(i => <View key={i}>
      {block(22 + i % 2 * (span - 42) / 2, 27 + Math.floor(i / 2) * 66, (span - 60) / 2, 51,
        accent, 2, { ...rotate(-9), opacity: .63 })}
    </View>)}
    {block(wide ? 168 : 30, 91, wide ? 224 : 147, 86, '#F6EBD9', 3)}
    {ink(day + ' ' + month, wide ? 181 : 39, 112, wide ? 200 : 129, wide ? 30 : 19, serif)}
    {ink(weekday, wide ? 181 : 39, 151, wide ? 191 : 129, 11)}
  </>,
  looseLeaf: ({ ink, block, day, month, weekday, span, wide, accent, foreground }) => <>
    {block(20, 18, span - 32, 169, '#F4F4EA', 5)}
    {[0, 1, 2, 3, 4, 5].map(i => <View key={i}>
      {block(25, 34 + 24 * i, span - 45, 1, accent)}
      {block(13, 28 + 24 * i, 15, 10, foreground, 5)}
    </View>)}
    {block(42, 18, 1, 168, '#C3A39B')}
    {ink(two(day), 53, 44, wide ? 139 : 104, 58, serif)}
    {ink(month, wide ? 165 : 54, wide ? 62 : 119, wide ? span - 185 : 125, wide ? 35 : 19, serif)}
    {ink(weekday, wide ? 165 : 54, wide ? 112 : 149, 121, 11, mono)}
  </>,
  libraryCard: ({ ink, block, day, month, year, span, wide, accent }) => <>
    {block(12, 12, span - 24, 176, '#F9EFD7', 7, border(accent))}
    {ink('TARİH KAYDI', 23, 22, span - 46, 11, mono)}
    {['GÜN', 'AY', 'YIL'].map((label, i) => <View key={label}>
      {block(23, 51 + i * 42, span - 46, 1, accent)}
      {ink(label, 24, 63 + i * 42, 54, 9, mono)}
      {ink([two(day), month, year][i], wide ? 118 : 86, 59 + i * 42, wide ? span - 144 : 92, wide ? 19 : 15, mono)}
    </View>)}
  </>,
  blueprint: ({ ink, block, day, month, weekday, span, wide, accent }) => <>
    {block(18, 21, span - 36, 157, 'transparent', 2, border(accent))}
    {Array.from({ length: 8 }, (_, i) => <View key={i}>{block(18 + i * (span - 36) / 8, 22, 1, 156, accent, 0, { opacity: .24 })}</View>)}
    {[52, 83, 114, 145].map(y => <View key={y}>{block(18, y, span - 36, 1, accent, 0, { opacity: .24 })}</View>)}
    {ink('×', 13, 10, 20, 22, mono)}{ink('×', span - 32, 163, 20, 22, mono)}
    {ink(two(day), 38, 35, wide ? 157 : 122, wide ? 92 : 65, mono)}
    {ink(month, wide ? 238 : 39, wide ? 61 : 119, wide ? 158 : 125, wide ? 28 : 19, serif)}
    {ink(weekday, wide ? 238 : 39, wide ? 106 : 147, 118, 10, mono)}
  </>,
  tornPoster: ({ ink, block, day, month, weekday, span, wide, accent, background }) => <>
    {block(0, 0, wide ? 234 : span, wide ? 200 : 117, accent)}
    {Array.from({ length: 15 }, (_, i) => <View key={i}>
      {block(wide ? 229 + i % 3 * 4 : i * 14, wide ? i * 14 : 111 + i % 3 * 4, 14, 14, background, 0, rotate(45))}
    </View>)}
    {ink(two(day), 20, 16, wide ? 200 : 154, wide ? 122 : 79, { fontFamily: type.bold, letterSpacing: -5 })}
    {ink(month, wide ? 260 : 17, wide ? 46 : 139, wide ? span - 278 : 170, wide ? 35 : 25, serif)}
    {ink(weekday, wide ? 260 : 18, wide ? 111 : 173, wide ? span - 278 : 160, 11)}
  </>,
  woven: ({ ink, block, day, month, weekday, span, wide, accent }) => <>
    {Array.from({ length: 8 }, (_, i) => <View key={i}>
      {block(10 + i * 25, 4, 13, 192, i % 2 ? '#B28B68' : accent, 2, { opacity: .43 })}
      {block(4, 9 + i * 25, span - 8, 13, i % 2 ? '#889485' : '#B9A081', 2, { opacity: .48 })}
    </View>)}
    {block(wide ? 195 : 23, 39, wide ? 199 : 154, 123, '#F1E3CC', 12)}
    {ink(two(day), wide ? 216 : 38, 49, 90, 51, serif)}
    {ink(month, wide ? 216 : 38, 110, 120, 19, serif)}
    {ink(weekday, wide ? 216 : 38, 138, 120, 10)}
  </>,
  eclipse: ({ ink, block, day, month, span, wide, accent, background }) => <>
    {block(wide ? 31 : 43, wide ? 20 : 12, wide ? 155 : 112, wide ? 155 : 112, accent, 100)}
    {block(wide ? 48 : 55, wide ? 16 : 9, wide ? 143 : 105, wide ? 143 : 105, background, 100)}
    {ink(two(day), wide ? 206 : 27, wide ? 41 : 77, wide ? 165 : 146, wide ? 77 : 54, { ...serif, ...centered })}
    {ink(month, wide ? 206 : 27, wide ? 139 : 145, wide ? 165 : 146, 19, { ...serif, ...centered })}
    {block(wide ? 254 : 79, 177, wide ? 70 : 42, 1, accent)}
  </>,
  matchbox: ({ ink, block, day, month, year, span, wide, accent, foreground }) => <>
    {block(13, 32, span - 26, 139, '#A98369', 9, rotate(-4))}
    {block(wide ? 169 : 43, 43, wide ? 220 : 143, 117, '#573B3A', 7)}
    {[0, 1, 2, 3].map(i => <View key={i}>{block(span - 61 + 10 * i, 68, 4, 70, accent, 3, rotate(15))}</View>)}
    {block(18, 29, wide ? 211 : 124, 137, '#F4DDAD', 7, border(foreground))}
    {ink(two(day), 29, 41, 101, wide ? 65 : 52, serif)}
    {ink(month, 30, 112, wide ? 158 : 100, wide ? 22 : 15, serif)}
    {ink(year, 30, 141, 70, 9, mono)}
  </>,
  broadcast: ({ ink, block, day, month, year, span, wide, accent }) => <>
    {block(12, 14, span - 24, 172, '#151E22', 12)}
    {['#A7C67D', '#BDC3A0', '#B496CB', '#7487B0', '#D19B85'].map((color, i) => <View key={color}>
      {block(20 + i * (span - 40) / 5, 24, (span - 40) / 5 - 1, wide ? 58 : 43, color)}
    </View>)}
    {[79, 87, 95, 103].map(y => <View key={y}>{block(20, y, span - 40, 1, accent, 0, { opacity: .25 })}</View>)}
    {ink(day + ' ' + month, 23, 112, span - 46, wide ? 34 : 20, mono)}
    {ink(year, 24, 158, 65, 10, mono)}
  </>,
  circuitBoard: ({ ink, block, day, month, span, wide, accent, background }) => <>
    {Array.from({ length: 6 }, (_, i) => <View key={i}>
      {block(11, 28 + i * 26, span - 22, 2, accent, 1, { opacity: .54 })}
      {block(i % 2 ? 22 : span - 28, 24 + i * 26, 8, 8, accent, 5)}
    </View>)}
    {block(wide ? 103 : 29, 39, wide ? 210 : 142, 124, background, 13, border(accent))}
    {ink(two(day), wide ? 104 : 29, 49, wide ? 208 : 142, wide ? 60 : 49, { ...centered, ...mono })}
    {ink(month, wide ? 104 : 29, 124, wide ? 208 : 142, 18, { ...centered, ...mono })}
  </>,
  paperKite: ({ ink, block, day, month, weekday, span, wide, accent }) => <>
    {block(wide ? 264 : 111, wide ? 38 : 27, wide ? 64 : 43, wide ? 64 : 43, accent, 2, rotate(45))}
    {block(wide ? 285 : 126, wide ? 40 : 29, wide ? 37 : 25, wide ? 37 : 25, '#AABCD0', 2, rotate(45))}
    {block(wide ? 288 : 128, wide ? 98 : 64, 2, wide ? 80 : 47, '#728D9E', 0, rotate(18))}
    {ink(two(day), 18, wide ? 34 : 24, wide ? 174 : 80, wide ? 82 : 53, serif)}
    {ink(month, 19, 115, Math.min(span - 36, 182), wide ? 29 : 22, serif)}
    {ink(weekday, 19, 151, 132, 12)}
  </>,
} satisfies Record<string, GalleryLayout>;
