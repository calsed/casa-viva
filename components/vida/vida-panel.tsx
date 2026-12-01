'use client';

import { useEffect, useState } from 'react';
import { readApiKey, writeApiKey } from './api-key';
import { applyGeneratedHouse } from './apply-house';
import { kindsIn, mockHouse } from './house';
import { ACTIVITIES, INITIAL_NEEDS, applyActivity, moodFrom, tickNeeds } from './needs';
import { preparePhoto } from './photo';
import { NEED_IDS, NEED_LABELS, ROOM_LABELS, type ActivityId, type Needs, type RoomKind } from './types';
import { houseFromPhoto } from './vision';

const NEEDS_KEY = 'casa-viva-needs';
const KINDS_KEY = 'casa-viva-rooms';

function loadNeeds(): Needs {
  try {
    const raw = localStorage.getItem(NEEDS_KEY);
    if (!raw) return INITIAL_NEEDS;
    const parsed = JSON.parse(raw) as Partial<Needs>;
    const next = { ...INITIAL_NEEDS };
    for (const id of NEED_IDS) {
      const value = parsed[id];
      if (typeof value === 'number' && Number.isFinite(value)) next[id] = Math.min(100, Math.max(0, value));
    }
    return next;
  } catch {
    return INITIAL_NEEDS;
  }
}

function loadKinds(): RoomKind[] {
  try {
    const raw = localStorage.getItem(KINDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((kind): kind is RoomKind => typeof kind === 'string' && kind in ROOM_LABELS);
  } catch {
    return [];
  }
}

export function VidaPanel(): JSX.Element {
  const [open, setOpen] = useState(true);
  const [needs, setNeeds] = useState<Needs>(INITIAL_NEEDS);
  const [kinds, setKinds] = useState<RoomKind[]>([]);
  const [apiKey, setApiKey] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState('Envie uma foto da casa para montar os cômodos.');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setNeeds(loadNeeds());
    setKinds(loadKinds());
    setApiKey(readApiKey());
    setReady(true);
    void import('@/components/room-organizer/lib/language').then(async (language) => {
      if (language.storedLanguage()) return;
      await language.chooseLanguage('pt');
    });
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(NEEDS_KEY, JSON.stringify(needs));
  }, [needs, ready]);

  useEffect(() => {
    const id = window.setInterval(() => setNeeds((current) => tickNeeds(current, 1)), 1000);
    return () => window.clearInterval(id);
  }, []);

  const mood = moodFrom(needs);

  async function generate(useMock: boolean): Promise<void> {
    if (!file) {
      setStatus('Escolha uma foto da casa primeiro.');
      return;
    }
    setBusy(true);
    try {
      const photo = await preparePhoto(file);
      const key = readApiKey();
      const house = useMock || !key ? mockHouse(photo.seed) : await houseFromPhoto(photo.dataUrl, key, photo.seed);
      applyGeneratedHouse(house);
      const nextKinds = kindsIn(house);
      setKinds(nextKinds);
      localStorage.setItem(KINDS_KEY, JSON.stringify(nextKinds));
      const via = house.source === 'mock' ? 'modelo local, sempre igual para esta foto' : 'visão da xAI';
      setStatus(`${house.name}: ${house.rooms.length} cômodos pelo ${via}.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Não foi possível gerar a casa.';
      setStatus(`${message} Você pode usar o modelo local.`);
    } finally {
      setBusy(false);
    }
  }

  function act(id: ActivityId, room: RoomKind): void {
    if (!kinds.includes(room)) {
      setStatus(`Para isso, a casa precisa de ${ROOM_LABELS[room].toLowerCase()}.`);
      return;
    }
    setNeeds((current) => applyActivity(current, id));
  }

  function saveKey(): void {
    writeApiKey(apiKey);
    setApiKey(readApiKey());
    setStatus(apiKey.trim() ? 'Chave guardada só neste navegador.' : 'Chave apagada deste navegador.');
  }

  return (
    <aside
      aria-label="Vida na casa"
      style={{
        position: 'fixed',
        top: 12,
        right: 12,
        zIndex: 60,
        width: 'min(340px, calc(100vw - 24px))',
        maxHeight: 'calc(100vh - 24px)',
        overflow: 'auto',
        color: 'var(--pc-paper, #f4efe6)',
        fontFamily: 'var(--pc-font-body, system-ui, sans-serif)',
      }}
    >
      <div
        className="pc-glass pc-glass--dark"
        style={{ padding: 14, display: 'grid', gap: 12, background: 'rgba(18, 32, 40, 0.92)', borderRadius: 16 }}
      >
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <div>
            <strong style={{ fontFamily: 'var(--pc-font-display, system-ui)', letterSpacing: '0.04em' }}>Casa Viva</strong>
            <div style={{ fontSize: 13, opacity: 0.85 }}>
              {mood.emoji} Humor {mood.label}
            </div>
          </div>
          <button type="button" onClick={() => setOpen((value) => !value)} style={buttonStyle}>
            {open ? 'Recolher' : 'Vida'}
          </button>
        </header>
        {open ? (
          <>
            <section aria-label="Necessidades" style={{ display: 'grid', gap: 6 }}>
              {NEED_IDS.map((id) => (
                <label key={id} style={{ display: 'grid', gridTemplateColumns: '72px 1fr 32px', gap: 8, alignItems: 'center', fontSize: 12 }}>
                  <span>{NEED_LABELS[id]}</span>
                  <progress value={needs[id]} max={100} style={{ width: '100%' }} />
                  <span>{Math.round(needs[id])}</span>
                </label>
              ))}
            </section>
            <section aria-label="Ações" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {ACTIVITIES.map((activity) => (
                <button
                  key={activity.id}
                  type="button"
                  disabled={!kinds.includes(activity.room)}
                  onClick={() => act(activity.id, activity.room)}
                  style={buttonStyle}
                  title={kinds.includes(activity.room) ? activity.label : `Precisa de ${ROOM_LABELS[activity.room].toLowerCase()}`}
                >
                  {activity.label}
                </button>
              ))}
            </section>
            <section aria-label="Foto da casa" style={{ display: 'grid', gap: 8 }}>
              <label style={{ fontSize: 13 }}>
                Foto da casa
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: 'block', marginTop: 4, maxWidth: '100%' }}
                  onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                />
              </label>
              <button type="button" disabled={busy} onClick={() => void generate(false)} style={primaryStyle}>
                {busy ? 'Gerando…' : 'Gerar cômodos'}
              </button>
              <button type="button" disabled={busy || !file} onClick={() => void generate(true)} style={buttonStyle}>
                Usar o modelo local
              </button>
              <p style={{ margin: 0, fontSize: 12, lineHeight: 1.45 }}>{status}</p>
            </section>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                saveKey();
              }}
              style={{ display: 'grid', gap: 6 }}
            >
              <label style={{ fontSize: 13 }}>
                Chave da API xAI
                <input
                  type="password"
                  autoComplete="off"
                  spellCheck={false}
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  placeholder="cole a chave aqui"
                  style={{ display: 'block', width: '100%', marginTop: 4, padding: 8, borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.25)', color: 'inherit' }}
                />
              </label>
              <button type="submit" style={buttonStyle}>
                Guardar chave neste navegador
              </button>
              <p style={{ margin: 0, fontSize: 12, lineHeight: 1.45 }}>
                A chave fica só no localStorage deste navegador e só é enviada para api.x.ai. Sem chave, a mesma foto gera sempre a mesma planta local.
              </p>
            </form>
          </>
        ) : null}
      </div>
    </aside>
  );
}

const buttonStyle: React.CSSProperties = {
  appearance: 'none',
  cursor: 'pointer',
  border: '1px solid rgba(255, 255, 255, 0.18)',
  borderRadius: 8,
  padding: '6px 10px',
  background: 'rgba(255,255,255,0.08)',
  color: 'inherit',
  font: 'inherit',
  fontSize: 12,
};

const primaryStyle: React.CSSProperties = {
  ...buttonStyle,
  background: 'var(--pc-cyan-glow, #22d3ee)',
  color: '#0f172a',
  fontWeight: 700,
};
