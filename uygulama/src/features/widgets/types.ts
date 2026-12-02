import type { GalleryStyle } from './data/galleryExpansion';
import type { SeriesStyle } from './data/collectionSeries';

export type Category = 'Minimal' | 'Pastel' | 'Dark' | 'Retro' | 'Nature' | 'Editorial' | 'Monochrome';
export type WidgetStyle =
  | 'quiet' | 'bloom' | 'midnight' | 'ticket' | 'botanical' | 'editorial' | 'mono' | 'sunrise'
  | 'orbit' | 'paper' | 'agenda' | 'terrazzo' | 'flip' | 'week' | 'landscape' | 'swiss'
  | 'departures' | 'yearIndex' | 'monthMarks' | 'postcard' | 'crossword'
  | 'tide' | 'quarter' | 'fold' | 'writtenDate'
  | 'timeBlocks' | 'weekArc' | 'monthDensity'
  | 'bookmark' | 'isoWeek' | 'weekend' | 'swatches' | 'ceramic' | 'yearMeter'
  | 'daySplit' | 'monthEnd' | 'staircase' | 'stainedGlass' | 'dateCode' | 'typePoster'
  | 'riso' | 'railCalendar' | 'weekdayCount' | 'monthTiles' | 'timeBands'
  | 'filmStrip' | 'threeMonths' | 'weekCompass' | 'skyline' | 'seasonAtlas'
  | GalleryStyle | SeriesStyle;
export type WidgetSize = 'Küçük' | 'Orta' | 'Büyük';

export interface WidgetTemplate {
  id: string;
  name: string;
  category: Category;
  style: WidgetStyle;
  premium: boolean;
  background: string;
  foreground: string;
  accent: string;
  description: string;
  sizes: WidgetSize[];
}

export function resolveWidgetSize(template: WidgetTemplate, preferred?: WidgetSize): WidgetSize {
  return preferred && template.sizes.includes(preferred) ? preferred : template.sizes[0];
}
