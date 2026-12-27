// Bedienung der Seite. Die Filme kommen nach den Standbildern und dürfen ausfallen.
{
  document.documentElement.classList.add('js');
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const HILFEN = [
    { id: '0700', uhr: '07:00', laut: '7 Uhr', wann: 'morgens', was: 'Waschen und Anziehen', satz: 'Wir helfen beim Waschen, Kämmen und Anziehen.', bild: 'Eine Pflegerin kämmt einem älteren Herrn die Haare.' },
    { id: '0830', uhr: '08:30', laut: '8 Uhr 30', wann: 'morgens', was: 'Medikamente und Strümpfe', satz: 'Wir geben Medikamente und ziehen Strümpfe an.', bild: 'Eine Pflegerin sitzt mit einem älteren Herrn am Küchentisch und erklärt ihm seine Tabletten.' },
    { id: '1200', uhr: '12:00', laut: '12 Uhr', wann: 'mittags', was: 'Mittagessen', satz: 'Wir kochen und setzen uns mit an den Tisch.', bild: 'Eine Pflegerin und ein älterer Herr sitzen beim Mittagessen am Fenster.' },
    { id: '1500', uhr: '15:00', laut: '15 Uhr', wann: 'nachmittags', was: 'Einkauf und Wege', satz: 'Wir gehen mit zum Arzt oder kaufen ein.', bild: 'Zwei Pflegekräfte stützen einen älteren Herrn auf dem Weg zur Tür.' },
    { id: '1830', uhr: '18:30', laut: '18 Uhr 30', wann: 'abends', was: 'Verband und Spritze', satz: 'Wir messen den Puls und wechseln den Verband.', bild: 'Eine Pflegerin misst einem älteren Herrn im Bett den Puls.' },
    { id: '2100', uhr: '21:00', laut: '21 Uhr', wann: 'abends', was: 'Ins Bett gehen', satz: 'Wir helfen ins Bett und wünschen eine gute Nacht.', bild: 'Ein Pfleger deckt einen älteren Herrn am Abend zu.' },
  ];
  const film = $('[data-film]'), regler = $('#uhrzeit'), felder = $$('#hilfen input'), halt = $('[data-halt]');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)'), breit = matchMedia('(min-width: 960px)');
  const RUHE = 7000;              // so lange bleibt eine Szene, wenn der Tag von selbst läuft
  let jetzt = -1, laeuft = !ruhig.matches && !navigator.connection?.saveData, vonSelbst = laeuft, sichtbar = true, uhrwerk = 0;

  /* Eine Szene je Uhrzeit: Standbild unten, Film darüber. Das Standbild ist das erste Bild des Films, deshalb sieht man den Wechsel nicht. */
  const szenen = HILFEN.map(h => {
    let d = film.querySelector(`[data-szene="${h.id}"]`);
    if (!d) {
      d = Object.assign(document.createElement('div'), { className: 'szene' }); d.dataset.szene = h.id;
      d.innerHTML = `<picture><source media="(min-width: 960px)" srcset="./bild/${h.id}-breit.webp"><img src="./bild/${h.id}-schmal.webp" alt="${h.bild}" width="864" height="768" decoding="async"></picture>`;
      film.prepend(d);
    }
    const v = document.createElement('video');
    v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.preload = 'none'; v.disablePictureInPicture = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.addEventListener('playing', () => { const da = () => v.classList.add('da'); v.requestVideoFrameCallback ? v.requestVideoFrameCallback(da) : da(); });
    v.addEventListener('playing', () => lade((HILFEN.findIndex(x => x.id === h.id) + 1) % HILFEN.length), { once: true });
    d.append(v); return { d, v };
  });
  const quelle = i => `./film/${HILFEN[i].id}-${breit.matches ? 'breit' : 'schmal'}.mp4`;
  function lade(i) { const { v } = szenen[i], q = quelle(i); if (v.dataset.quelle === q) return; v.dataset.quelle = q; v.classList.remove('da'); v.src = q; v.preload = 'auto'; }
  function spiele() {
    szenen.forEach(({ v }, i) => {
      if (i === jetzt && laeuft && sichtbar) { lade(i); v.play()?.catch(() => {}); }
      else if (!v.paused) i === jetzt ? v.pause() : setTimeout(() => { if (i !== jetzt || !laeuft) v.pause(); }, 900);
    });
    halt.querySelector('span').textContent = laeuft ? 'Film anhalten' : 'Film abspielen';
    halt.querySelector('path').setAttribute('d', laeuft ? 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z' : 'M8 5v14l11-7z');
    clearTimeout(uhrwerk);
    if (vonSelbst && laeuft && sichtbar) uhrwerk = setTimeout(() => gehe((jetzt + 1) % HILFEN.length), RUHE);
  }
  function gehe(i) {
    const h = HILFEN[i];
    if (i !== jetzt) szenen.forEach(({ d }, k) => { d.classList.toggle('da', k === i); d.setAttribute('aria-hidden', k !== i); });
    jetzt = i; regler.value = i; film.closest('section').style.setProperty('--lauf', i / (HILFEN.length - 1));
    $('[data-uhr]').textContent = h.uhr + ' Uhr'; $('[data-satz]').textContent = h.satz;
    regler.setAttribute('aria-valuetext', h.laut + ', ' + h.was);
    felder.forEach((f, k) => f.closest('label').classList.toggle('jetzt', k === i));
    spiele();
  }
  // Sobald jemand selbst wählt, läuft der Tag nicht mehr von allein weiter.
  function selbst(i) { vonSelbst = false; gehe(i); }
  regler.addEventListener('input', () => selbst(+regler.value));
  halt.addEventListener('click', () => { laeuft = !laeuft; spiele(); });
  $('[data-marken]').innerHTML = HILFEN.map((h, i) => `<i style="left:${i / (HILFEN.length - 1) * 100}%">${h.uhr}</i>`).join('');
  breit.addEventListener('change', () => { szenen.forEach(({ v }) => { if (v.dataset.quelle) { v.classList.remove('da'); v.removeAttribute('src'); delete v.dataset.quelle; v.load(); } }); spiele(); });
  new IntersectionObserver(e => { sichtbar = e.at(-1).isIntersecting; spiele(); }, { threshold: 0.15 }).observe(film);
  document.addEventListener('visibilitychange', () => { sichtbar = !document.hidden; spiele(); });

  /* Zettel */
  const ANREDE = { mich: ['ich suche Hilfe für mich selbst.', 'Ich habe', 'Ich brauche'], mutter: ['ich rufe wegen meiner Mutter an.', 'Sie hat', 'Sie braucht'], vater: ['ich rufe wegen meines Vaters an.', 'Er hat', 'Er braucht'], partnerin: ['ich rufe wegen meiner Partnerin an.', 'Sie hat', 'Sie braucht'], partner: ['ich rufe wegen meines Partners an.', 'Er hat', 'Er braucht'], andere: ['ich suche Hilfe für jemanden, der mir nahesteht.', 'Die Person hat', 'Die Person braucht'] };
  const papier = $('[data-papier]'), fuer = $('#fuer'), grad = $('#grad');
  const gleich = (a, wahl) => a.dataset.hilfen === wahl.map(h => h.id).join();
  function schreibe() {
    const [gruss, hat, braucht] = ANREDE[fuer.value], wahl = HILFEN.filter((h, i) => felder[i].checked);
    const p = t => Object.assign(document.createElement('p'), { textContent: t });
    const teile = [p('Guten Tag, ' + gruss)], paket = $$('[data-paket]').find(a => gleich(a, wahl));
    if (paket) teile.push(p(`Uns interessiert das Paket „${paket.querySelector('h3').textContent}“.`));
    if (wahl.length) {
      const liste = document.createElement('ul');
      wahl.forEach(h => liste.append(Object.assign(document.createElement('li'), { textContent: `${h.wann}: ${h.was}` })));
      teile.push(p(braucht + ' Hilfe:'), liste);
    } else teile.push(p('Ich möchte mich über Hilfe zu Hause beraten lassen.'));
    teile.push(p(grad.value === '?' ? 'Den Pflegegrad weiß ich gerade nicht.' : grad.value === '0' ? 'Einen Pflegegrad gibt es noch nicht.' : `${hat} Pflegegrad ${grad.value}.`), p('Wann können Sie zu einem ersten Gespräch kommen?'));
    papier.replaceChildren(...teile);
    $('[data-zumzettel]').textContent = wahl.length ? `Zettel ansehen (${wahl.length})` : 'Zettel ansehen';
    $('[data-meldung]').textContent = '';
    $$('[data-paket]').forEach(a => { const an = a === paket; a.classList.toggle('gewaehlt', an); a.querySelector('button').setAttribute('aria-pressed', an); });
    $$('[data-balken] li').forEach(li => li.classList.toggle('ihrer', li.dataset.grad === grad.value));
    $('[data-gradsatz]').textContent = grad.value === '1' ? 'Mit Pflegegrad 1 gibt es diesen Monatsbetrag nicht. Rufen Sie uns an, wir klären, was möglich ist.' : +grad.value > 1 ? `Ihr Betrag mit Pflegegrad ${grad.value} ist hervorgehoben. Nicht genutztes Geld können Sie anteilig als Pflegegeld bekommen.` : 'Noch kein Pflegegrad? Ein Anruf bei der Pflegekasse genügt für den Antrag. Wir helfen Ihnen dabei.';
  }
  felder.forEach((f, i) => f.addEventListener('change', () => { schreibe(); if (f.checked) selbst(i); }));
  fuer.addEventListener('change', schreibe); grad.addEventListener('change', schreibe);
  $('#hilfen').addEventListener('submit', e => e.preventDefault());
  $('[data-kopieren]').addEventListener('click', async () => {
    const text = [...papier.children].map(e => e.tagName === 'UL' ? [...e.children].map(l => '- ' + l.textContent).join('\n') : e.textContent).join('\n');
    try { await navigator.clipboard.writeText(text); $('[data-meldung]').textContent = 'Kopiert. Sie können den Text jetzt einfügen.'; }
    catch { const a = getSelection(); a.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(papier); a.addRange(r); $('[data-meldung]').textContent = 'Der Text ist markiert. Bitte kopieren Sie ihn von Hand.'; }
  });

  /* Pakete setzen die passenden Haken und schreiben sich auf den Zettel. */
  $$('[data-paket]').forEach(a => a.querySelector('button').addEventListener('click', () => {
    const ids = a.classList.contains('gewaehlt') ? [] : a.dataset.hilfen.split(',');
    felder.forEach(f => { f.checked = ids.includes(f.value); }); schreibe();
    if (ids.length) selbst(HILFEN.findIndex(h => h.id === ids[0]));
  }));

  /* Beginn: die Hilfe, die der jetzigen Tageszeit am nächsten liegt */
  const probe = new URLSearchParams(location.search).get('uhr'), d = new Date(), t = probe ? +probe : d.getHours() + d.getMinutes() / 60;
  const stunde = h => +h.id.slice(0, 2) + h.id.slice(2) / 60;
  gehe(HILFEN.reduce((a, h, i) => Math.abs(stunde(h) - t) < Math.abs(stunde(HILFEN[a]) - t) ? i : a, 0)); schreibe();

  /* Abschnitte blenden beim Scrollen ein */
  if (!ruhig.matches) {
    const auf = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('auf'); auf.unobserve(x.target); } }), { rootMargin: '0px 0px -12% 0px' });
    $$('#pakete article, .papier, #kosten li').forEach(e => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('kommt'); auf.observe(e); } });
  }
}
