const TINTS = [
  ["#DBEAFE", "#1E40AF"], ["#FCE7F3", "#9D174D"], ["#D1FAE5", "#065F46"],
  ["#FEF3C7", "#92400E"], ["#EDE9FE", "#5B21B6"], ["#FFE4E6", "#9F1239"], ["#CFFAFE", "#155E75"]
];

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export const Avatar = ({ name, seed, size = 32 }: { name: string; seed?: string; size?: number }) => {
  const [bg, fg] = TINTS[hash(seed ?? name) % TINTS.length];
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  return (
    <span className="avatar" style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.38 }} aria-hidden>
      {initials}
    </span>
  );
};
