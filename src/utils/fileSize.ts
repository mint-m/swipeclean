export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function estimateTotalSize(assets: Array<{ fileSize?: number }>, fallbackBytesPerPhoto = 3_500_000): number {
  return assets.reduce((sum, a) => sum + (a.fileSize ?? fallbackBytesPerPhoto), 0);
}
