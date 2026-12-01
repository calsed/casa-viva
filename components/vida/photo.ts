import { hashBytes } from './house';

const MAX_EDGE = 1280;
const MAX_BYTES = 12 * 1024 * 1024;

export interface PreparedPhoto {
  dataUrl: string;
  seed: number;
}

/** Hash the original bytes (the mock seed) and send a smaller JPEG to the API. */
export async function preparePhoto(file: File): Promise<PreparedPhoto> {
  if (file.size > MAX_BYTES) throw new Error('A foto passa de 12 MB. Escolha uma menor.');
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Use uma foto JPEG, PNG ou WebP.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const seed = hashBytes(bytes);
  const dataUrl = await downscale(file);
  return { dataUrl, seed };
}

async function downscale(file: File): Promise<string> {
  if (typeof createImageBitmap !== 'function') return readAsDataUrl(file);
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    bitmap.close();
    return readAsDataUrl(file);
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.85);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Não foi possível ler a foto.'));
    reader.readAsDataURL(file);
  });
}
