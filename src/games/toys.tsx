export type AnimalId = "cow" | "dog" | "cat" | "chicken" | "pig" | "horse";

export const animals: { id: AnimalId; name: string; phrase: string; yes: string }[] = [
  { id: "cow", name: "kráva", phrase: "Kdo dělá bú?", yes: "Ano, kráva dělá bú." },
  { id: "dog", name: "pejsek", phrase: "Kdo dělá haf haf?", yes: "Ano, pejsek dělá haf." },
  { id: "cat", name: "kočička", phrase: "Kdo dělá mňau?", yes: "Ano, kočička dělá mňau." },
  { id: "chicken", name: "slepice", phrase: "Kdo dělá kokokodák?", yes: "Ano, slepice dělá kokokodák." },
  { id: "pig", name: "prasátko", phrase: "Kdo dělá chro chro?", yes: "Ano, prasátko dělá chro." },
  { id: "horse", name: "koník", phrase: "Kdo dělá íhá?", yes: "Ano, koník dělá íhá." },
];

export function Animal({ id, className = "size-16" }: { id: AnimalId; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {id === "cow" && (
        <>
          <ellipse cx="32" cy="38" rx="20" ry="14" fill="#fff9f2" stroke="#2a2118" strokeWidth="2.4" />
          <circle cx="24" cy="36" r="3.2" fill="#2a2118" />
          <circle cx="36" cy="42" r="2.4" fill="#2a2118" />
          <path d="M18 26c-4-8 2-12 6-6M46 26c4-8-2-12-6-6" fill="none" stroke="#2a2118" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="32" cy="44" rx="6" ry="4" fill="#e7c2b4" stroke="#2a2118" strokeWidth="2" />
        </>
      )}
      {id === "dog" && (
        <>
          <ellipse cx="34" cy="38" rx="16" ry="13" fill="#c4a574" stroke="#2a2118" strokeWidth="2.4" />
          <ellipse cx="16" cy="30" rx="7" ry="10" fill="#8a6840" stroke="#2a2118" strokeWidth="2.2" />
          <circle cx="40" cy="36" r="2" fill="#2a2118" />
          <ellipse cx="48" cy="42" rx="6" ry="4" fill="#f3eadc" stroke="#2a2118" strokeWidth="2" />
        </>
      )}
      {id === "cat" && (
        <>
          <circle cx="32" cy="36" r="16" fill="#e7d7c4" stroke="#2a2118" strokeWidth="2.4" />
          <path d="M18 26 L22 12 L28 24 M46 26 L42 12 L36 24" fill="#e7d7c4" stroke="#2a2118" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="26" cy="36" r="2" fill="#2a2118" />
          <circle cx="38" cy="36" r="2" fill="#2a2118" />
          <path d="M32 40 v4" stroke="#2a2118" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {id === "chicken" && (
        <>
          <ellipse cx="32" cy="40" rx="16" ry="12" fill="#fff9f2" stroke="#2a2118" strokeWidth="2.4" />
          <path d="M24 24 h6 l2-6 2 6 h6" fill="#c4622d" stroke="#2a2118" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="40" cy="38" r="2" fill="#2a2118" />
          <path d="M46 42 l8 2 -8 3" fill="#e2b143" stroke="#2a2118" strokeWidth="1.6" strokeLinejoin="round" />
        </>
      )}
      {id === "pig" && (
        <>
          <ellipse cx="32" cy="36" rx="18" ry="14" fill="#f0b7ae" stroke="#2a2118" strokeWidth="2.4" />
          <ellipse cx="32" cy="40" rx="7" ry="5" fill="#e7a099" stroke="#2a2118" strokeWidth="2" />
          <circle cx="29" cy="40" r="1.2" fill="#2a2118" />
          <circle cx="35" cy="40" r="1.2" fill="#2a2118" />
          <circle cx="24" cy="32" r="2" fill="#2a2118" />
          <circle cx="40" cy="32" r="2" fill="#2a2118" />
        </>
      )}
      {id === "horse" && (
        <>
          <ellipse cx="36" cy="40" rx="16" ry="12" fill="#8a6840" stroke="#2a2118" strokeWidth="2.4" />
          <path d="M22 34c-2-14 10-18 14-6" fill="#5c4030" stroke="#2a2118" strokeWidth="2" />
          <circle cx="44" cy="36" r="2" fill="#2a2118" />
          <path d="M48 40 h8" stroke="#2a2118" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export type Paint = "red" | "blue" | "yellow" | "green";
export type Shape = "circle" | "square" | "triangle" | "star";

const paintFill: Record<Paint, string> = {
  red: "var(--color-block-red)",
  blue: "var(--color-block-blue)",
  yellow: "var(--color-block-yellow)",
  green: "var(--color-block-green)",
};

export function Block({
  shape,
  paint,
  className = "size-16",
}: {
  shape: Shape;
  paint: Paint;
  className?: string;
}) {
  const fill = paintFill[paint];
  const pattern =
    paint === "red" ? "stripe" : paint === "blue" ? "dot" : paint === "yellow" ? "ring" : "plain";
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {shape === "circle" && <circle cx="32" cy="32" r="22" fill={fill} stroke="#2a2118" strokeWidth="2.4" />}
      {shape === "square" && <rect x="12" y="12" width="40" height="40" rx="8" fill={fill} stroke="#2a2118" strokeWidth="2.4" />}
      {shape === "triangle" && <path d="M32 10 56 52H8Z" fill={fill} stroke="#2a2118" strokeWidth="2.4" strokeLinejoin="round" />}
      {shape === "star" && (
        <path
          d="M32 8l6.5 14.2L54 24.6 42.2 35.2 45.6 52 32 43.6 18.4 52l3.4-16.8L10 24.6l15.5-2.4L32 8z"
          fill={fill}
          stroke="#2a2118"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {pattern === "stripe" && <path d="M20 16v32M32 12v40M44 16v32" stroke="#fff9f2" strokeWidth="2" opacity="0.85" />}
      {pattern === "dot" && (
        <>
          <circle cx="24" cy="26" r="2.2" fill="#fff9f2" />
          <circle cx="38" cy="24" r="2.2" fill="#fff9f2" />
          <circle cx="30" cy="38" r="2.2" fill="#fff9f2" />
        </>
      )}
      {pattern === "ring" && <circle cx="32" cy="32" r="10" fill="none" stroke="#fff9f2" strokeWidth="3" />}
    </svg>
  );
}

export function Recorder({
  fingers,
}: {
  fingers: { thumb: boolean; h1: boolean; h2: boolean; h3: boolean };
}) {
  const hole = (on: boolean, y: number, label: string) => (
    <g key={label}>
      <circle cx="46" cy={y} r="7" fill={on ? "#2a2118" : "#fff9f2"} stroke="#2a2118" strokeWidth="2" />
      <text x="58" y={y + 4} fontSize="8" fontWeight="700" fill="#7a6a5a">
        {label}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 120 160" className="h-52 w-auto" aria-hidden="true">
      <rect x="28" y="8" width="36" height="144" rx="18" fill="#f4e2c8" stroke="#2a2118" strokeWidth="2.4" />
      <rect x="36" y="16" width="20" height="10" rx="3" fill="#c4a574" stroke="#2a2118" strokeWidth="1.6" />
      <circle cx="28" cy="78" r="7" fill={fingers.thumb ? "#2a2118" : "#fff9f2"} stroke="#2a2118" strokeWidth="2" />
      <text x="4" y="82" fontSize="8" fontWeight="700" fill="#7a6a5a">
        palec
      </text>
      {hole(fingers.h1, 48, "lísteček")}
      {hole(fingers.h2, 78, "kytka")}
      {hole(fingers.h3, 108, "houbička")}
    </svg>
  );
}
