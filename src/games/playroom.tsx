import { useEffect, useState } from "react";
import { AnimalGame, CountGame, MemoryGame, SortGame } from "./classic";
import { FluteGame } from "./flute";
import { GardenGame, PuzzleGame } from "./fresh";
import { say, Screen, useSave, type Save, type Screen as ScreenId } from "./kit";
import { improvements } from "./notes";
import { Animal, Block } from "./toys";

const games: { id: ScreenId; title: string; desc: string; fresh?: boolean }[] = [
  { id: "sort", title: "Třídění", desc: "Barvy a tvary do košíků" },
  { id: "animals", title: "Zvířátka", desc: "Kdo dělá bú?" },
  { id: "memory", title: "Pexeso", desc: "Najdi stejné dvojice" },
  { id: "count", title: "Počítání", desc: "Spočítej do pěti" },
  { id: "garden", title: "Schovka", desc: "Kde je pejsek v zahradě?", fresh: true },
  { id: "puzzle", title: "Skládačka", desc: "Slož dřevěný domeček", fresh: true },
];

export function Playroom() {
  const { save, setSave } = useSave();
  const [screen, setScreen] = useState<ScreenId>("home");

  function open(id: ScreenId) {
    setSave((s) => ({ ...s, last: id }));
    setScreen(id);
  }

  if (screen === "sort") return <SortGame onBack={() => setScreen("home")} />;
  if (screen === "animals") return <AnimalGame onBack={() => setScreen("home")} />;
  if (screen === "memory") return <MemoryGame onBack={() => setScreen("home")} />;
  if (screen === "count") return <CountGame onBack={() => setScreen("home")} />;
  if (screen === "garden") return <GardenGame onBack={() => setScreen("home")} />;
  if (screen === "puzzle") return <PuzzleGame onBack={() => setScreen("home")} />;
  if (screen === "flute") {
    return (
      <FluteGame
        done={save.fluteDone}
        openAll={save.openAll}
        listen={save.listen}
        onBack={() => setScreen("home")}
        onPass={(id) =>
          setSave((s) => ({
            ...s,
            fluteDone: s.fluteDone.includes(id) ? s.fluteDone : [...s.fluteDone, id],
          }))
        }
      />
    );
  }
  if (screen === "dad") return <Dad save={save} setSave={setSave} onBack={() => setScreen("home")} />;
  return <Home save={save} onOpen={open} />;
}

function Home({ save, onOpen }: { save: Save; onOpen: (id: ScreenId) => void }) {
  useEffect(() => {
    say("Vyber si hru. Hrajeme spolu, klidně a bez spěchu.");
  }, []);
  const last = games.find((g) => g.id === save.last) ?? (save.last === "flute" ? { id: "flute" as const, title: "Flétna", desc: "" } : null);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pt-8 pb-10">
      <p className="text-sm font-extrabold tracking-wide text-terra">Pro Stelu a tátu</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight">Hry s tátou</h1>
      <p className="mt-2 text-lg font-semibold text-muted">Hrajeme spolu, klidně a bez spěchu.</p>

      {last && (
        <button type="button" onClick={() => onOpen(last.id)} className="mt-5 min-h-14 rounded-full bg-sage px-5 text-lg font-extrabold text-card">
          Pokračovat: {last.title}
        </button>
      )}

      <button
        type="button"
        onClick={() => onOpen("flute")}
        className="mt-4 rounded-3xl border-t-8 border-wood bg-card px-4 py-4 text-left shadow-card"
      >
        <span className="flex items-center gap-3">
          <MiniFlute />
          <span>
            <span className="block text-sm font-extrabold text-wood-deep">S Lízou</span>
            <span className="mt-1 block text-2xl font-extrabold">Zobcová flétna</span>
            <span className="mt-1 block text-base text-muted">Nejdřív dech a držení, potom há, á a gé.</span>
          </span>
        </span>
      </button>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {games.map((game) => (
          <button key={game.id} type="button" onClick={() => onOpen(game.id)} className="flex min-h-36 flex-col items-start rounded-3xl bg-card p-3 text-left shadow-card">
            <span className="flex w-full items-start justify-between">
              <Mark id={game.id} />
              {game.fresh ? <span className="rounded-full bg-terra px-2 py-0.5 text-xs font-extrabold text-card">Nová</span> : null}
            </span>
            <span className="mt-2 text-lg font-extrabold">{game.title}</span>
            <span className="text-sm font-semibold text-muted">{game.desc}</span>
          </button>
        ))}
      </div>

      <button type="button" onClick={() => onOpen("dad")} className="mt-6 text-sm font-extrabold text-wood-deep">
        Pro tátu
      </button>
      <p className="mt-2 text-sm font-bold text-muted">Bez bodů a bez reklam. Zvuk zůstává v tomhle telefonu.</p>
    </main>
  );
}

function Mark({ id }: { id: ScreenId }) {
  if (id === "animals" || id === "garden") return <Animal id={id === "garden" ? "dog" : "cow"} className="size-12" />;
  if (id === "sort") return <Block shape="circle" paint="red" className="size-12" />;
  if (id === "memory") return <Block shape="star" paint="blue" className="size-12" />;
  if (id === "count") return <Block shape="square" paint="green" className="size-12" />;
  return <Block shape="triangle" paint="yellow" className="size-12" />;
}

function MiniFlute() {
  return (
    <svg viewBox="0 0 48 48" className="size-12 shrink-0" aria-hidden="true">
      <rect x="18" y="4" width="12" height="40" rx="6" fill="#f4e2c8" stroke="#2a2118" strokeWidth="2" />
      <circle cx="24" cy="16" r="2.2" fill="#2a2118" />
      <circle cx="24" cy="24" r="2.2" fill="#2a2118" />
      <circle cx="24" cy="32" r="2.2" fill="#fff9f2" stroke="#2a2118" strokeWidth="1.4" />
    </svg>
  );
}

function Dad({
  save,
  setSave,
  onBack,
}: {
  save: Save;
  setSave: (next: Save | ((s: Save) => Save)) => void;
  onBack: () => void;
}) {
  const [show, setShow] = useState(false);
  if (!show) {
    return (
      <Screen title="Pro tátu" onBack={onBack}>
        <p className="text-lg font-semibold text-pretty">Tohle čte táta. Stela, vrať se na hry.</p>
        <button type="button" onClick={onBack} className="mt-4 min-h-14 w-full rounded-full bg-sage text-lg font-extrabold text-card">
          Zpátky na hry
        </button>
        <button type="button" onClick={() => setShow(true)} className="mt-6 text-sm font-extrabold text-wood-deep">
          Pokračovat, jsem táta
        </button>
      </Screen>
    );
  }

  function toggle(key: "speech" | "openAll" | "listen" | "quiet") {
    setSave((s) => ({ ...s, [key]: !s[key] }));
  }

  const rows: { key: "speech" | "openAll" | "listen" | "quiet"; label: string; on: string; off: string }[] = [
    { key: "speech", label: "Řeč Lízy", on: "zapnutá", off: "vypnutá" },
    { key: "quiet", label: "Tiché tóny", on: "potichu", off: "normálně" },
    { key: "openAll", label: "Všechny lekce", on: "otevřené", off: "postupně" },
    { key: "listen", label: "Opravdová flétna", on: "poslouchám", off: "táta potvrdí" },
  ];

  return (
    <Screen title="Pro tátu" onBack={onBack}>
      <div className="mb-6 flex flex-col gap-2">
        {rows.map((row) => (
          <button key={row.key} type="button" onClick={() => toggle(row.key)} className="flex min-h-14 items-center justify-between rounded-2xl bg-card px-4 shadow-card">
            <span className="font-extrabold">{row.label}</span>
            <span className="text-sm font-extrabold text-terra">{save[row.key] ? row.on : row.off}</span>
          </button>
        ))}
      </div>
      <h2 className="text-xl font-extrabold">50 vylepšení ze stávající verze</h2>
      <p className="mt-1 mb-3 text-sm font-semibold text-muted">Z repa hry-pro-dceru. Tahle verze už má schovku, skládačku a pokračování.</p>
      <ol className="flex flex-col gap-3">
        {improvements.map((item, i) => (
          <li key={item.title} className="rounded-2xl bg-card px-4 py-3 shadow-card">
            <p className="text-sm font-extrabold text-terra">{i + 1}. {item.title}</p>
            <p className="mt-1 text-sm font-semibold leading-snug text-ink">{item.text}</p>
          </li>
        ))}
      </ol>
    </Screen>
  );
}
