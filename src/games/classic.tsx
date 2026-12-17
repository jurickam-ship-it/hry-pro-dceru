import { useEffect, useMemo, useState } from "react";
import { Beads, Done, Prompt, Screen, say } from "./kit";
import { Animal, Block, animals, type AnimalId, type Paint, type Shape } from "./toys";

function shuffle<T>(list: T[]) {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

const paints: { id: Paint; name: string }[] = [
  { id: "red", name: "červená" },
  { id: "blue", name: "modrá" },
  { id: "yellow", name: "žlutá" },
  { id: "green", name: "zelená" },
];

const shapes: { id: Shape; name: string }[] = [
  { id: "circle", name: "kolečko" },
  { id: "square", name: "čtvereček" },
  { id: "triangle", name: "trojúhelník" },
  { id: "star", name: "hvězdička" },
];

type SortRound = {
  mode: "color" | "shape";
  baskets: { id: string; name: string; paint: Paint; shape: Shape }[];
  items: { id: string; name: string; paint: Paint; shape: Shape; basket: string }[];
};

function makeSort(index: number): SortRound {
  const mode = index % 2 === 0 ? "color" : "shape";
  if (mode === "color") {
    const chosen = shuffle(paints).slice(0, 3);
    const baskets = chosen.map((p) => ({ id: p.id, name: p.name, paint: p.id, shape: "circle" as Shape }));
    const items = shuffle(
      chosen.flatMap((p) => [
        { id: `${p.id}-a`, name: p.name, paint: p.id, shape: "circle" as Shape, basket: p.id },
        { id: `${p.id}-b`, name: p.name, paint: p.id, shape: "circle" as Shape, basket: p.id },
      ]),
    );
    return { mode, baskets, items };
  }
  const chosen = shuffle(shapes).slice(0, 3);
  const baskets = chosen.map((s) => ({ id: s.id, name: s.name, paint: "yellow" as Paint, shape: s.id }));
  const items = shuffle(
    chosen.flatMap((s) => [
      { id: `${s.id}-a`, name: s.name, paint: "yellow" as Paint, shape: s.id, basket: s.id },
      { id: `${s.id}-b`, name: s.name, paint: "yellow" as Paint, shape: s.id, basket: s.id },
    ]),
  );
  return { mode, baskets, items };
}

export function SortGame({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(() => makeSort(0));
  const [picked, setPicked] = useState<string | null>(null);
  const [placed, setPlaced] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const title = round.mode === "color" ? "Dej stejné barvy do košíku" : "Dej stejné tvary do košíku";
  const dad = `Ukaž tátovi, kde je ${round.baskets[0]?.name ?? ""}.`;

  useEffect(() => {
    say(`${title}. ${dad}`);
  }, [title, dad]);

  if (done) {
    return <Done line="Šikovně. Chceš ještě jednou s tátou?" onAgain={() => { setDone(false); setStep(0); setRound(makeSort(0)); setPlaced([]); setPicked(null); }} onHome={onBack} />;
  }

  function place(basketId: string) {
    if (!picked) return;
    const item = round.items.find((it) => it.id === picked);
    if (!item) return;
    if (item.basket !== basketId) {
      setNote("Zkus jiný košík.");
      say("Zkus jiný košík.");
      return;
    }
    const next = [...placed, item.id];
    setPlaced(next);
    setPicked(null);
    setNote("");
    say("Šikovně.");
    if (next.length >= round.items.length) {
      window.setTimeout(() => {
        if (step + 1 >= 4) setDone(true);
        else {
          const n = step + 1;
          setStep(n);
          setRound(makeSort(n));
          setPlaced([]);
        }
      }, 500);
    }
  }

  return (
    <Screen title="Třídění" onBack={onBack}>
      <Prompt title={title} hint="Nejdřív ťukni na obrázek, potom na košík." dad={dad} speech={`${title}. ${dad}`} />
      <Beads done={step} total={4} />
      <div className="grid grid-cols-3 gap-3">
        {round.items.map((item) => {
          const gone = placed.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              disabled={gone}
              aria-label={item.name}
              onClick={() => {
                setPicked(item.id);
                setNote("");
              }}
              className={`grid min-h-24 place-items-center rounded-3xl bg-card shadow-card ${picked === item.id ? "ring-4 ring-terra" : ""} ${gone ? "opacity-20" : ""}`}
            >
              <Block shape={item.shape} paint={item.paint} />
            </button>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {round.baskets.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-label={b.name}
            onClick={() => place(b.id)}
            className="flex min-h-28 flex-col items-center justify-center rounded-3xl border-4 border-dashed border-wood bg-card px-1"
          >
            <Block shape={b.shape} paint={b.paint} className="size-12" />
            <span className="mt-1 text-sm font-extrabold">{b.name}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 min-h-6 text-center text-base font-extrabold text-fox">{note}</p>
    </Screen>
  );
}

export function AnimalGame({ onBack }: { onBack: () => void }) {
  const order = useMemo(() => shuffle(animals).slice(0, 4), []);
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState<AnimalId[]>(() => shuffle(animals.map((a) => a.id)).slice(0, 4));
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const current = order[step];

  useEffect(() => {
    if (!current) return;
    say(`${current.phrase} Ukaž tátovi, kde je ${current.name}.`);
    setChoices(shuffle(animals.map((a) => a.id)).slice(0, 4).includes(current.id)
      ? shuffle([current.id, ...shuffle(animals.map((a) => a.id).filter((id) => id !== current.id)).slice(0, 3)])
      : shuffle([current.id, ...shuffle(animals.map((a) => a.id).filter((id) => id !== current.id)).slice(0, 3)]));
  }, [current]);

  if (done || !current) {
    return <Done line="Šikovně. Zvířátka už znáte." onAgain={() => { setDone(false); setStep(0); }} onHome={onBack} />;
  }

  return (
    <Screen title="Zvířátka" onBack={onBack}>
      <Prompt
        title={current.phrase}
        hint="Ťukni na správné zvířátko."
        dad={`Ukaž tátovi, kde je ${current.name}.`}
        speech={`${current.phrase} Ukaž tátovi, kde je ${current.name}.`}
      />
      <Beads done={step} total={order.length} />
      <div className="grid grid-cols-2 gap-3">
        {choices.map((id) => {
          const meta = animals.find((a) => a.id === id)!;
          return (
            <button
              key={id}
              type="button"
              aria-label={meta.name}
              onClick={() => {
                if (id !== current.id) {
                  setNote(`Zkus to znovu. ${current.phrase}`);
                  say(`Zkus to znovu. ${current.phrase}`);
                  return;
                }
                say(current.yes);
                if (step + 1 >= order.length) setDone(true);
                else setStep(step + 1);
                setNote("");
              }}
              className="flex min-h-32 flex-col items-center justify-center rounded-3xl bg-card shadow-card"
            >
              <Animal id={id} className="size-20" />
              <span className="mt-1 text-base font-extrabold">{meta.name}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 min-h-6 text-center font-extrabold text-fox">{note}</p>
    </Screen>
  );
}

type Card = { uid: string; animal: AnimalId };

export function MemoryGame({ onBack }: { onBack: () => void }) {
  const [pairs, setPairs] = useState<number | null>(null);
  const [deck, setDeck] = useState<Card[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [known, setKnown] = useState<number[]>([]);
  const [lock, setLock] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (pairs === null) say("Pexeso s tátou. Vyber, kolik dvojic chcete najít.");
    else say("Najdi stejné dvojice. Ukaž tátovi, kde jsou dvě stejné.");
  }, [pairs]);

  function start(n: number) {
    const picked = shuffle(animals).slice(0, n);
    const cards = shuffle(
      picked.flatMap((a) => [
        { uid: `${a.id}-1`, animal: a.id },
        { uid: `${a.id}-2`, animal: a.id },
      ]),
    );
    setPairs(n);
    setDeck(cards);
    setOpen([]);
    setKnown([]);
    setDone(false);
  }

  if (done) {
    return <Done line="Výborně, všechny dvojice!" onAgain={() => setPairs(null)} onHome={onBack} />;
  }

  if (pairs === null) {
    return (
      <Screen title="Pexeso" onBack={onBack}>
        <Prompt title="Pexeso s tátou" hint="Vyber, kolik dvojic chcete najít." dad="Ukaž tátovi, kolik dvojic chcete." speech="Pexeso s tátou. Vyber, kolik dvojic chcete najít." />
        <div className="grid gap-3">
          {[3, 4, 6].map((n) => (
            <button key={n} type="button" onClick={() => start(n)} className="flex min-h-20 items-center justify-between rounded-3xl bg-card px-5 shadow-card">
              <span className="flex">
                {animals.slice(0, Math.min(3, n)).map((a) => (
                  <Animal key={a.id} id={a.id} className="size-12" />
                ))}
              </span>
              <span className="text-xl font-extrabold">{n} dvojice</span>
            </button>
          ))}
        </div>
      </Screen>
    );
  }

  function flip(index: number) {
    if (lock || known.includes(index) || open.includes(index)) return;
    const next = [...open, index];
    setOpen(next);
    if (next.length < 2) return;
    const [a, b] = next;
    setLock(true);
    if (deck[a].animal === deck[b].animal) {
      const found = [...known, a, b];
      window.setTimeout(() => {
        setKnown(found);
        setOpen([]);
        setLock(false);
        say("Šikovně.");
        if (found.length >= deck.length) {
          say("Výborně, všechny dvojice!");
          setDone(true);
        }
      }, 450);
    } else {
      const nameA = animals.find((x) => x.id === deck[a].animal)?.name;
      const nameB = animals.find((x) => x.id === deck[b].animal)?.name;
      window.setTimeout(() => {
        setOpen([]);
        setLock(false);
        say(`${nameA} a ${nameB}. Ještě hledáme.`);
      }, 900);
    }
  }

  return (
    <Screen title="Pexeso" onBack={onBack}>
      <Prompt title="Najdi stejné dvojice" hint="Ukaž tátovi, kde jsou dvě stejné." dad="Pojmenujte obě otočené karty." speech="Najdi stejné dvojice. Ukaž tátovi, kde jsou dvě stejné." />
      <div className={`grid gap-2 ${pairs > 4 ? "grid-cols-3" : "grid-cols-3"}`}>
        {deck.map((card, index) => {
          const face = open.includes(index) || known.includes(index);
          const meta = animals.find((a) => a.id === card.animal)!;
          return (
            <button
              key={card.uid}
              type="button"
              aria-label={face ? meta.name : "Kartička"}
              onClick={() => flip(index)}
              className={`grid aspect-square place-items-center rounded-2xl shadow-card ${face ? "bg-card" : "bg-terra"} ${known.includes(index) ? "ring-4 ring-sage" : ""}`}
            >
              {face ? <Animal id={card.animal} className="size-14" /> : <span className="size-6 rounded-full bg-card/80" />}
            </button>
          );
        })}
      </div>
    </Screen>
  );
}

const counts = [1, 2, 3, 4, 5];

export function CountGame({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const count = counts[step];
  const animal = animals[step % animals.length];

  useEffect(() => {
    setTouched([]);
    say(`Kolik jich je? Spočítej a ťukni na číslo. Ukaž tátovi číslo ${count}.`);
  }, [count]);

  if (done) {
    return <Done line="Šikovně. Umíte počítat spolu." onAgain={() => { setDone(false); setStep(0); }} onHome={onBack} />;
  }

  function guess(n: number) {
    if (touched.length < count) {
      setNote("Nejdřív se dotkni každého.");
      say("Nejdřív se dotkni každého.");
      return;
    }
    if (n !== count) {
      setNote("Zkus jiné číslo.");
      say("Zkus jiné číslo.");
      return;
    }
    say(`Ano, je jich ${count}.`);
    if (step + 1 >= counts.length) setDone(true);
    else setStep(step + 1);
    setNote("");
  }

  return (
    <Screen title="Počítání" onBack={onBack}>
      <Prompt title="Kolik jich je?" hint="Nejdřív se každého dotkni, potom ťukni na číslo." dad={`Ukaž tátovi číslo ${count}.`} speech={`Kolik jich je? Spočítej a ťukni na číslo. Ukaž tátovi číslo ${count}.`} />
      <Beads done={step} total={counts.length} />
      <div className="mb-4 flex flex-wrap justify-center gap-2">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${animal.name} ${i + 1}`}
            onClick={() => setTouched((t) => (t.includes(i) ? t : [...t, i]))}
            className={`rounded-3xl bg-card p-2 shadow-card ${touched.includes(i) ? "ring-4 ring-sage" : ""}`}
          >
            <Animal id={animal.id} />
          </button>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-2">
        {counts.map((n) => (
          <button key={n} type="button" aria-label={String(n)} onClick={() => guess(n)} className="grid min-h-16 place-items-center rounded-2xl bg-card text-2xl font-extrabold shadow-card">
            {n}
          </button>
        ))}
      </div>
      <p className="mt-3 min-h-6 text-center font-extrabold text-fox">{note}</p>
    </Screen>
  );
}
