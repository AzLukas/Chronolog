// Chronolog – Bewegungs-Effekte (Version 1.1)
// Läuft getrennt von app.js und hängt sich nur ans DOM. Bei „Bewegung reduzieren“ (prefers-reduced-motion)
// bleiben die rein dekorativen Effekte aus; Halten zum Bestätigen funktioniert trotzdem.
//  1 Toggle squash       – Schalter (.tog) federn beim Umschalten
//  2 Hold to confirm     – rote Knöpfe in Bestätigungsfenstern (#dRow .btn.r) gedrückt halten
//  3 Magnetic button     – Haupt-Knöpfe folgen leicht der Maus (nur Maus/Trackpad)
//  4 Tap pill glide      – Auswahl-Pille gleitet zwischen Segmenten, Profil-Reitern, Epochen und Navigation
//  5 Skeleton handoff    – Platzhalter (FX.sk) blenden weich in den echten Inhalt über
//  6 Button to progress  – Knopf zeigt Fortschrittsbalken, solange die Aktion läuft
//  7 Origin-aware menu   – Menüs und Fenster wachsen aus dem Knopf, der sie geöffnet hat
//  8 Search expand       – Suchfeld wird beim Tippen breit (CSS in style.css)
//  9 Velocity tilt       – Reihen-Kacheln kippen mit der Mausgeschwindigkeit (Wisch-Kippen in app.js)
// 10 Seitenwechsel       – weicher Übergang zwischen den Seiten (View Transitions, Aufruf in app.js: FX.vt)
// 11 Handy-Leiste        – blendet beim Runterscrollen aus, beim Hochscrollen wieder ein
// 12 Abhaken             – Häkchen springt auf, kurzes Vibrieren (Android)
// 13 Nach oben           – runder Knopf erscheint in langen Listen
// 14 Tastatur „/“        – springt in die Suche
// 15 Toast wegwischen    – Hinweis unten zur Seite wischen
// 16 Rollende Zahlen     – Fortschritt zählt Ziffer für Ziffer weiter (FX.roll), Symbole wechseln weich (FX.icon)
// 17 Textgröße           – iPhone/iPad: Schrift folgt der in iOS eingestellten Textgröße
// 18 Blatt von unten     – Fenster am Handy nach unten wegwischen
// 19 Vibrieren           – kurzes Feedback bei Schaltern und Auswahl, längeres beim Feiern (Android; iPhone-Browser können das nicht)
window.FX = (() => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => mq.matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FX = { t: k => ({ 'hold.hint': 'Zum Bestätigen gedrückt halten' })[k] || k };

  // ---- 19 Vibrieren ----
  let okAt = -1e9;
  FX.tap = kind => {
    if (!navigator.vibrate) return;
    const now = performance.now();
    if (kind === 'ok') okAt = now; else if (now - okAt < 400) return; // kurzes Tippen soll das Feiern nicht abbrechen
    try { navigator.vibrate(kind === 'ok' ? [14, 50, 24] : 8); } catch (x) {}
  };

  // ---- 5 Skeleton: Platzhalter-HTML, das app.js statt „Lädt …“ einsetzt ----
  FX.sk = (n = 3, kind = 'row') => {
    const one = kind === 'row'
      ? '<div class="sk-row"><span class="sk sk-av"></span><span class="sk-col"><span class="sk sk-l" style="width:46%"></span><span class="sk sk-l" style="width:72%"></span></span></div>'
      : '<span class="sk sk-l"></span>';
    return `<div class="sk-wrap" aria-busy="true" aria-label="…">${one.repeat(n)}</div>`;
  };

  // ---- letzter Klick: für Fenster-Ursprung und Fortschritts-Knopf ----
  let lastPt = null, lastBtn = null, lastAt = 0;
  document.addEventListener('pointerdown', e => {
    lastPt = { x: e.clientX, y: e.clientY, at: performance.now() };
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button');
    if (b) { lastBtn = b; lastAt = performance.now(); }
  }, true);
  document.addEventListener('submit', e => {
    const b = e.submitter || (e.target.querySelector && e.target.querySelector('button[type=submit]'));
    if (b) { lastBtn = b; lastAt = performance.now(); }
  }, true);

  // ---- 7 Origin-aware: Fenster wachsen aus dem Klickpunkt ----
  const P = window.HTMLDialogElement && HTMLDialogElement.prototype;
  if (P && P.showModal) {
    const orig = P.showModal;
    P.showModal = function () {
      orig.call(this);
      this.querySelectorAll('.holdhint').forEach(x => x.remove());
      const hb = this.querySelector('#dRow .btn.r, [data-hold]'); if (hb) holdHint(hb);
      if (calm()) return;
      const r = this.getBoundingClientRect();
      const fresh = lastPt && performance.now() - lastPt.at < 1500;
      const x = fresh ? lastPt.x - r.left : r.width / 2, y = fresh ? lastPt.y - r.top : r.height / 2;
      this.style.transformOrigin = `${clamp(x, -r.width, r.width * 2)}px ${clamp(y, -r.height, r.height * 2)}px`;
      this.classList.remove('fx-pop'); void this.offsetWidth; this.classList.add('fx-pop');
    };
  }
  // Menüs: Sprachmenü und Filter-Menü
  const popFrom = (panel, anchor) => {
    if (!panel || !anchor || calm()) return;
    const a = anchor.getBoundingClientRect(), p = panel.getBoundingClientRect();
    const x = a.left + a.width / 2 - p.left, y = a.top + a.height / 2 - p.top;
    panel.style.transformOrigin = `${clamp(x, 0, p.width)}px ${y < 0 ? 0 : y > p.height ? p.height : y}px`;
    panel.classList.remove('fx-menu'); void panel.offsetWidth; panel.classList.add('fx-menu');
  };
  const menuObs = new MutationObserver(ms => ms.forEach(m => {
    const el = m.target;
    if (el.id === 'langMenu' && !el.hidden) popFrom(el, document.getElementById('langBtn'));
  }));
  document.addEventListener('toggle', e => {
    const d = e.target;
    if (d.classList && d.classList.contains('fmenu') && d.open) popFrom(d.querySelector('.fin'), d.querySelector('summary'));
  }, true);

  // ---- 2 Hold to confirm ----
  const HOLD_MS = 900;
  const isHold = b => b && b.matches && b.matches('#dRow .btn.r, [data-hold]');
  let hold = null;
  const holdHint = btn => {
    const row = btn.parentElement;
    if (!row || row.nextElementSibling?.classList.contains('holdhint')) return;
    const p = document.createElement('p');
    p.className = 'holdhint small'; p.textContent = FX.t('hold.hint');
    row.after(p);
  };
  const holdReset = (b, quick) => {
    if (!b) return;
    b.classList.remove('holding');
    b.style.setProperty('--hold', 0);
    if (!quick && !calm()) { b.classList.remove('fx-nudge'); void b.offsetWidth; b.classList.add('fx-nudge'); }
  };
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('button');
    if (!isHold(b) || e.button > 0) return;
    holdHint(b);
    const t0 = performance.now();
    hold = { b, t0, done: false };
    b.classList.add('holding');
    const step = now => {
      if (!hold || hold.b !== b) return;
      const p = clamp((now - t0) / HOLD_MS, 0, 1);
      b.style.setProperty('--hold', p);
      if (p >= 1) {
        hold.done = true; b.classList.remove('holding'); b.classList.add('held');
        if (navigator.vibrate) try { navigator.vibrate(12); } catch (x) {}
        b.dataset.fxHeld = '1'; b.click(); delete b.dataset.fxHeld;
        setTimeout(() => { b.classList.remove('held'); b.style.setProperty('--hold', 0); }, 400);
        hold = null; return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, true);
  const holdEnd = () => { if (hold && !hold.done) holdReset(hold.b); hold = null; };
  ['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, holdEnd, true));
  document.addEventListener('pointerout', e => { if (hold && e.target === hold.b && !hold.b.contains(e.relatedTarget)) holdEnd(); }, true);
  // Klick mit Maus/Finger nur nach dem Halten; Tastatur (detail 0) geht direkt
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button');
    if (!isHold(b) || b.dataset.fxHeld || e.detail === 0) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    holdHint(b);
  }, true);
  document.addEventListener('contextmenu', e => { if (isHold(e.target.closest && e.target.closest('button'))) e.preventDefault(); }, true);

  // ---- 1 Toggle squash ----
  document.addEventListener('change', e => {
    const i = e.target;
    if (!i.matches || !i.matches('.tog input[type=checkbox]') || calm()) return;
    i.classList.remove('sq'); void i.offsetWidth; i.classList.add('sq');
    setTimeout(() => i.classList.remove('sq'), 420);
  }, true);

  // ---- 3 Magnetic button ----
  const MAG = '.btn.p, .thbtn, .langbtn, .frl, .profl';
  let magEl = null;
  document.addEventListener('pointermove', e => {
    if (!fine.matches || calm() || e.pointerType !== 'mouse') return;
    const el = e.target.closest && e.target.closest(MAG);
    if (magEl && magEl !== el) { magEl.style.translate = ''; magEl.classList.remove('fx-mag'); magEl = null; }
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const k = r.width > 120 ? .12 : .28;
    el.classList.add('fx-mag');
    el.style.translate = `${clamp(dx * k, -7, 7).toFixed(1)}px ${clamp(dy * k * 1.3, -6, 6).toFixed(1)}px`;
    magEl = el;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (magEl) { magEl.style.translate = ''; magEl.classList.remove('fx-mag'); magEl = null; } });

  // ---- 9 Velocity tilt: Reihen-Kacheln ----
  let tilt = null;
  const tiltLoop = () => {
    if (!tilt) return;
    const s = tilt;
    s.rx += (s.tx - s.rx) * .18; s.ry += (s.ty - s.ry) * .18;
    s.tx *= .86; s.ty *= .86;
    s.el.style.setProperty('--rx', s.rx.toFixed(2) + 'deg');
    s.el.style.setProperty('--ry', s.ry.toFixed(2) + 'deg');
    if (Math.abs(s.rx) + Math.abs(s.ry) + Math.abs(s.tx) + Math.abs(s.ty) < .02 && s.left) {
      s.el.style.removeProperty('--rx'); s.el.style.removeProperty('--ry'); tilt = null; return;
    }
    requestAnimationFrame(tiltLoop);
  };
  document.addEventListener('pointermove', e => {
    if (!fine.matches || calm()) return;
    const el = e.target.closest && e.target.closest('.frt:not(.soon)');
    if (!el) { if (tilt) tilt.left = true; return; }
    if (!tilt || tilt.el !== el) {
      if (tilt) { tilt.el.style.removeProperty('--rx'); tilt.el.style.removeProperty('--ry'); }
      tilt = { el, rx: 0, ry: 0, tx: 0, ty: 0, left: false }; requestAnimationFrame(tiltLoop);
    }
    tilt.left = false;
    tilt.ty = clamp(tilt.ty + e.movementX * .35, -7, 7);
    tilt.tx = clamp(tilt.tx - e.movementY * .35, -6, 6);
  }, { passive: true });

  // ---- 4 Tap pill glide ----
  const GL = '.seg, .ptabs, #tabs, #eraChips';
  const ACT = '[aria-pressed=true],[aria-selected=true],[aria-current]';
  const lastPos = new WeakMap(); // Container bleibt, Inhalt wird oft neu gezeichnet → alte Position merken
  const glideOne = c => {
    let g = c.querySelector(':scope > .glide');
    const a = [...c.children].find(x => x.matches && x.matches(ACT) && !x.classList.contains('glide'));
    if (!c.offsetWidth) return;
    let fresh = false;
    if (!g) { g = document.createElement('i'); g.className = 'glide'; g.setAttribute('aria-hidden', 'true'); c.prepend(g); c.classList.add('fxg'); fresh = true; }
    if (!a) { g.style.opacity = 0; lastPos.delete(c); return; }
    const pos = { w: a.offsetWidth, h: a.offsetHeight, x: a.offsetLeft, y: a.offsetTop };
    const set = q => { g.style.width = q.w + 'px'; g.style.height = q.h + 'px'; g.style.transform = `translate(${q.x}px,${q.y}px)`; };
    const old = lastPos.get(c);
    if (fresh || g.style.opacity === '0' || calm()) {
      g.style.transition = 'none'; g.style.opacity = 1;
      set(fresh && old && !calm() ? old : pos); void g.offsetWidth; g.style.transition = '';
    }
    set(pos); lastPos.set(c, pos);
  };
  let glQ = 0;
  const glideAll = () => { if (glQ) return; glQ = requestAnimationFrame(() => { glQ = 0; document.querySelectorAll(GL).forEach(glideOne); }); };
  addEventListener('resize', glideAll);
  document.addEventListener('toggle', glideAll, true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(glideAll);

  // ---- 6 Button to progress ----
  const busyOn = b => { b.classList.remove('fx-done'); b.classList.add('fx-busy'); };
  const busyOff = b => {
    if (!b.classList.contains('fx-busy')) return;
    b.classList.remove('fx-busy');
    if (calm()) return;
    b.classList.add('fx-done'); setTimeout(() => b.classList.remove('fx-done'), 450);
  };

  // ---- 5 Skeleton-Übergabe: neuer Inhalt blendet weich ein, wenn ein Platzhalter verschwindet ----
  const handoff = (target, added) => {
    if (calm()) return;
    added.forEach(n => { if (n.nodeType === 1 && !n.classList.contains('sk-wrap') && !n.classList.contains('glide')) { n.classList.remove('fx-hand'); void n.offsetWidth; n.classList.add('fx-hand'); } });
  };

  // ---- 10 Seitenwechsel: View Transition um den Seitenwechsel legen (app.js ruft FX.vt) ----
  FX.vt = f => {
    if (!document.startViewTransition || calm() || document.querySelector('dialog[open]')) return f();
    const root = document.documentElement, off = () => root.classList.remove('fx-vt');
    root.classList.add('fx-vt');
    try { document.startViewTransition(f).finished.then(off, off); } catch (e) { off(); f(); }
  };

  // ---- 11 Handy-Leiste unten: beim Runterscrollen weg, beim Hochscrollen da ----
  const small = matchMedia('(max-width: 600px)');
  let lastY = scrollY, acc = 0, navQ = 0;
  addEventListener('scroll', () => {
    if (navQ) return;
    navQ = requestAnimationFrame(() => {
      navQ = 0;
      const y = scrollY, d = y - lastY; lastY = y;
      if (!small.matches || calm()) { document.body.classList.remove('nav-hide'); return; }
      acc = Math.sign(d) === Math.sign(acc) ? acc + d : d;
      const nearEnd = innerHeight + y > document.documentElement.scrollHeight - 80;
      if (y < 120 || nearEnd || acc < -24) document.body.classList.remove('nav-hide');
      else if (acc > 40 && !document.activeElement?.matches?.('input,textarea')) document.body.classList.add('nav-hide');
      topBtn && topBtn.classList.toggle('on', y > 1400 && !document.body.classList.contains('out'));
    });
  }, { passive: true });
  addEventListener('hashchange', () => { document.body.classList.remove('nav-hide'); acc = 0; });

  // ---- 12 Abhaken: Häkchen springt, Android vibriert kurz ----
  document.addEventListener('click', e => {
    const ck = e.target.closest && e.target.closest('.ck');
    if (!ck) return;
    requestAnimationFrame(() => {
      const it = ck.closest('.it'), done = it && it.classList.contains('done');
      if (!calm()) { ck.classList.remove('fx-ck', 'fx-unck'); void ck.offsetWidth; ck.classList.add(done ? 'fx-ck' : 'fx-unck'); }
      if (done) FX.tap();
    });
  });

  // ---- 13 Nach oben ----
  let topBtn = null;
  const mkTop = () => {
    topBtn = document.createElement('button');
    topBtn.type = 'button'; topBtn.className = 'totop';
    topBtn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    const lab = () => { const l = FX.t('top.btn'); topBtn.setAttribute('aria-label', l); topBtn.title = l; };
    lab(); topBtn.addEventListener('pointerenter', lab);
    topBtn.addEventListener('click', () => { scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); topBtn.classList.remove('on'); });
    document.body.append(topBtn);
  };

  // ---- 14 Taste „/“ springt in die Suche (nicht beim Tippen) ----
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const a = document.activeElement;
    if (a && (a.matches('input,textarea,select') || a.isContentEditable) || document.querySelector('dialog[open]')) return;
    const q = [...document.querySelectorAll('#q, #hSearch')].find(x => x.offsetParent);
    if (q) { e.preventDefault(); q.focus(); q.select && q.select(); }
  });

  // ---- 15 Toast zur Seite wischen ----
  (() => {
    let sx = null, el = null, dx = 0;
    document.addEventListener('touchstart', e => { el = e.target.closest && e.target.closest('#toast'); if (el && !e.target.closest('button')) { sx = e.touches[0].clientX; dx = 0; el.style.transition = 'none'; } else el = null; }, { passive: true });
    document.addEventListener('touchmove', e => { if (!el) return; dx = e.touches[0].clientX - sx; el.style.transform = `translateX(calc(-50% + ${dx}px))`; el.style.opacity = String(Math.max(.2, 1 - Math.abs(dx) / 220)); }, { passive: true });
    document.addEventListener('touchend', () => {
      if (!el) return;
      el.style.transition = '';
      if (Math.abs(dx) > 90) { el.hidden = true; }
      el.style.transform = ''; el.style.opacity = ''; el = null;
    });
  })();

  // ---- 16 Rollende Zahlen und Symbol-Wechsel ----
  // Rollt nur, wenn sich im selben Satz (key, z. B. dieselbe Reihe) nur Zahlen geändert haben.
  FX.roll = (el, txt, key) => {
    const old = el.dataset.rl, same = el.dataset.rlk === String(key);
    if (same && old === txt) return;
    el.dataset.rl = txt; el.dataset.rlk = key; clearTimeout(el._rl);
    const re = /\d+/g, a = (old || '').match(re) || [], b = txt.match(re) || [];
    if (!same || calm() || !el.offsetParent || old.replace(re, '#') !== txt.replace(re, '#')) { el.textContent = txt; return; }
    const out = []; let at = 0, i = 0;
    for (const m of txt.matchAll(re)) {
      out.push(txt.slice(at, m.index)); at = m.index + m[0].length;
      const o = a[i], n = b[i++];
      if (o === n) { out.push(n); continue; }
      const op = o.padStart(n.length, ' ').slice(-n.length);
      [...n].forEach((c, j) => {
        if (c === op[j]) { out.push(c); return; }
        const s = document.createElement('span'); s.className = 'rl';
        s.style.setProperty('--d', +n > +o ? 1 : -1); s.style.setProperty('--n', n.length - 1 - j);
        [op[j], c].forEach(x => { const d = document.createElement('i'); d.textContent = x; s.append(d); });
        out.push(s);
      });
    }
    out.push(txt.slice(at));
    el.replaceChildren(...out);
    el._rl = setTimeout(() => { el.textContent = txt; }, 700);
  };
  FX.icon = (el, svg, key) => {
    const was = el.dataset.ic; el.dataset.ic = key;
    if (was === key && el.firstElementChild) return;
    const o = el.querySelector('svg:not(.fx-symout)');
    if (!o || !was || calm()) { el.innerHTML = svg; return; }
    el.querySelectorAll('.fx-symout').forEach(x => x.remove());
    o.classList.remove('fx-symin'); o.classList.add('fx-symout');
    el.insertAdjacentHTML('beforeend', svg); el.lastElementChild.classList.add('fx-symin');
    setTimeout(() => o.remove(), 220);
  };

  // ---- 17 Textgröße von iOS übernehmen (Standard dort: 17px) – nur größer, nie kleiner ----
  if (fine.matches === false && window.CSS && CSS.supports('font', '-apple-system-body')) {
    const fit = () => {
      const p = document.createElement('span');
      p.style.cssText = 'font:-apple-system-body;position:absolute;visibility:hidden';
      document.body.append(p); const k = parseFloat(getComputedStyle(p).fontSize) / 17; p.remove();
      document.documentElement.style.fontSize = k > 1.02 ? Math.min(k, 1.5) * 100 + '%' : '';
    };
    const go = () => { fit(); document.addEventListener('visibilitychange', () => { if (!document.hidden) fit(); }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  }

  // ---- 18 Blatt nach unten wegwischen ----
  (() => {
    let s = null;
    const reset = d => { d.style.transition = ''; d.style.transform = ''; };
    document.addEventListener('touchstart', e => {
      s = null;
      const d = e.target.closest && e.target.closest('dialog[open]:not(.wrapdlg)');
      if (!d || !small.matches || e.touches.length > 1 || e.target.closest('input,textarea,select')) return;
      for (let n = e.target; n && n !== d.parentElement; n = n.parentElement) if (n.scrollTop > 0) return;
      const t = e.touches[0]; s = { d, x: t.clientX, y: t.clientY, at: performance.now(), dy: 0, on: false };
    }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (!s) return;
      const t = e.touches[0], dy = t.clientY - s.y, dx = t.clientX - s.x;
      if (!s.on) {
        if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return;
        if (dy <= 0 || Math.abs(dx) > dy) { s = null; return; }
        s.on = true; s.d.classList.remove('fx-pop'); s.d.style.transition = 'none';
      }
      if (e.cancelable) e.preventDefault();
      s.dy = Math.max(0, dy); s.d.style.transform = `translateY(${s.dy}px)`;
    }, { passive: false });
    const end = e => {
      const c = s; s = null;
      if (!c || !c.on) return;
      const d = c.d, v = c.dy / (performance.now() - c.at);
      d.style.transition = calm() ? 'none' : 'transform .24s cubic-bezier(.3,.9,.4,1)';
      if (e.type === 'touchcancel' || (c.dy < 110 && !(v > .6 && c.dy > 40))) { d.style.transform = ''; setTimeout(() => reset(d), 260); return; }
      d.style.transform = 'translateY(100%)';
      // wie die Esc-Taste: erst „cancel“, dann schließen
      setTimeout(() => { if (d.open && d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close(); reset(d); }, calm() ? 0 : 220);
    };
    document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
  })();

  // ---- 19 Vibrieren bei Schaltern und Auswahl ----
  document.addEventListener('change', e => { if (e.target.matches && e.target.matches('.tog input, input[type=radio]')) FX.tap(); }, true);
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.seg button, .chipb, .ep, .thbtn')) FX.tap(); });

  // ein Beobachter für alles
  const mo = new MutationObserver(ms => {
    let gl = false;
    for (const m of ms) {
      if (m.type === 'attributes') {
        if (m.attributeName === 'disabled' && m.target.matches && m.target.matches('button')) {
          const b = m.target;
          if (b.disabled && b === lastBtn && performance.now() - lastAt < 2500) busyOn(b);
          else if (!b.disabled) busyOff(b);
        } else gl = true;
        continue;
      }
      if ([...m.removedNodes].some(n => n.nodeType === 1 && (n.classList.contains('sk-wrap') || (n.querySelector && n.querySelector('.sk-wrap')))))
        handoff(m.target, [...m.addedNodes]);
      if (m.addedNodes.length) gl = true;
    }
    if (gl) glideAll();
  });
  const startObs = () => {
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-selected', 'aria-current', 'hidden', 'disabled'] });
    const lm = document.getElementById('langMenu');
    if (lm) menuObs.observe(lm, { attributes: true, attributeFilter: ['hidden'] });
    glideAll(); mkTop();
  };
  if (document.body) startObs(); else document.addEventListener('DOMContentLoaded', startObs);

  return FX;
})();
