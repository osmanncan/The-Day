export const headerPhotoRatio = 2;
export type Crop = { x: number; y: number; zoom: number };
export const centeredCrop: Crop = { x: 0.5, y: 0.5, zoom: 1 };
export const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function photoRect(photo: { width: number; height: number }, width: number, crop: Crop) {
  const height = width / headerPhotoRatio;
  const scale = Math.max(width / photo.width, height / photo.height) * crop.zoom;
  const imageWidth = photo.width * scale;
  const imageHeight = photo.height * scale;
  return { width: imageWidth, height: imageHeight, left: (width - imageWidth) * crop.x, top: (height - imageHeight) * crop.y };
}
