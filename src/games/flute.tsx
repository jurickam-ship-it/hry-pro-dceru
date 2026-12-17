import { useEffect, useRef, useState } from "react";
import { BigButton, Prompt, Screen, hearNear, playTone, playTune, say } from "./kit";
import { Recorder } from "./toys";

type Fingers = { thumb: boolean; h1: boolean; h2: boolean; h3: boolean };

export const notes = {
  G: { id: "G", name: "gé", speak: "gé", freq: 783.99, fingers: { thumb: true, h1: true, h2: true, h3: true }, cover: "Palec, lísteček, kytka a houbička." },
  A: { id: "A", name: "á", speak: "á", freq: 880, fingers: { thumb: true, h1: true, h2: true, h3: false }, cover: "Palec, lísteček a kytka." },
  H: { id: "H", name: "há", speak: "há", freq: 987.77, fingers: { thumb: true, h1: true, h2: false, h3: false }, cover: "Palec a lísteček." },
  C: { id: "C", name: "cé", speak: "vysoké cé", freq: 1046.5, fingers: { thumb: true, h1: false, h2: false, h3: false }, cover: "Jen palec." },
} as const;

type NoteId = keyof typeof notes;

const lessons: { id: string; title: string; kicker: string; text: string; needs: string[]; dad: string }[] = [
  { id: "dech", title: "Svíčka", kicker: "Dech", text: "Foukej jemně, ať plamínek tančí.", needs: [], dad: "Cíl je dlouhý jemný výdech, ne síla. Pochvalte „jemně“." },
  { id: "drzeni", title: "Jak ji držet", kicker: "Ruce", text: "Levá ruka nahoře, palec vzadu.", needs: ["dech"], dad: "Levá ruka je blíž k puse. Palec zakrývá dírku vzadu. Pravá ruka zatím jen drží." },
  { id: "h", title: "Tón há", kicker: "První tón", text: "Palec a lísteček.", needs: ["drzeni"], dad: "Há zní jako H5. Palec a ukazováček levé ruky. Ostatní dírky otevřené." },
  { id: "a", title: "Tón á", kicker: "Druhý tón", text: "Přibude kytka.", needs: ["h"], dad: "K há přibude prostředník. Á je nižší než há. Porovnejte je sluchem." },
  { id: "g", title: "Tón gé", kicker: "Třetí tón", text: "A ještě houbička.", needs: ["a"], dad: "Prsteníček levé ruky. Gé je ze tří tónů nejnižší. Pravá ruka pořád odpočívá." },
  { id: "ozvena", title: "Ozvěna", kicker: "Poslouchej", text: "Líza zahraje, ty to zopakuješ.", needs: ["g"], dad: "Nechte doznít Lízu a teprve potom hrajte. Jedna ozvěna stačí. Netrestejte rytmus." },
  { id: "buchty", title: "Buchtičky", kicker: "Písnička", text: "Há, á a gé.", needs: ["ozvena"], dad: "Melodie: H A G, H A G, G G G G, A A A A, H A G. Slova buchtičky, ještě teplé." },
  { id: "c", title: "Vysoké cé", kicker: "Nový tón", text: "Jenom palec.", needs: ["buchty"], dad: "C6, jen palec. Tón se snadno přefoukne. Ještě míň vzduchu." },
  { id: "pes", title: "Skákal pes", kicker: "Písnička", text: "Čtyři tóny levé ruky.", needs: ["c"], dad: "Začátečnická verze na G A H C. Slova „Skákal pes přes oves“ zůstávají." },
  { id: "kocka", title: "Kočička", kicker: "Ještě písnička", text: "Znovu há, á a gé.", needs: ["buchty"], dad: "Žádný nový prstoklad, jen delší fráze. Jedna písnička denně stačí." },
];

const songs: Record<string, { note: NoteId; syllable: string }[]> = {
  buchty: [
    ["H", "Buch"], ["A", "tič"], ["G", "ky"],
    ["H", "buch"], ["A", "tič"], ["G", "ky"],
    ["G", "ješ"], ["G", "tě"], ["G", "tep"], ["G", "lé"],
    ["A", "ješ"], ["A", "tě"], ["A", "tep"], ["A", "lé"],
    ["H", "buch"], ["A", "tič"], ["G", "ky"],
  ].map(([note, syllable]) => ({ note: note as NoteId, syllable })),
  pes: [
    ["G", "Ská"], ["A", "kal"], ["H", "pes"], ["C", "přes"],
    ["C", "o"], ["H", "ves"], ["A", "přes"], ["G", "ze"],
    ["G", "le"], ["A", "nou"], ["H", "lou"], ["C", "ku"],
  ].map(([note, syllable]) => ({ note: note as NoteId, syllable })),
  kocka: [
    ["H", "Má"], ["A", "me"], ["G", "koč"], ["A", "ku"],
    ["H", "mňau"], ["H", "mňau"], ["H", "mňau"],
    ["A", "rá"], ["A", "da"], ["A", "spí"],
    ["H", "mňau"], ["H", "mňau"], ["H", "mňau"],
  ].map(([note, syllable]) => ({ note: note as NoteId, syllable })),
};

function openLesson(id: string, done: string[], openAll: boolean) {
  if (openAll) return true;
  const lesson = lessons.find((l) => l.id === id);
  return lesson ? lesson.needs.every((need) => done.includes(need)) : false;
}

export function FluteGame({
  done,
  openAll,
  listen,
  onPass,
  onBack,
}: {
  done: string[];
  openAll: boolean;
  listen: boolean;
  onPass: (id: string) => void;
  onBack: () => void;
}) {
  const [id, setId] = useState<string | null>(null);
  const lesson = lessons.find((l) => l.id === id);

  if (!lesson) {
    const next = lessons.find((l) => !done.includes(l.id) && openLesson(l.id, done, openAll));
    return (
      <Screen title="Flétna" onBack={onBack}>
        <p className="mb-4 text-base font-semibold text-muted">
          Pořadí: dech, držení, há, á, gé, ozvěna, písnička. Vysoké cé až potom. Jedna lekce denně stačí.
        </p>
        <ul className="flex flex-col gap-2">
          {lessons.map((item) => {
            const open = openLesson(item.id, done, openAll);
            const passed = done.includes(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={!open}
                  onClick={() => setId(item.id)}
                  className={`flex w-full min-h-16 items-center justify-between rounded-3xl px-4 py-3 text-left shadow-card ${open ? "bg-card" : "bg-wood/40 text-muted"}`}
                >
                  <span>
                    <span className="block text-sm font-extrabold text-wood-deep">{item.kicker}</span>
                    <span className="block text-lg font-extrabold">{item.title}</span>
                  </span>
                  <span className="text-sm font-extrabold">{passed ? "hotovo" : open ? "jdeme" : "potom"}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {next ? <p className="mt-4 text-sm font-bold text-sage">Dnes stačí: {next.title}.</p> : <p className="mt-4 text-sm font-bold text-sage">Všechny kousky už máte. Můžete je opakovat.</p>}
      </Screen>
    );
  }

  const pass = () => {
    onPass(lesson.id);
    setId(null);
  };

  if (lesson.id === "dech") return <Breath onBack={() => setId(null)} onPass={pass} />;
  if (lesson.id === "drzeni") return <Grip onBack={() => setId(null)} onPass={pass} />;
  if (lesson.id === "ozvena") return <Echo onBack={() => setId(null)} onPass={pass} listen={listen} />;
  if (lesson.id in songs) return <Song id={lesson.id} title={lesson.title} dad={lesson.dad} onBack={() => setId(null)} onPass={pass} />;
  const note = lesson.id === "h" ? notes.H : lesson.id === "a" ? notes.A : lesson.id === "g" ? notes.G : notes.C;
  return <ToneLesson note={note} dad={lesson.dad} title={lesson.title} onBack={() => setId(null)} onPass={pass} listen={listen} />;
}

function Breath({ onBack, onPass }: { onBack: () => void; onPass: () => void }) {
  const [hits, setHits] = useState(0);
  const [holding, setHolding] = useState(false);
  const downRef = useRef<number | null>(null);
  const [note, setNote] = useState("Foukej jemně, ať svíčka hoří.");
  useEffect(() => {
    say("Foukej jemně, ať svíčka hoří. Ne moc silně.");
  }, []);

  function release() {
    const start = downRef.current;
    if (start === null) return;
    downRef.current = null;
    setHolding(false);
    const sec = (Date.now() - start) / 1000;
    if (sec < 0.45) {
      setNote("To byl jen ťuk. Foukej déle.");
      say("To byl jen ťuk. Foukej déle.");
      return;
    }
    if (sec > 2.6) {
      setNote("Míň foukej.");
      say("Míň foukej.");
      return;
    }
    const next = hits + 1;
    setHits(next);
    if (next >= 3) {
      say("Dech byl jemný. Líza ti tleská. Jedna lekce stačí.");
      onPass();
      return;
    }
    setNote("Šikovně. Ještě jednou, stejně jemně.");
    say("Šikovně. Ještě jednou.");
  }

  return (
    <Screen title="Svíčka" onBack={onBack}>
      <Prompt title="Foukej jemně" hint="Podrž tlačítko tak dlouho, jak foukáš. Ne moc silně." dad="Když nemáte flétnu, tlačítko stačí. Se zapnutým mikrofonem v nastavení tátu nic nenahrazuje u síly dechu — hlídejte to vy." speech="Foukej jemně, ať svíčka hoří. Ne moc silně." />
      <div className="grid place-items-center py-4">
        <div className={`h-28 w-16 rounded-full bg-terra transition-transform ${holding ? "scale-y-110" : "scale-y-75 opacity-80"}`} />
        <p className="mt-2 text-sm font-extrabold text-wood-deep">Svíčka · {hits} / 3</p>
      </div>
      <button
        type="button"
        onPointerDown={() => {
          downRef.current = Date.now();
          setHolding(true);
        }}
        onPointerUp={release}
        onPointerLeave={release}
        className="min-h-20 w-full rounded-full bg-terra text-xl font-extrabold text-card"
      >
        Foukej
      </button>
      <p className="mt-3 text-center font-extrabold">{note}</p>
    </Screen>
  );
}

function Grip({ onBack, onPass }: { onBack: () => void; onPass: () => void }) {
  const [step, setStep] = useState(0);
  const [note, setNote] = useState("");
  useEffect(() => {
    say("Levá ruka je nahoře, blízko pusy.");
  }, []);
  const ask = step === 0;
  return (
    <Screen title="Jak ji držet" onBack={onBack}>
      <Prompt title={ask ? "Kde je levá ruka?" : "Kde je palec?"} hint={ask ? "Levá je blízko pusy." : "Palec schováme vzadu."} dad="Pravá ruka je dole a zatím jen drží." speech={ask ? "Kde je levá ruka?" : "Palec schováme vzadu. Na obrázku je vedle, ať ho vidíme."} />
      <div className="grid gap-3">
        {ask ? (
          <>
            <BigButton label="Tady nahoře" tone="sage" onClick={() => { setStep(1); setNote("Levá ruka je nahoře."); say("Levá ruka je nahoře."); }}>Tady nahoře</BigButton>
            <BigButton label="Uprostřed" onClick={() => { setNote("Levá ruka je nahoře."); say("Levá ruka je nahoře."); }}>Uprostřed</BigButton>
            <BigButton label="Dole jen drží" onClick={() => { setNote("Dole jen drží pravá."); say("Pravá ruka je dole a zatím jen drží."); }}>Dole jen drží</BigButton>
          </>
        ) : (
          <>
            <BigButton label="Vzadu" tone="sage" onClick={() => { say("Levá nahoře, palec vzadu, pravá odpočívá. Tak se flétna drží."); onPass(); }}>Vzadu, schovaný</BigButton>
            <BigButton label="Vpředu na dírkách" onClick={() => { setNote("Palec je vzadu."); say("Palec schováme vzadu."); }}>Vpředu na dírkách</BigButton>
          </>
        )}
      </div>
      <p className="mt-3 text-center font-extrabold">{note}</p>
    </Screen>
  );
}

function ToneLesson({
  note,
  title,
  dad,
  listen,
  onBack,
  onPass,
}: {
  note: (typeof notes)[NoteId];
  title: string;
  dad: string;
  listen: boolean;
  onBack: () => void;
  onPass: () => void;
}) {
  const [hits, setHits] = useState(0);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    say(`Poslouchej tón ${note.speak}. ${note.cover}`);
  }, [note]);

  async function checkMic() {
    setBusy(true);
    setMsg("Poslouchám flétnu…");
    const heard = await hearNear(note.freq);
    setBusy(false);
    if (heard === "error") {
      setMsg("Mikrofon nejde použít. Táta může potvrdit prstem.");
      return;
    }
    if (heard === "miss") {
      setMsg("Tohle ještě není ono. Ještě jednou, jemně.");
      return;
    }
    praise();
  }

  function praise() {
    const next = hits + 1;
    setHits(next);
    if (next >= 2) {
      say(`Tón ${note.speak} už Líza zná. ${note.cover}`);
      onPass();
      return;
    }
    setMsg(`Ano. Tón ${note.speak}. Zkus druhý.`);
    say(`To je ${note.speak}. Zkus druhý.`);
  }

  return (
    <Screen title={title} onBack={onBack}>
      <Prompt title={`Tón ${note.speak}`} hint={note.cover} dad={dad} speech={`Poslouchej tón ${note.speak}. ${note.cover}`} />
      <div className="mb-3 flex justify-center">
        <Recorder fingers={note.fingers} />
      </div>
      <div className="grid gap-3">
        <BigButton label="Poslouchej" tone="sage" onClick={() => { playTone(note.freq, 0.9); say(`Takhle zní ${note.speak}.`); }}>Poslouchej</BigButton>
        {listen && (
          <BigButton label="Zahraj na flétnu" onClick={() => void checkMic()}>
            {busy ? "Poslouchám…" : "Zahraj na flétnu"}
          </BigButton>
        )}
        <BigButton label="Táta to slyšel" tone="terra" onClick={praise}>Táta to slyšel</BigButton>
      </div>
      <p className="mt-3 text-center font-extrabold">{msg}</p>
    </Screen>
  );
}

function Echo({ onBack, onPass, listen }: { onBack: () => void; onPass: () => void; listen: boolean }) {
  const [msg, setMsg] = useState("Nejdřív Líza.");
  const seq = [notes.H, notes.A, notes.G];
  useEffect(() => {
    say("Poslouchej.");
  }, []);
  async function liza() {
    setMsg("Líza hraje. Há, á, gé.");
    await playTune(seq.map((n) => ({ freq: n.freq })), 0.7);
    setMsg("Teď ty.");
    say("Teď ty.");
  }
  return (
    <Screen title="Ozvěna" onBack={onBack}>
      <Prompt title="Líza zahraje, ty to zopakuješ" hint="Há, á a gé." dad="Nechte doznít Lízu. Netrestejte rytmus." speech="Poslouchej." />
      <p className="mb-3 text-center text-2xl font-extrabold">{seq.map((n) => n.name).join(" · ")}</p>
      <div className="grid gap-3">
        <BigButton label="Líza, ještě jednou" tone="sage" onClick={() => void liza()}>Líza, ještě jednou</BigButton>
        {listen && <BigButton label="Teď já na flétnu" onClick={() => setMsg("Táta poslouchá. Jedna ozvěna stačí, tlačítko dole potvrdí.")}>Teď já</BigButton>}
        <BigButton label="Táta to slyšel" tone="terra" onClick={() => { say("Ozvěna se povedla. Há, á a gé už jdou za sebou."); onPass(); }}>Táta to slyšel</BigButton>
      </div>
      <p className="mt-3 text-center font-extrabold">{msg}</p>
    </Screen>
  );
}

function Song({
  id,
  title,
  dad,
  onBack,
  onPass,
}: {
  id: string;
  title: string;
  dad: string;
  onBack: () => void;
  onPass: () => void;
}) {
  const steps = songs[id];
  const [at, setAt] = useState(-1);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const line = id === "buchty" ? "Buchtičky. Há, á a gé." : id === "pes" ? "Skákal pes. Gé, á, há a vysoké cé." : "Kočička. Há, á a gé.";
    say(line);
  }, [id]);

  async function play() {
    if (playing) return;
    setPlaying(true);
    for (let i = 0; i < steps.length; i++) {
      setAt(i);
      playTone(notes[steps[i].note].freq, 0.42);
      await new Promise((r) => window.setTimeout(r, 520));
    }
    setAt(-1);
    setPlaying(false);
    say("Krásně. Chceš ještě kousek?");
  }

  return (
    <Screen title={title} onBack={onBack}>
      <Prompt title={title} hint="Nejdřív poslouchej, potom zahraj s tátou." dad={dad} />
      <p className="mb-4 text-center text-4xl font-extrabold">{at >= 0 ? steps[at].syllable : "…"}</p>
      <p className="mb-4 text-center text-sm font-bold text-muted">{at >= 0 ? notes[steps[at].note].name : "tón se ukáže, až Líza hraje"}</p>
      <div className="grid gap-3">
        <BigButton label="Poslouchej písničku" tone="sage" onClick={() => void play()}>{playing ? "Hraje…" : "Poslouchej"}</BigButton>
        <BigButton label="Zvládli jsme ji" tone="terra" onClick={() => {
          const line = id === "buchty" ? "Buchtičky. Krásně jste to zvládli spolu. Jedna písnička stačí." : id === "pes" ? "Skákal pes. Krásně jste to zvládli spolu. Jedna písnička stačí." : "Kočička. Krásně jste to zvládli spolu. Jedna písnička stačí.";
          say(line);
          onPass();
        }}>Zvládli jsme ji</BigButton>
      </div>
    </Screen>
  );
}
