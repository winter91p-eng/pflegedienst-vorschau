// Bedienung der Seite. Das 3D-Haus kommt erst danach und darf ausfallen.
import { tageslicht } from './tag.js';
{
  document.documentElement.classList.add('js');
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const HILFEN = [
    { id: '0700', t: 7, wann: 'morgens', was: 'Waschen und Anziehen', satz: 'Wir helfen beim Waschen und Anziehen.', von: 6.75, bis: 7.9 },
    { id: '0830', t: 8.5, wann: 'morgens', was: 'Medikamente und Strümpfe', satz: 'Wir geben Medikamente und ziehen Strümpfe an.', von: 7.9, bis: 9.1 },
    { id: '1200', t: 12, wann: 'mittags', was: 'Mittagessen', satz: 'Wir kochen und decken den Tisch.', von: 11.6, bis: 12.8 },
    { id: '1500', t: 15, wann: 'nachmittags', was: 'Einkauf und Wege', satz: 'Wir gehen mit zum Arzt oder kaufen ein.', von: 14.5, bis: 15.85 },
    { id: '1830', t: 18.5, wann: 'abends', was: 'Verband und Spritze', satz: 'Wir wechseln den Verband und geben das Insulin.', von: 18.1, bis: 19.1 },
    { id: '2100', t: 21, wann: 'abends', was: 'Ins Bett gehen', satz: 'Wir helfen ins Bett.', von: 20.6, bis: 21.75 },
  ];
  const uhr = t => { const m = Math.round(t * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const gesprochen = t => { const m = Math.round(t * 60); return Math.floor(m / 60) + ' Uhr' + (m % 60 ? ' ' + m % 60 : ''); };
  const beiUns = t => HILFEN.find(h => t >= h.von && t <= h.bis);
  const satz = t => {
    const h = beiUns(t); if (h) return h.satz;
    if (t < 7) return 'Im Haus ist es noch still.';
    const n = HILFEN.find(h => h.t > t);
    return n ? `Zeit für sich. Wir kommen um ${gesprochen(n.t)} wieder.` : 'Gute Nacht. Wir kommen morgen um 7 Uhr wieder.';
  };

  const wurzel = $('#tag'), szene = $('[data-szene]'), regler = $('#uhrzeit'), felder = $$('#hilfen input');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)'), breit = matchMedia('(min-width: 960px)');
  let haus = null, jetzt = 8.5, bild = '';

  /* Uhrzeit anzeigen */
  const naechste = t => HILFEN.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a);
  function zeige(t) {
    jetzt = t;
    const l = tageslicht(t);
    wurzel.style.setProperty('--oben', l.oben); wurzel.style.setProperty('--unten', l.unten);
    wurzel.classList.toggle('nacht', l.nacht > 0.6);
    if (haus) haus.zeige(t);
    else { const id = naechste(t).id; if (id !== bild) { bild = id; $('[data-breit]').srcset = `./bild/haus-${id}-breit.webp`; $('[data-schmal]').src = `./bild/haus-${id}-schmal.webp`; } }
  }
  function beschrifte(t) {
    const h = beiUns(t);
    $('[data-uhr]').textContent = uhr(t) + ' Uhr'; $('[data-satz]').textContent = satz(t);
    regler.setAttribute('aria-valuetext', gesprochen(t) + ', ' + (h ? h.was : satz(t)));
    felder.forEach(f => f.closest('label').classList.toggle('jetzt', f.value === h?.id));
  }
  let lauf = 0;
  function gehe(ziel, dauer) {
    cancelAnimationFrame(lauf); regler.value = ziel; beschrifte(ziel);
    if (ruhig.matches || !haus) return zeige(ziel);
    const von = jetzt, start = performance.now();
    const schritt = z => { const k = Math.min(1, (z - start) / dauer), e = 1 - (1 - k) ** 3; zeige(von + (ziel - von) * e); if (k < 1) lauf = requestAnimationFrame(schritt); };
    lauf = requestAnimationFrame(schritt);
  }
  regler.addEventListener('input', () => gehe(+regler.value, 180));
  $('[data-marken]').innerHTML = HILFEN.map(h => `<i style="left:${(h.t - 6) / 18 * 100}%"></i>`).join('');

  /* Zettel */
  const ANREDE = { mich: ['ich suche Hilfe für mich selbst.', 'Ich habe', 'Ich brauche'], mutter: ['ich rufe wegen meiner Mutter an.', 'Sie hat', 'Sie braucht'], vater: ['ich rufe wegen meines Vaters an.', 'Er hat', 'Er braucht'], partnerin: ['ich rufe wegen meiner Partnerin an.', 'Sie hat', 'Sie braucht'], partner: ['ich rufe wegen meines Partners an.', 'Er hat', 'Er braucht'], andere: ['ich suche Hilfe für jemanden, der mir nahesteht.', 'Die Person hat', 'Die Person braucht'] };
  const papier = $('[data-papier]'), fuer = $('#fuer'), grad = $('#grad');
  function schreibe() {
    const [gruss, hat, braucht] = ANREDE[fuer.value], wahl = HILFEN.filter((h, i) => felder[i].checked);
    const p = t => Object.assign(document.createElement('p'), { textContent: t });
    const teile = [p('Guten Tag, ' + gruss)];
    if (wahl.length) {
      const liste = document.createElement('ul');
      wahl.forEach(h => liste.append(Object.assign(document.createElement('li'), { textContent: `${h.wann}: ${h.was}` })));
      teile.push(p(braucht + ' Hilfe:'), liste);
    } else teile.push(p('Ich möchte mich über Hilfe zu Hause beraten lassen.'));
    teile.push(p(grad.value === '?' ? 'Den Pflegegrad weiß ich gerade nicht.' : grad.value === '0' ? 'Einen Pflegegrad gibt es noch nicht.' : `${hat} Pflegegrad ${grad.value}.`), p('Wann können Sie zu einem ersten Gespräch kommen?'));
    papier.replaceChildren(...teile);
    $('[data-zumzettel]').textContent = wahl.length ? `Zettel ansehen (${wahl.length})` : 'Zettel ansehen';
    $('[data-meldung]').textContent = '';
    $$('[data-balken] li').forEach(li => li.classList.toggle('ihrer', li.dataset.grad === grad.value));
    $('[data-gradsatz]').textContent = grad.value === '1' ? 'Mit Pflegegrad 1 gibt es diesen Monatsbetrag nicht. Rufen Sie uns an, wir klären, was möglich ist.' : +grad.value > 1 ? `Ihr Betrag mit Pflegegrad ${grad.value} ist hervorgehoben. Nicht genutztes Geld können Sie anteilig als Pflegegeld bekommen.` : 'Noch kein Pflegegrad? Ein Anruf bei der Pflegekasse genügt für den Antrag. Wir helfen Ihnen dabei.';
  }
  felder.forEach((f, i) => f.addEventListener('change', () => { schreibe(); if (f.checked) gehe(HILFEN[i].t, 1100); }));
  fuer.addEventListener('change', schreibe); grad.addEventListener('change', schreibe);
  $('#hilfen').addEventListener('submit', e => e.preventDefault());
  $('[data-kopieren]').addEventListener('click', async () => {
    const text = [...papier.children].map(e => e.tagName === 'UL' ? [...e.children].map(l => '- ' + l.textContent).join('\n') : e.textContent).join('\n');
    try { await navigator.clipboard.writeText(text); $('[data-meldung]').textContent = 'Kopiert. Sie können den Text jetzt einfügen.'; }
    catch { const a = getSelection(); a.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(papier); a.addRange(r); $('[data-meldung]').textContent = 'Der Text ist markiert. Bitte kopieren Sie ihn von Hand.'; }
  });

  /* Beginn: die Hilfe, die der jetzigen Tageszeit am nächsten liegt */
  const probe = new URLSearchParams(location.search).get('uhr');
  const d = new Date(), start = probe ? +probe : naechste(d.getHours() + d.getMinutes() / 60).t;
  regler.value = start; beschrifte(start); zeige(start); schreibe();

  // Nur auf claude.ai: Auswahl übersteht eine neue Fassung der Seite.
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ wahl: felder.map(f => f.checked), fuer: fuer.value, grad: grad.value, t: +regler.value }));
  hot?.ready?.(s => { if (!s?.wahl) return; felder.forEach((f, i) => { f.checked = !!s.wahl[i]; }); fuer.value = s.fuer; grad.value = s.grad; schreibe(); gehe(s.t, 1); });

  /* 3D-Haus nachladen. Klappt das nicht, bleibt das Standbild. */
  const leinwand = $('[data-leinwand]');
  function messen() {
    if (!haus) return;
    const r = szene.getBoundingClientRect(), feld = $('#hilfen').getBoundingClientRect();
    haus.groesse(r.width, r.height, { seitlich: breit.matches ? Math.max(0, feld.right - r.left) / r.width : 0 });
    szene.style.setProperty('--horizont', Math.round(haus.horizont() * r.height) + 'px');
    haus.zeige(jetzt);
  }
  async function lade() {
    try {
      const { baueHaus } = await import('./haus.js');
      haus = baueHaus(leinwand); messen(); szene.classList.add('lebt');
      const beobachter = new ResizeObserver(messen); beobachter.observe(szene);
      leinwand.addEventListener('webglcontextlost', e => { e.preventDefault(); szene.classList.remove('lebt'); });
      leinwand.addEventListener('webglcontextrestored', () => { messen(); szene.classList.add('lebt'); });
      window.haus = haus;
    } catch (f) { haus = null; bild = ''; zeige(jetzt); console.info('3D nicht verfügbar, Standbild bleibt.', f?.message); }
  }
  if (document.readyState === 'complete') lade(); else addEventListener('load', lade, { once: true });
}
