import { useEffect, useState } from "react";
import { Beads, Done, Prompt, Screen, say } from "./kit";
import { Animal, type AnimalId } from "./toys";

const hides: { id: AnimalId; name: string; where: string }[] = [
  { id: "dog", name: "pejsek", where: "za keřem" },
  { id: "cat", name: "kočička", where: "u květin" },
  { id: "horse", name: "koník", where: "za stromem" },
];

export function GardenGame({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(0);
  const [spot, setSpot] = useState(() => Math.floor(Math.random() * 6));
  const [open, setOpen] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const item = hides[step];

  useEffect(() => {
    setSpot(Math.floor(Math.random() * 6));
    setOpen(null);
    setNote("");
    if (item) say(`Kde se schoval ${item.name}?`);
  }, [item]);

  if (done || !item) {
    return (
      <Done
        line="Našli jste je. Zahrada je zase tichá."
        onAgain={() => {
          setDone(false);
          setStep(0);
        }}
        onHome={onBack}
      />
    );
  }

  function look(index: number) {
    setOpen(index);
    if (index !== spot) {
      setNote("Tady ne. Zkus jiný keř.");
      say("Tady ne.");
      return;
    }
    say(`Tady je ${item.name}.`);
    window.setTimeout(() => {
      if (step + 1 >= hides.length) setDone(true);
      else setStep(step + 1);
    }, 700);
  }

  return (
    <Screen title="Schovka" onBack={onBack}>
      <Prompt title={`Kde je ${item.name}?`} hint="Ťukni na keř. Nespěcháme." dad={`Schovává se ${item.where}. Neříkejte to hned.`} speech={`Kde se schoval ${item.name}?`} />
      <Beads done={step} total={hides.length} />
      <div className="rounded-3xl bg-sage-soft p-3">
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 6 }, (_, i) => {
            const found = open === i && i === spot;
            return (
              <button
                key={i}
                type="button"
                aria-label={found ? item.name : "Keř"}
                onClick={() => look(i)}
                className="grid aspect-square place-items-center rounded-full bg-sage text-card shadow-card"
              >
                {found ? <Animal id={item.id} className="size-14" /> : <Bush />}
              </button>
            );
          })}
        </div>
      </div>
      <p className="mt-3 min-h-6 text-center font-extrabold">{note}</p>
    </Screen>
  );
}

function Bush() {
  return (
    <svg viewBox="0 0 64 64" className="size-14" aria-hidden="true">
      <ellipse cx="32" cy="40" rx="22" ry="14" fill="#2f5340" />
      <circle cx="24" cy="30" r="12" fill="#3f6b52" />
      <circle cx="40" cy="28" r="14" fill="#4e7d60" />
      <circle cx="32" cy="24" r="10" fill="#6b9478" />
    </svg>
  );
}

const pieces = [
  { id: "roof", label: "střecha" },
  { id: "wall", label: "stěny" },
  { id: "door", label: "dveře" },
  { id: "sun", label: "sluníčko" },
] as const;

type PieceId = (typeof pieces)[number]["id"];

export function PuzzleGame({ onBack }: { onBack: () => void }) {
  const [placed, setPlaced] = useState<PieceId[]>([]);
  const [picked, setPicked] = useState<PieceId | null>(null);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    say("Slož domeček. Nejdřív kousek, potom jeho místo.");
  }, []);

  if (done) {
    return <Done line="Domeček stojí. Krásně jste to složili." onAgain={() => { setDone(false); setPlaced([]); setPicked(null); }} onHome={onBack} />;
  }

  function put(id: PieceId) {
    if (!picked) {
      setNote("Nejdřív vezmi kousek dole.");
      return;
    }
    if (picked !== id) {
      setNote("Tady to není.");
      say("Tady to není.");
      return;
    }
    const next = [...placed, id];
    setPlaced(next);
    setPicked(null);
    setNote("");
    say("Šikovně.");
    if (next.length >= pieces.length) {
      say("Hotovo, končíme. Chceš ještě jednou s tátou?");
      setDone(true);
    }
  }

  return (
    <Screen title="Skládačka" onBack={onBack}>
      <Prompt title="Slož domeček" hint="Ťukni na kousek, potom na jeho místo." dad="Není to na čas. Když trefí vedle, jen řekněte „zkus jiné místo“." speech="Slož domeček. Nejdřív kousek, potom jeho místo." />
      <div className="grid grid-cols-2 gap-3 rounded-3xl bg-card p-3 shadow-card">
        {pieces.map((piece) => {
          const on = placed.includes(piece.id);
          return (
            <button
              key={piece.id}
              type="button"
              aria-label={piece.label}
              onClick={() => put(piece.id)}
              className={`grid min-h-28 place-items-center rounded-2xl border-2 border-dashed border-wood ${on ? "bg-sage-soft" : "bg-paper"}`}
            >
              {on ? <Piece id={piece.id} /> : <span className="text-sm font-extrabold text-muted">{piece.label}</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {pieces.map((piece) => {
          const used = placed.includes(piece.id);
          return (
            <button
              key={piece.id}
              type="button"
              disabled={used}
              aria-label={`Vezmi ${piece.label}`}
              onClick={() => setPicked(piece.id)}
              className={`grid min-h-20 place-items-center rounded-2xl bg-card shadow-card ${picked === piece.id ? "ring-4 ring-terra" : ""} ${used ? "opacity-20" : ""}`}
            >
              <Piece id={piece.id} />
            </button>
          );
        })}
      </div>
      <p className="mt-3 min-h-6 text-center font-extrabold">{note}</p>
    </Screen>
  );
}

function Piece({ id }: { id: PieceId }) {
  return (
    <svg viewBox="0 0 64 64" className="size-14" aria-hidden="true">
      {id === "roof" && <path d="M8 40 32 12l24 28H8z" fill="#c4622d" stroke="#2a2118" strokeWidth="2" />}
      {id === "wall" && <rect x="14" y="16" width="36" height="32" rx="4" fill="#f4e2c8" stroke="#2a2118" strokeWidth="2" />}
      {id === "door" && <path d="M24 14h16v36H24z" fill="#8a6840" stroke="#2a2118" strokeWidth="2" />}
      {id === "sun" && (
        <>
          <circle cx="32" cy="32" r="12" fill="#e2b143" stroke="#2a2118" strokeWidth="2" />
          <path d="M32 8v8M32 48v8M8 32h8M48 32h8M14 14l6 6M44 44l6 6M14 50l6-6M44 20l6-6" stroke="#e2b143" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
