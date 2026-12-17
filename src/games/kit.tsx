import { useEffect, useState, type ReactNode } from "react";

export type Screen =
  | "home"
  | "sort"
  | "animals"
  | "memory"
  | "count"
  | "flute"
  | "garden"
  | "puzzle"
  | "dad";

export type Save = {
  speech: boolean;
  openAll: boolean;
  listen: boolean;
  quiet: boolean;
  fluteDone: string[];
  last: Screen | null;
};

const KEY = "hry-s-tatou";

export const defaultSave: Save = {
  speech: true,
  openAll: false,
  listen: false,
  quiet: false,
  fluteDone: [],
  last: null,
};

export function useSave() {
  const [save, setSave] = useState<Save>(defaultSave);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Save>;
        setSave({ ...defaultSave, ...parsed, fluteDone: parsed.fluteDone ?? [] });
      }
    } catch {
      /* necháme výchozí */
    }
    setReady(true);
    void loadCues();
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify(save));
  }, [save, ready]);

  return { save, setSave, ready };
}

type Cue = { file: string; start: number; end: number };
let cues: Record<string, Cue> | null = null;
let cueLoad: Promise<void> | null = null;
let audio: HTMLAudioElement | null = null;
let audioTimer = 0;
let lastSaid = "";
let lastAt = 0;

function voiceUrl(file: string) {
  const base = import.meta.env.BASE_URL || "/";
  return `${base}voice/${file}`;
}

function loadCues() {
  if (cues) return Promise.resolve();
  if (!cueLoad) {
    cueLoad = fetch(voiceUrl("cues.json"))
      .then((r) => r.json())
      .then((data: Record<string, Cue>) => {
        cues = data;
      })
      .catch(() => {
        cues = {};
      });
  }
  return cueLoad;
}

export function say(text: string) {
  if (typeof window === "undefined") return;
  let speech = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) speech = (JSON.parse(raw) as Save).speech !== false;
  } catch {
    speech = true;
  }
  if (!speech || !text) return;
  const now = Date.now();
  if (text === lastSaid && now - lastAt < 700) return;
  lastSaid = text;
  lastAt = now;
  stopVoice();
  void loadCues().then(() => {
    const cue = cues?.[text];
    if (cue) {
      const a = new Audio(voiceUrl(cue.file));
      audio = a;
      const start = () => {
        try {
          a.currentTime = cue.start;
        } catch {
          /* ještě není metadata */
        }
        void a.play().catch(() => speakFallback(text));
      };
      if (a.readyState >= 1) start();
      else a.addEventListener("loadedmetadata", start, { once: true });
      a.addEventListener("error", () => speakFallback(text), { once: true });
      audioTimer = window.setTimeout(() => a.pause(), Math.max(280, (cue.end - cue.start) * 1000 + 90));
      return;
    }
    speakFallback(text);
  });
}

function speakFallback(text: string) {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "cs-CZ";
  u.rate = 0.92;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

export function stopVoice() {
  window.clearTimeout(audioTimer);
  audio?.pause();
  audio = null;
  window.speechSynthesis?.cancel();
}

let toneCtx: AudioContext | null = null;

export function playTone(freq: number, dur = 0.62) {
  const Ctx = window.AudioContext;
  if (!Ctx) return;
  if (!toneCtx) toneCtx = new Ctx();
  const ctx = toneCtx;
  if (ctx.state === "suspended") void ctx.resume();
  let quiet = false;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) quiet = Boolean((JSON.parse(raw) as Save).quiet);
  } catch {
    quiet = false;
  }
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  const peak = quiet ? 0.04 : 0.11;
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(peak, ctx.currentTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur + 0.02);
}

export async function playTune(notes: { freq: number }[], gap = 0.52) {
  for (let i = 0; i < notes.length; i++) {
    playTone(notes[i].freq, Math.min(0.48, gap - 0.06));
    await wait(gap * 1000);
  }
}

export function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function autoCorrelate(buf: Float32Array, sampleRate: number) {
  const size = buf.length;
  let rms = 0;
  for (let i = 0; i < size; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / size);
  if (rms < 0.015) return -1;
  const c = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size - i; j++) c[i] += buf[j] * buf[j + i];
  }
  let d = 0;
  while (d < size - 2 && c[d] > c[d + 1]) d++;
  let max = -1;
  let pos = -1;
  for (let i = d; i < size; i++) {
    if (c[i] > max) {
      max = c[i];
      pos = i;
    }
  }
  if (pos < 8) return -1;
  return sampleRate / pos;
}

export async function hearNear(freq: number, ms = 2400): Promise<"hit" | "miss" | "error"> {
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    return "error";
  }
  const ctx = new AudioContext();
  const src = ctx.createMediaStreamSource(stream);
  const an = ctx.createAnalyser();
  an.fftSize = 2048;
  src.connect(an);
  const buf = new Float32Array(an.fftSize);
  const t0 = performance.now();
  let hits = 0;
  let samples = 0;
  return new Promise((resolve) => {
    const finish = (value: "hit" | "miss" | "error") => {
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close();
      resolve(value);
    };
    const tick = () => {
      an.getFloatTimeDomainData(buf);
      const f = autoCorrelate(buf, ctx.sampleRate);
      if (f > 80) {
        samples++;
        const ratio = f / freq;
        if (ratio > 0.94 && ratio < 1.07) hits++;
        else if (ratio > 0.47 && ratio < 0.53) hits++;
      }
      if (performance.now() - t0 > ms) finish(samples > 4 && hits >= 3 ? "hit" : "miss");
      else requestAnimationFrame(tick);
    };
    tick();
  });
}

export function Screen({
  title,
  onBack,
  children,
}: {
  title: string;
  onBack: () => void;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pt-4 pb-10">
      <header className="mb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Zpátky"
          className="grid size-14 shrink-0 place-items-center rounded-full bg-card text-ink shadow-card active:translate-y-1 active:shadow-press"
        >
          <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
            <path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      </header>
      {children}
    </div>
  );
}

export function Prompt({
  title,
  hint,
  dad,
  speech,
}: {
  title: string;
  hint: string;
  dad: string;
  speech?: string;
}) {
  return (
    <div className="mb-4 rounded-3xl border-t-8 border-terra bg-card px-4 py-4 shadow-card">
      <p className="text-xl font-extrabold leading-snug text-pretty">{title}</p>
      <p className="mt-1 text-base font-semibold text-muted">{hint}</p>
      <p className="mt-2 text-sm font-bold text-wood-deep">Pro tátu: {dad}</p>
      <button
        type="button"
        onClick={() => say(speech ?? `${title}. ${dad}`)}
        className="mt-3 min-h-12 rounded-full bg-sage px-4 py-2 text-base font-extrabold text-card"
      >
        Poslouchej
      </button>
    </div>
  );
}

export function Beads({ done, total }: { done: number; total: number }) {
  return (
    <div className="mb-3 flex justify-center gap-2" aria-label={`Kousek ${Math.min(done + 1, total)} z ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`size-3.5 rounded-full ${i < done ? "bg-sage" : i === done ? "bg-terra" : "bg-wood"}`}
        />
      ))}
    </div>
  );
}

export function Done({
  line,
  onAgain,
  onHome,
}: {
  line: string;
  onAgain: () => void;
  onHome: () => void;
}) {
  useEffect(() => {
    say(line);
  }, [line]);
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center px-5 py-10">
      <div className="rounded-3xl bg-card px-5 py-8 text-center shadow-card">
        <p className="text-sm font-extrabold tracking-wide text-terra">Hotovo</p>
        <h2 className="mt-2 text-3xl font-extrabold leading-tight text-pretty">{line}</h2>
        <div className="mt-8 flex flex-col gap-3">
          <button type="button" onClick={onAgain} className="min-h-14 rounded-full bg-terra text-lg font-extrabold text-card">
            Ještě jednou
          </button>
          <button type="button" onClick={onHome} className="min-h-14 rounded-full bg-sage-soft text-lg font-extrabold text-sage">
            Zpátky na výběr
          </button>
        </div>
      </div>
    </div>
  );
}

export function BigButton({
  children,
  onClick,
  tone = "card",
  label,
}: {
  children: ReactNode;
  onClick: () => void;
  tone?: "card" | "sage" | "terra";
  label: string;
}) {
  const cls =
    tone === "sage"
      ? "bg-sage text-card"
      : tone === "terra"
        ? "bg-terra text-card"
        : "bg-card text-ink shadow-card";
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`min-h-16 rounded-3xl px-4 py-3 text-lg font-extrabold active:translate-y-0.5 ${cls}`}
    >
      {children}
    </button>
  );
}
