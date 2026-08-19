const MAX_EDGE = 1280;

export function canvasToJpeg(
  source: CanvasImageSource,
  width: number,
  height: number,
) {
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

export async function fileToDataUrl(file: File) {
  const bitmap = await createImageBitmap(file);
  return canvasToJpeg(bitmap, bitmap.width, bitmap.height);
}
