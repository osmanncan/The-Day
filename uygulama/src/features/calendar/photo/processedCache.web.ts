export function clearProcessedCache(uri: string) {
  if (uri.startsWith('blob:')) URL.revokeObjectURL(uri);
}

export const releasePickerUri = clearProcessedCache;
