/** Browser-only. The key is never written into the repository or sent anywhere except api.x.ai. */
export const XAI_KEY_STORAGE = 'casa-viva-xai-key';

function storage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function readApiKey(): string {
  return storage()?.getItem(XAI_KEY_STORAGE) ?? '';
}

export function writeApiKey(value: string): void {
  const box = storage();
  if (!box) return;
  const trimmed = value.trim();
  if (!trimmed) box.removeItem(XAI_KEY_STORAGE);
  else box.setItem(XAI_KEY_STORAGE, trimmed);
}
