export function fit({ width, height, maxWidth, maxHeight, minWidth = 0, minHeight = 0 }: { width: number; height: number; maxWidth: number; maxHeight: number; minWidth?: number; minHeight?: number }) {
  if (width !== maxWidth || height !== maxHeight) {
    const wScale = width > maxWidth ? maxWidth / width : 1;
    width = Math.max(Math.round(width * wScale), minWidth);
    height = Math.max(Math.round(height * wScale), minHeight);
    const hScale = height > maxHeight ? maxHeight / height : 1;
    width = Math.max(Math.round(width * hScale), minWidth);
    height = Math.max(Math.round(height * hScale), minHeight);
  }
  return { width, height };
}
