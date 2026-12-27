// Himmel und Licht über den Tag. Läuft auch ohne 3D, denn die Seite selbst nimmt diese Farben an.
export const stufe = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const zwischen = (von, bis, t, rand = 0.2) => stufe(von - rand, von, t) * (1 - stufe(bis, bis + rand, t));

const TAG = [
  { t: 6, oben: '#6d86b8', unten: '#f2b8a0', sonne: 0.9, farbe: '#ffb489', umgebung: 0.85, nacht: 0.45 },
  { t: 7.5, oben: '#8dbbe0', unten: '#fbdcb4', sonne: 2.6, farbe: '#ffd9ae', umgebung: 1.35, nacht: 0.08 },
  { t: 12, oben: '#67b0e3', unten: '#d3ecf5', sonne: 3.4, farbe: '#fff4e2', umgebung: 1.7, nacht: 0 },
  { t: 16, oben: '#74afdc', unten: '#f3e6c4', sonne: 3.0, farbe: '#ffe7bd', umgebung: 1.5, nacht: 0 },
  { t: 18.5, oben: '#8a9fd0', unten: '#f9c193', sonne: 1.7, farbe: '#ffb46e', umgebung: 1.05, nacht: 0.35 },
  { t: 19.8, oben: '#3c3f80', unten: '#a85a78', sonne: 0.25, farbe: '#d98aa0', umgebung: 0.62, nacht: 0.85 },
  { t: 21, oben: '#1d2552', unten: '#4b4679', sonne: 0.4, farbe: '#93a7ea', umgebung: 0.45, nacht: 1 },
  { t: 24, oben: '#111838', unten: '#2b3163', sonne: 0.45, farbe: '#93a7ea', umgebung: 0.36, nacht: 1 },
];
const zahl = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const farbe = (a, b, k) => { const x = zahl(a), y = zahl(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

export function tageslicht(t) {
  let i = 0;
  while (i < TAG.length - 2 && t > TAG[i + 1].t) i++;
  const a = TAG[i], b = TAG[i + 1], k = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  const z = n => a[n] + (b[n] - a[n]) * k;
  return { oben: farbe(a.oben, b.oben, k), unten: farbe(a.unten, b.unten, k), farbe: farbe(a.farbe, b.farbe, k), sonne: z('sonne'), umgebung: z('umgebung'), nacht: z('nacht') };
}
