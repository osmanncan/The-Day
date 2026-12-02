import { galleryTemplates } from './galleryExpansion';
import { seriesTemplates } from './collectionSeries';

// Keep assigned slots stable across releases. Add future choices at the end.
// Sade was already featured before the rotation began.
const choices = [
  'gun-bloklari', 'hafta-kavisi', 'ay-nabzi', 'kartpostal', 'yil-haritasi',
  'gelgit', 'kelime-tarihi', 'peron', 'lila', 'bulmaca', 'zeytin', 'yaprak',
  'gece', 'dort-ceyrek', 'kat-izi', 'akis', 'vadi', 'nokta', 'bilet', 'hafta',
  'ay-izi', 'gunluk', 'keskin', 'safak', 'yorunge', 'arsiv', 'denge',
  'ayrac', 'hafta-numarasi', 'hafta-sonuna', 'renk-kartelasi', 'seramik', 'yil-sayaci',
  'cift-vardiya', 'ayin-esigi', 'gun-merdiveni', 'vitray', 'tarih-kodu', 'takvim-manseti',
  'riso-baski', 'rayli-takvim', 'hafta-ici-sayaci', 'ay-mozaigi', 'gunun-ritmi',
  'film-seridi', 'uc-ay', 'hafta-pusulasi', 'sehir-silueti', 'mevsim-atlasi',
  ...galleryTemplates.map(template => template.id),
  ...seriesTemplates.map(template => template.id),
] as const;

const start = Date.parse('2026-11-19T00:00:00+03:00');
const period = 14 * 24 * 60 * 60 * 1000;

export function getEditorialSlot(now: number) {
  const index = Math.floor((now - start) / period);
  const id = choices[index];
  const nextAt = index < 0 ? start : id === undefined ? undefined : start + (index + 1) * period;
  return { id, nextAt };
}
