import { mockHouse, parseHouseJson } from './house';
import type { GeneratedHouse } from './types';

export const XAI_CHAT_URL = 'https://api.x.ai/v1/chat/completions';
export const XAI_VISION_MODEL = 'grok-4.7';

const VISION_PROMPT = `Você analisa a foto de uma casa, de cômodos ou de uma planta e responde só com JSON, sem markdown.
Forma:
{"name":"Casa","width":10,"depth":8,"rooms":[{"kind":"sala","name":"Sala","x":0,"z":0,"w":0.5,"d":0.5}]}
kind é um de: sala, cozinha, quarto, banheiro, jantar, escritorio.
x, z, w e d são frações de 0 a 1 (origem no canto noroeste, w para leste, d para sul) e os cômodos cobrem a planta sem grande sobreposição.
width e depth são metros, entre 6 e 16.
Use os cômodos que a foto sugere. Se a imagem não mostrar uma casa, monte uma planta simples com sala, cozinha, quarto e banheiro.
Não escreva nada fora do JSON.`;

function messageText(body: unknown): string {
  if (!body || typeof body !== 'object') return '';
  const choices = (body as { choices?: unknown }).choices;
  const first = Array.isArray(choices) ? choices[0] : undefined;
  if (!first || typeof first !== 'object') return '';
  const content = (first as { message?: { content?: unknown } }).message?.content;
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((part) => (part && typeof part === 'object' && typeof (part as { text?: unknown }).text === 'string' ? (part as { text: string }).text : ''))
    .join('\n');
}

/**
 * With a key, ask xAI vision for rooms. With no key, return the deterministic mock for `seed`.
 * The key is sent only in the Authorization header of this request.
 */
export async function houseFromPhoto(imageDataUrl: string, apiKey: string, seed: number): Promise<GeneratedHouse> {
  const key = apiKey.trim();
  if (!key) return mockHouse(seed);
  const response = await fetch(XAI_CHAT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: XAI_VISION_MODEL,
      temperature: 0,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: VISION_PROMPT },
            { type: 'image_url', image_url: { url: imageDataUrl } },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) throw new Error(`A visão da xAI respondeu ${response.status}.`);
  const text = messageText(await response.json());
  return parseHouseJson(text);
}
