// Das aufgeschnittene Haus. Alles hängt nur von der Uhrzeit ab: Licht, Auto, Menschen.
// Gezeichnet wird ausschließlich, wenn sich etwas ändert.
import * as T from './three.min.js';
import { tageslicht, stufe, zwischen } from './tag.js';

const B = new T.Color();

// Wann der Pflegedienst im Haus ist, und wo beide Menschen gerade sind.
const BESUCHE = [[6.75, 9.1], [11.6, 12.75], [14.5, 15.8], [18.1, 19.1], [20.6, 21.7]];
const PERSON = [
  { von: 5, bis: 6.7, ort: [2.62, 3.56, -1.0], dreh: 0, art: 'liegt' },
  { von: 6.7, bis: 7.9, ort: [-2.6, 2.85, -0.85], dreh: 2.5, art: 'steht' },
  { von: 7.9, bis: 9.2, ort: [-2.95, 0.12, 0.5], dreh: 1.2, art: 'sitzt' },
  { von: 9.2, bis: 11.5, ort: [2.75, 0.12, -0.4], dreh: -0.35, art: 'sitzt' },
  { von: 11.5, bis: 13, ort: [-2.95, 0.12, 0.5], dreh: 1.2, art: 'sitzt' },
  { von: 13, bis: 14.45, ort: [2.75, 0.12, -0.4], dreh: -0.35, art: 'sitzt' },
  { von: 14.45, bis: 15.85, ort: [7.05, 0.03, 2.2], dreh: 0.35, art: 'steht', gehhilfe: true },
  { von: 15.85, bis: 20.5, ort: [2.75, 0.12, -0.4], dreh: -0.35, art: 'sitzt' },
  { von: 20.5, bis: 25, ort: [2.62, 3.56, -1.0], dreh: 0, art: 'liegt' },
];
const HELFER = [
  { von: 6.75, bis: 7.9, ort: [-1.95, 2.85, -0.8], dreh: -1.7 },
  { von: 7.9, bis: 9.1, ort: [-1.1, 0.13, 0.3], dreh: -1.4 },
  { von: 11.6, bis: 12.75, ort: [-1.6, 0.13, -0.65], dreh: -1.0 },
  { von: 14.5, bis: 15.8, ort: [7.85, 0.03, 1.75], dreh: -0.5 },
  { von: 18.1, bis: 19.1, ort: [1.5, 0.15, 0.3], dreh: 1.9 },
  { von: 20.6, bis: 21.7, ort: [2.75, 2.85, 0.35], dreh: -2.7 },
];
const ortZur = (liste, t) => {
  const s = liste.find(s => t >= s.von && t < s.bis);
  return s ? { ...s, groesse: Math.max(0.001, stufe(s.von, s.von + 0.09, t) * (1 - stufe(s.bis - 0.09, s.bis, t))) } : null;
};

export function baueHaus(leinwand) {
  const renderer = new T.WebGLRenderer({ canvas: leinwand, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.12;
  const szene = new T.Scene();
  szene.fog = new T.Fog('#ffffff', 34, 92);
  const kamera = new T.PerspectiveCamera(24, 1, 1, 220);

  const stoffe = new Map();
  const stoff = (farbe, rau = 0.86) => {
    const k = farbe + rau;
    if (!stoffe.has(k)) stoffe.set(k, new T.MeshStandardMaterial({ color: farbe, roughness: rau }));
    return stoffe.get(k);
  };
  const setze = (geo, mat, [x, y, z], ziel = szene, wirft = true) => {
    const m = new T.Mesh(geo, typeof mat === 'string' ? stoff(mat) : mat);
    m.position.set(x, y, z); m.castShadow = wirft; m.receiveShadow = true;
    ziel.add(m); return m;
  };
  const kasten = (b, h, t, mat, ort, ziel, r = 0.04) => setze(r ? new T.RoundedBoxGeometry(b, h, t, 2, Math.min(r, b / 2.1, h / 2.1, t / 2.1)) : new T.BoxGeometry(b, h, t), mat, ort, ziel);
  const rolle = (r1, r2, h, mat, ort, ziel, n = 28) => setze(new T.CylinderGeometry(r1, r2, h, n), mat, ort, ziel);
  const kugel = (r, mat, ort, ziel, n = 24) => setze(new T.SphereGeometry(r, n, Math.round(n * 0.7)), mat, ort, ziel);

  /* Licht */
  const himmel = new T.HemisphereLight('#ffffff', '#8d9a6c', 1.4);
  const sonne = new T.DirectionalLight('#ffffff', 3);
  sonne.castShadow = true;
  sonne.shadow.mapSize.set(2048, 2048);
  Object.assign(sonne.shadow.camera, { left: -15, right: 15, top: 15, bottom: -12, near: 1, far: 80 });
  sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = 0.03; sonne.shadow.radius = 4;
  szene.add(himmel, sonne, sonne.target);

  /* Gelände */
  const wiese = setze(new T.CircleGeometry(110, 48), stoff('#9dbb6c', 1), [0, -0.02, 0], szene, false);
  wiese.rotation.x = -Math.PI / 2;
  for (const [x, z, r, h, f] of [[-34, -56, 26, 3.6, '#86a95f'], [6, -66, 34, 4.6, '#7ba061'], [44, -58, 28, 4, '#8bae62'], [-70, -48, 30, 5, '#7c9f62'], [78, -44, 26, 4.6, '#7ba061']])
    kugel(1, stoff(f, 1), [x, -0.6, z], szene, 40).scale.set(r, h, r * 0.6);
  kasten(160, 0.06, 3.6, stoff('#6e6a78', 1), [0, 0, 7.2], szene, 0);
  kasten(160, 0.14, 0.9, stoff('#d9d3c6', 1), [0, 0, 4.95], szene, 0);
  for (let x = -58; x < 60; x += 4) kasten(1.7, 0.02, 0.11, stoff('#efe9dc', 1), [x, 0.045, 7.2], szene, 0);

  /* Haus: x -4..4, z -2..2, zwei Geschosse, vorne offen */
  const haus = new T.Group(); szene.add(haus);
  const putz = stoff('#fbf6ea', 0.95), schnitt = stoff('#3b3350', 0.9);
  kasten(8.7, 0.2, 4.7, '#cfc7b8', [0, 0, 0], haus, 0.03);
  const raum = (x0, x1, y0, h, wand, boden) => {
    const b = x1 - x0, m = (x0 + x1) / 2;
    const w = new T.MeshStandardMaterial({ color: wand, roughness: 0.95, emissive: wand, emissiveIntensity: 0 });
    const d = new T.MeshStandardMaterial({ color: '#f6efe0', roughness: 0.95, emissive: '#ffd9a0', emissiveIntensity: 0 });
    kasten(b, h, 0.06, w, [m, y0 + h / 2, -1.88], haus, 0);
    kasten(0.05, h, 3.8, w, [x0 + 0.03, y0 + h / 2, 0], haus, 0);
    kasten(0.05, h, 3.8, w, [x1 - 0.03, y0 + h / 2, 0], haus, 0);
    kasten(b, 0.05, 3.9, boden, [m, y0 + 0.02, 0], haus, 0);
    kasten(b, 0.03, 3.8, d, [m, y0 + h - 0.02, 0], haus, 0);
    const licht = new T.PointLight('#ffc67a', 0, 5.2, 1.7);
    licht.position.set(m, y0 + h * 0.7, 1.35); haus.add(licht);
    return { licht, stoffe: [w, d] };
  };
  const raeume = {
    kueche: raum(-3.9, -0.05, 0.1, 2.5, '#f3cf6d', '#c99a63'),
    wohnen: raum(0.05, 3.9, 0.1, 2.5, '#7fa7bd', '#b98553'),
    bad: raum(-3.9, -0.65, 2.8, 2.35, '#8cc7bd', '#e9eee9'),
    schlafen: raum(-0.55, 3.9, 2.8, 2.35, '#e8a58f', '#c99a63'),
  };
  // Außenwände, Decken und Schnittkanten
  kasten(8.2, 5.2, 0.14, putz, [0, 2.7, -2.0], haus, 0);
  kasten(0.16, 5.2, 4.1, putz, [-4.02, 2.7, 0], haus, 0);
  kasten(0.16, 5.2, 4.1, putz, [4.02, 2.7, 0], haus, 0);
  for (const y of [0.08, 2.7, 5.2]) kasten(8.2, 0.2, 0.06, schnitt, [0, y, 2.03], haus, 0);
  for (const [x, y, h] of [[-4.02, 2.65, 5.2], [4.02, 2.65, 5.2], [0, 1.4, 2.5], [-0.6, 3.95, 2.4]]) kasten(0.18, h, 0.06, schnitt, [x, y, 2.03], haus, 0);
  kasten(8.2, 0.18, 4.0, putz, [0, 2.7, 0], haus, 0);
  kasten(8.2, 0.14, 4.0, putz, [0, 5.22, 0], haus, 0);

  // Dach als Prisma mit Überstand
  const giebel = (b, h, l) => {
    const s = new T.Shape(); s.moveTo(-b / 2, 0); s.lineTo(b / 2, 0); s.lineTo(0, h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: l, bevelEnabled: false });
    g.translate(0, 0, -l / 2); g.rotateY(Math.PI / 2); return g;
  };
  setze(giebel(4.0, 1.85, 8.16), putz, [0, 5.28, 0], haus);
  const dachwinkel = Math.atan2(2.05, 2.35), dachlaenge = Math.hypot(2.05, 2.35);
  for (const s of [1, -1]) {
    const d = kasten(8.9, 0.16, dachlaenge + 0.12, '#b5452f', [0, 6.28, s * 1.17], haus, 0.03);
    d.rotation.x = s * dachwinkel;
    for (let i = 0; i < 6; i++) {
      const k = (i + 0.5) / 6, leiste = kasten(8.94, 0.045, 0.05, '#9d3a27', [0, 7.41 - k * 2.05, s * (0.06 + k * 2.35)], haus, 0);
      leiste.rotation.x = s * dachwinkel;
    }
  }
  kasten(9.0, 0.14, 0.26, '#943524', [0, 7.38, 0], haus, 0.05);
  kasten(0.7, 1.5, 0.7, '#e9dfcd', [-2.3, 7.15, -0.75], haus, 0.03);
  kasten(0.84, 0.12, 0.84, '#3b3350', [-2.3, 7.93, -0.75], haus, 0.03);

  // Seitenfenster, Haustür, Rampe mit Handlauf
  const glas = new T.MeshStandardMaterial({ color: '#8fb4c9', roughness: 0.25, emissive: '#ffc262', emissiveIntensity: 0 });
  const seitenfenster = (y, z, b, h) => {
    kasten(0.08, h + 0.2, b + 0.2, '#ffffff', [4.12, y, z], haus, 0.02);
    kasten(0.06, h, b, glas, [4.15, y, z], haus, 0);
    kasten(0.05, h, 0.06, '#ffffff', [4.19, y, z], haus, 0);
    kasten(0.2, 0.07, b + 0.3, '#d8cfbe', [4.2, y - h / 2 - 0.1, z], haus, 0.02);
  };
  seitenfenster(4.0, -0.9, 0.95, 1.2); seitenfenster(4.0, 0.95, 0.95, 1.2); seitenfenster(1.55, -1.05, 0.95, 1.15);
  kasten(0.1, 2.15, 1.1, '#ffffff', [4.12, 1.22, 0.85], haus, 0.02);
  kasten(0.1, 2.0, 0.95, '#2f6f73', [4.16, 1.18, 0.85], haus, 0.03);
  kasten(0.06, 0.5, 0.45, glas, [4.21, 1.72, 0.85], haus, 0.02);
  kugel(0.045, '#e9d9a8', [4.26, 1.12, 0.5], haus, 12);
  kasten(1.0, 0.1, 1.7, '#b5452f', [4.65, 2.52, 0.85], haus, 0.03).rotation.z = -0.12;
  kasten(1.25, 0.2, 1.4, '#d9d3c6', [4.75, 0.02, 0.85], haus, 0.03);
  const rampe = kasten(2.2, 0.08, 1.2, '#d9d3c6', [6.4, 0.02, 0.85], haus, 0.02); rampe.rotation.z = -0.05;
  const stange = stoff('#3b3350', 0.5);
  for (const x of [4.95, 6.1, 7.25]) rolle(0.03, 0.03, 0.95, stange, [x, 0.52, 0.2], haus, 10);
  const lauf = rolle(0.038, 0.038, 2.5, stange, [6.1, 1.0, 0.2], haus, 10); lauf.rotation.z = Math.PI / 2;
  kasten(1.6, 0.05, 3.4, '#d9d3c6', [7.4, 0, 3.0], haus, 0.02);

  /* Möbel */
  const holz = '#8a5a3a', weiss = '#fdfaf3';
  // Küche
  kasten(2.5, 0.85, 0.6, '#f8f2e4', [-2.45, 0.55, -1.52], haus);
  kasten(2.56, 0.07, 0.66, holz, [-2.45, 1.0, -1.5], haus, 0.02);
  for (const x of [-3.2, -2.45, -1.7]) kasten(0.03, 0.55, 0.02, '#b9ad98', [x + 0.3, 0.55, -1.21], haus, 0);
  kasten(1.7, 0.6, 0.35, '#2f6f73', [-2.85, 1.95, -1.66], haus);
  kasten(0.62, 1.75, 0.6, weiss, [-0.72, 1.0, -1.5], haus);
  kasten(0.03, 0.4, 0.04, '#3b3350', [-0.95, 1.2, -1.18], haus, 0);
  rolle(0.13, 0.11, 0.2, '#b5452f', [-1.75, 1.14, -1.5], haus);
  rolle(0.62, 0.62, 0.06, '#f8f2e4', [-2.15, 0.86, 0.62], haus, 40);
  rolle(0.05, 0.05, 0.72, holz, [-2.15, 0.48, 0.62], haus); rolle(0.3, 0.32, 0.05, holz, [-2.15, 0.15, 0.62], haus);
  rolle(0.17, 0.12, 0.05, '#2f6f73', [-2.35, 0.92, 0.7], haus); rolle(0.05, 0.045, 0.12, '#b5452f', [-1.95, 0.95, 0.45], haus);
  const stuhl = (x, z, d) => {
    const s = new T.Group(); s.position.set(x, 0.1, z); s.rotation.y = d; haus.add(s);
    kasten(0.46, 0.06, 0.46, holz, [0, 0.46, 0], s); kasten(0.46, 0.55, 0.05, holz, [0, 0.76, -0.22], s);
    for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) rolle(0.022, 0.022, 0.46, holz, [a, 0.23, b], s, 8);
  };
  stuhl(-2.95, 0.5, 1.2); stuhl(-1.25, 1.0, -1.9);
  const lampe = new T.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffbe55', emissiveIntensity: 0, roughness: 0.6 });
  rolle(0.012, 0.012, 0.6, '#3b3350', [-2.15, 2.28, 0.62], haus, 6); rolle(0.1, 0.27, 0.2, lampe, [-2.15, 1.92, 0.62], haus);
  // Wohnzimmer
  const sessel = new T.Group(); sessel.position.set(2.75, 0.1, -0.5); sessel.rotation.y = -0.35; haus.add(sessel);
  kasten(0.98, 0.36, 0.9, '#2f6f73', [0, 0.3, 0.05], sessel, 0.1); kasten(0.98, 0.95, 0.26, '#2f6f73', [0, 0.7, -0.38], sessel, 0.12);
  for (const x of [-0.48, 0.48]) kasten(0.2, 0.56, 0.9, '#388086', [x, 0.42, 0.05], sessel, 0.09);
  rolle(1.25, 1.25, 0.03, '#f0d9b5', [2.3, 0.15, 0.45], haus, 48).castShadow = false;
  kasten(1.25, 1.9, 0.34, holz, [0.85, 1.07, -1.66], haus, 0.02);
  for (let i = 0; i < 3; i++) {
    kasten(1.13, 0.5, 0.05, '#5f3d28', [0.85, 0.52 + i * 0.6, -1.5], haus, 0);
    let x = 0.36;
    for (const [b, h, f] of [[0.09, 0.4, '#b5452f'], [0.12, 0.34, '#f3cf6d'], [0.08, 0.42, '#fbf6ea'], [0.13, 0.36, '#3b3350'], [0.09, 0.4, '#8cc7bd'], [0.1, 0.32, '#e8a58f']].slice(i % 2)) { kasten(b, h, 0.2, f, [x + b / 2, 0.28 + i * 0.6 + h / 2, -1.43], haus, 0.01); x += b + 0.025; }
  }
  kasten(0.95, 0.7, 0.05, weiss, [2.65, 1.85, -1.83], haus, 0.02); kasten(0.8, 0.55, 0.05, '#f2b8a0', [2.65, 1.85, -1.81], haus, 0); kugel(0.13, '#f3cf6d', [2.8, 1.92, -1.8], haus).scale.z = 0.2;
  rolle(0.17, 0.19, 0.04, '#3b3350', [3.55, 0.17, -1.2], haus); rolle(0.02, 0.02, 1.5, '#3b3350', [3.55, 0.9, -1.2], haus, 8); rolle(0.15, 0.26, 0.3, lampe, [3.55, 1.75, -1.2], haus);
  // Bad
  kasten(1.0, 0.55, 1.9, weiss, [-3.3, 3.12, -0.75], haus, 0.16); kasten(0.72, 0.1, 1.55, '#bfe3ea', [-3.3, 3.37, -0.75], haus, 0.05);
  kasten(0.75, 0.16, 0.5, weiss, [-2.2, 3.68, -1.6], haus, 0.06); rolle(0.07, 0.1, 0.75, weiss, [-2.2, 3.22, -1.65], haus);
  setze(new T.CylinderGeometry(0.34, 0.34, 0.04, 40), stoff('#dff0f2', 0.15), [-2.2, 4.4, -1.82], haus).rotation.x = Math.PI / 2;
  kasten(0.4, 0.62, 0.05, '#b5452f', [-1.2, 3.95, -1.8], haus, 0.02); kasten(0.5, 0.03, 0.06, '#3b3350', [-1.2, 4.28, -1.8], haus, 0);
  rolle(0.03, 0.03, 0.8, stange, [-3.3, 3.95, -1.8], haus, 10).rotation.z = Math.PI / 2;
  // Schlafzimmer
  kasten(2.3, 0.3, 1.35, holz, [1.95, 3.02, -1.0], haus, 0.05); kasten(2.2, 0.24, 1.28, weiss, [1.95, 3.26, -1.0], haus, 0.1);
  kasten(0.12, 1.15, 1.4, holz, [0.78, 3.4, -1.0], haus, 0.05); kasten(0.5, 0.17, 0.9, '#ffffff', [1.15, 3.45, -1.0], haus, 0.08);
  const decke = kasten(1.55, 0.22, 1.36, '#f3cf6d', [2.32, 3.36, -0.98], haus, 0.1);
  kasten(0.42, 0.5, 0.42, holz, [0.35, 3.08, -0.6], haus, 0.03); rolle(0.03, 0.06, 0.16, '#3b3350', [0.35, 3.41, -0.6], haus);
  const nachtlampe = lampe.clone(); rolle(0.08, 0.15, 0.18, nachtlampe, [0.35, 3.57, -0.6], haus);
  const nachtlicht = new T.PointLight('#ffb866', 0, 2.6, 1.8); nachtlicht.position.set(0.45, 3.75, -0.25); haus.add(nachtlicht);
  kasten(0.62, 1.75, 1.0, '#fbf6ea', [3.5, 3.72, -1.3], haus, 0.03);

  /* Garten */
  const baum = (x, z, g, f = '#5f8f4e') => {
    const b = new T.Group(); b.position.set(x, 0, z); b.scale.setScalar(g); szene.add(b);
    rolle(0.12, 0.18, 1.7, '#6b4a35', [0, 0.85, 0], b, 10);
    for (const [a, h, c, r] of [[0, 2.5, 0, 1.05], [0.65, 2.1, 0.25, 0.72], [-0.6, 2.15, -0.1, 0.78], [0.1, 3.15, -0.15, 0.7]]) setze(new T.IcosahedronGeometry(r, 4), stoff(f, 1), [a, h, c], b);
    return b;
  };
  const apfel = baum(-7.0, 0.6, 1.25);
  for (const [x, y, z] of [[0.3, 2.2, 0.98], [-0.45, 2.75, 0.82], [0.85, 2.4, 0.75], [-0.85, 2.0, 0.6], [0.35, 3.3, 0.5], [0, 1.85, 0.85]]) kugel(0.1, '#cf3f2c', [x, y, z], apfel, 10);
  baum(8.6, -4.5, 1.15, '#4f8350'); baum(-11, -6, 1.5, '#578a4d'); baum(13.5, -7, 1.4, '#5f8f4e'); baum(-15.5, 0, 1.2, '#4f8350'); baum(17, 0.5, 1.15, '#578a4d');
  for (const [x, b] of [[-6.6, 4.6], [-12.2, 5.6], [0, 7.4]]) kasten(b, 0.6, 0.55, stoff('#6d9a55', 1), [x, 0.28, 3.95], szene, 0.22);
  for (const [x, z, f] of [[-4.9, 2.6, '#cf3f2c'], [-4.5, 2.85, '#f3cf6d'], [-5.2, 2.95, '#fbf6ea'], [5.2, -0.6, '#cf3f2c'], [5.5, -0.95, '#fbf6ea'], [5.05, -1.25, '#f3cf6d']]) { rolle(0.02, 0.02, 0.4, '#5f8f4e', [x, 0.2, z], szene, 6); kugel(0.12, f, [x, 0.45, z], szene, 12); }
  kasten(1.5, 0.08, 0.45, holz, [-5.3, 0.5, 0.9], szene, 0.03); for (const x of [-5.9, -4.7]) kasten(0.08, 0.48, 0.4, holz, [x, 0.25, 0.9], szene, 0.02);
  kasten(0.35, 0.28, 0.24, '#f3cf6d', [8.55, 1.0, 4.2], szene, 0.04); rolle(0.035, 0.035, 0.9, stange, [8.55, 0.45, 4.2], szene, 8);

  // Nachbarn und Laterne
  const fernglas = new T.MeshStandardMaterial({ color: '#7d93ab', emissive: '#ffc262', emissiveIntensity: 0, roughness: 0.4 });
  for (const [x, z, b, h, f, d] of [[-21, -15, 6, 3.4, '#f1dcc4', '#8b5a54'], [-25, -27, 7, 4.2, '#e4e6de', '#6d6480'], [16, -19, 6.5, 3.8, '#f4e6c8', '#a25a44'], [26, -13, 6, 3.4, '#dfe5e6', '#74627c'], [3, -30, 7, 3.6, '#f0d8c6', '#8b5a54']]) {
    kasten(b, h, 5, f, [x, h / 2, z], szene, 0); setze(giebel(5.6, 2.4, b + 0.6), d, [x, h, z]);
    for (const k of [-0.28, 0.02, 0.3]) kasten(0.9, 1.0, 0.06, fernglas, [x + b * k, h * 0.55, z + 2.52], szene, 0);
  }
  rolle(0.05, 0.08, 4.4, '#3b3350', [-9.4, 2.2, 5.2], szene, 10); const laterne = lampe.clone(); kugel(0.24, laterne, [-9.4, 4.5, 5.2]);
  const laternenlicht = new T.PointLight('#ffc67a', 0, 11, 1.4); laternenlicht.position.set(-9.4, 4.2, 5.5); szene.add(laternenlicht);

  /* Menschen: ruhige Modellfiguren */
  const mensch = ({ oben, unten, haar, haut, groesse }) => {
    const g = new T.Group(); szene.add(g);
    const k = new T.Group(); g.add(k);
    const beine = new T.Group(), sitzbeine = new T.Group(); k.add(beine, sitzbeine);
    for (const x of [-0.1, 0.1]) {
      setze(new T.CapsuleGeometry(0.085, 0.55, 4, 12), unten, [x, 0.36, 0], beine);
      setze(new T.CapsuleGeometry(0.09, 0.34, 4, 12), unten, [x, 0.56, 0.2], sitzbeine).rotation.x = Math.PI / 2;
      setze(new T.CapsuleGeometry(0.08, 0.3, 4, 12), unten, [x, 0.26, 0.42], sitzbeine);
    }
    setze(new T.CapsuleGeometry(0.21, 0.36, 6, 18), oben, [0, 0.95, 0], k).scale.set(1.05, 1, 0.82);
    const arme = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * 0.24, 1.18, 0); k.add(a); setze(new T.CapsuleGeometry(0.062, 0.34, 4, 10), oben, [0, -0.2, 0], a); kugel(0.065, haut, [0, -0.45, 0], a, 12); return a; });
    kugel(0.17, haut, [0, 1.47, 0], k); kugel(0.182, haar, [0, 1.51, -0.035], k).scale.set(1.02, 0.95, 0.95);
    return { g, k, beine, sitzbeine, arme, groesse };
  };
  const person = mensch({ oben: '#6b4d8a', unten: '#8d8799', haar: '#f1eeea', haut: '#e9b897', groesse: 1.0 });
  const helfer = mensch({ oben: '#cf3f2c', unten: '#2b2a4c', haar: '#4a2f22', haut: '#c98d67', groesse: 1.1 });
  const gehhilfe = new T.Group(); szene.add(gehhilfe);
  for (const x of [-0.24, 0.24]) {
    rolle(0.022, 0.022, 0.92, '#2f6f73', [x, 0.5, 0.08], gehhilfe, 8).rotation.x = 0.16;
    for (const z of [-0.12, 0.3]) setze(new T.TorusGeometry(0.075, 0.03, 8, 18), '#3b3350', [x, 0.1, z], gehhilfe).rotation.y = Math.PI / 2;
  }
  kasten(0.44, 0.2, 0.24, '#b5452f', [0, 0.55, 0.16], gehhilfe, 0.04); kasten(0.56, 0.04, 0.05, '#3b3350', [0, 0.96, -0.02], gehhilfe, 0.01);

  const stelle = (m, s, hilft) => {
    m.g.visible = !!s; if (!s) return;
    const sitzt = s.art === 'sitzt', liegt = s.art === 'liegt';
    m.g.position.set(...s.ort); m.g.rotation.y = s.dreh; m.g.scale.setScalar(m.groesse * s.groesse);
    m.k.rotation.set(liegt ? -Math.PI / 2 : 0, 0, liegt ? Math.PI / 2 : 0);
    m.beine.visible = !sitzt; m.sitzbeine.visible = sitzt;
    m.arme.forEach((a, i) => a.rotation.set(sitzt || hilft || s.gehhilfe ? -0.85 : -0.1, 0, (i ? 1 : -1) * 0.12));
  };

  /* Auto */
  const auto = new T.Group(); szene.add(auto);
  kasten(3.3, 0.62, 1.5, weiss, [0, 0.62, 0], auto, 0.2); kasten(2.0, 0.62, 1.34, weiss, [0.2, 1.15, 0], auto, 0.22);
  const scheibe = stoff('#45587a', 0.2);
  kasten(1.75, 0.4, 1.38, scheibe, [0.2, 1.17, 0], auto, 0.1); kasten(2.04, 0.36, 1.14, scheibe, [0.2, 1.17, 0], auto, 0.1); kasten(0.1, 0.5, 1.4, weiss, [0.25, 1.15, 0], auto, 0.02);
  kasten(3.32, 0.15, 1.53, '#cf3f2c', [0, 0.5, 0], auto, 0.05);
  // Das Fensterzeichen auf der Tür
  kasten(0.36, 0.36, 0.02, '#f7c23f', [-0.4, 0.76, 0.76], auto, 0.03); kasten(0.035, 0.36, 0.03, weiss, [-0.4, 0.76, 0.765], auto, 0); kasten(0.36, 0.035, 0.03, weiss, [-0.4, 0.76, 0.765], auto, 0);
  for (const x of [-1.0, 1.05]) for (const z of [-0.66, 0.66]) {
    rolle(0.32, 0.32, 0.24, '#2a2838', [x, 0.32, z], auto).rotation.x = Math.PI / 2;
    rolle(0.15, 0.15, 0.26, '#d8d6dc', [x, 0.32, z], auto).rotation.x = Math.PI / 2;
  }
  const scheinwerfer = lampe.clone(); for (const z of [-0.5, 0.5]) kugel(0.11, scheinwerfer, [-1.62, 0.72, z], auto, 12);

  /* ---------- Zeichnen ---------- */
  let breite = 0, letzte = -1;
  const BLICK = { x: 1.0, y: 2.55 }, punkt = new T.Vector3();
  // seitlich: Anteil der Breite, der links vom Textfeld verdeckt ist
  function groesse(b, h, { seitlich = 0, pixel = Math.min(2, devicePixelRatio || 1) } = {}) {
    if (!b || !h) return;
    breite = b;
    renderer.setPixelRatio(pixel); renderer.setSize(b, h, false);
    kamera.aspect = b / h;
    const halb = Math.tan(kamera.fov * Math.PI / 360);
    const abstand = Math.max(11.9 / (2 * halb), 15.4 / (2 * halb * kamera.aspect * (1 - seitlich)));
    kamera.position.set(BLICK.x + abstand * 0.27, BLICK.y + abstand * 0.2, abstand * 0.94);
    kamera.lookAt(BLICK.x, BLICK.y, 0);
    kamera.setViewOffset(b, h, -b * seitlich / 2, 0, b, h);
    kamera.updateMatrixWorld();
    szene.fog.near = abstand + 10; szene.fog.far = abstand + 72;
    letzte = -1;
  }
  // Höhe des Horizonts im Bild, damit der Himmel der Seite daran anschließt
  const horizont = () => { punkt.set(0, 4, -90).project(kamera); return (1 - punkt.y) / 2; };

  function zeige(t) {
    if (t === letzte || !breite) return;
    letzte = t;
    const l = tageslicht(t), n = l.nacht, wach = Math.min(1, n * 1.15);
    szene.fog.color.set(l.unten);
    himmel.color.set(l.oben).lerp(B.set('#ffffff'), 0.55); himmel.intensity = l.umgebung * 1.45;
    sonne.color.set(l.farbe); sonne.intensity = l.sonne;
    if (t < 19.9) { const w = Math.PI * (0.14 + Math.max(0, (t - 6) / 13.9) * 0.72); sonne.position.set(Math.cos(w) * 26, 6 + Math.sin(w) * 17, 17); }
    else sonne.position.set(-14, 19, 15);

    const an = (r, k) => { r.licht.intensity = k * 9; r.stoffe[0].emissiveIntensity = k * 0.42 + (1 - n) * 0.16; r.stoffe[1].emissiveIntensity = k * 0.55; };
    an(raeume.bad, 0.62 * zwischen(6.75, 7.85, t));
    an(raeume.kueche, Math.max(0.6 * zwischen(7.95, 9, t), 0.5 * zwischen(11.65, 12.8, t), 0.75 * wach * zwischen(17, 19.6, t)));
    an(raeume.wohnen, Math.max(0.62 * zwischen(18.1, 19.1, t), 0.95 * wach * zwischen(17, 20.45, t)));
    an(raeume.schlafen, wach * Math.max(zwischen(20.5, 21.75, t), 0.7 * zwischen(5.8, 6.7, t)));
    lampe.emissiveIntensity = Math.max(wach * zwischen(16.8, 20.5, t), 0.6 * zwischen(8, 9, t)) * 1.4;
    const nl = n * Math.max(zwischen(20.6, 25, t), zwischen(5, 6.7, t));
    nachtlampe.emissiveIntensity = nl * 1.6; nachtlicht.intensity = nl * 3.2;
    glas.emissiveIntensity = wach * (zwischen(5.8, 21.75, t) * 0.85 + 0.12);
    fernglas.emissiveIntensity = n * (1 - 0.65 * stufe(22, 24, t)) * 0.9;
    laterne.emissiveIntensity = stufe(0.3, 0.7, n) * 1.8; laternenlicht.intensity = stufe(0.3, 0.7, n) * 26;

    const p = ortZur(PERSON, t);
    stelle(person, p, false); stelle(helfer, ortZur(HELFER, t), true);
    const liegt = p?.art === 'liegt';
    decke.scale.y = liegt ? 1.75 : 1; decke.position.y = liegt ? 3.55 : 3.36;
    gehhilfe.visible = !!p?.gehhilfe;
    if (gehhilfe.visible) { gehhilfe.position.set(p.ort[0] + Math.sin(p.dreh) * 0.44, 0.03, p.ort[2] + Math.cos(p.dreh) * 0.44); gehhilfe.rotation.y = p.dreh; gehhilfe.scale.setScalar(p.groesse); }

    // Das Auto kommt von rechts, parkt und fährt nach links weiter. Reine Funktion der Uhrzeit.
    let x = 60;
    for (const [von, bis] of BESUCHE) if (t > von - 0.45 && t < bis + 0.45) x = 4.4 + (1 - stufe(von - 0.45, von - 0.08, t)) * 34 - stufe(bis + 0.08, bis + 0.45, t) * 40;
    auto.visible = x < 45; auto.position.set(x, 0.02, 6.35);
    scheinwerfer.emissiveIntensity = n * (Math.abs(x - 4.4) > 0.05 ? 2 : 0);

    renderer.render(szene, kamera);
  }
  return { zeige, groesse, horizont };
}
