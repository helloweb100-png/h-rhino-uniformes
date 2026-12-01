/* =========================================================
   H RHINO · Uniformes y publicidad — script.js
   Todo es mejora progresiva: sin JS (o si algo falla) el contenido queda visible.
   ========================================================= */
(function () {
  'use strict';
  window.__rhino = 1;

  /* ---- ÚNICA constante con el número de WhatsApp ---- */
  const WHATSAPP_NUMERO = "525534136772";

  const root = document.documentElement;
  root.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad2 = n => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePtr = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const desk = () => innerWidth >= 900;
  let vw = innerWidth, vh = innerHeight;
  const safe = fn => { try { fn(); } catch (e) { /* una sección nunca debe romper a las demás */ } };

  /* =========================================================
     WhatsApp
     ========================================================= */
  function urlWhatsApp(texto) {
    return 'https://wa.me/' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent(texto);
  }
  function abrirWhatsApp(texto) {
    if (!WHATSAPP_NUMERO) return;
    window.open(urlWhatsApp(texto), '_blank', 'noopener');
  }
  function enlazarWa(el) {
    if (!WHATSAPP_NUMERO) { el.hidden = true; return; }
    el.href = urlWhatsApp(el.dataset.wa);
    el.target = '_blank';
    el.rel = 'noopener';
  }
  safe(() => {
    $$('[data-wa]').forEach(el => {
      enlazarWa(el);
      el.addEventListener('click', e => { e.preventDefault(); abrirWhatsApp(el.dataset.wa); });
    });
    if (!WHATSAPP_NUMERO) { const f = $('#wa-flota'); if (f) f.hidden = true; const e = $('#cot-env'); if (e) e.hidden = true; }
  });

  /* =========================================================
     Cargador: «Forjando tu uniforme»
     ========================================================= */
  const carg = $('#cargador');
  let abierto = false;
  function abrirCargador() {
    if (abierto) return; abierto = true;
    if (carg) {
      carg.style.animation = 'none';
      carg.classList.add('abre');
      setTimeout(() => { carg.classList.add('fin'); carg.setAttribute('aria-hidden', 'true'); }, 480);
    }
    setTimeout(() => { document.body.classList.add('listo'); safe(iniciarHero); }, 120);
  }
  safe(() => {
    if (!carg) { abrirCargador(); return; }
    const num = $('#cg-num'), prog = $('#cg-prog'), aguja = $('#cg-aguja');
    const DUR = reduce ? 500 : 1850, t0 = performance.now();
    (function paso(now) {
      const p = clamp((now - t0) / DUR);
      const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      prog.setAttribute('stroke-dashoffset', (100 - e * 100).toFixed(2));
      const a = e * Math.PI * 2 - Math.PI / 2;
      aguja.setAttribute('transform', 'translate(' + (80 + 70 * Math.cos(a)).toFixed(2) + ' ' + (80 + 70 * Math.sin(a)).toFixed(2) + ')');
      num.textContent = pad2(Math.round(e * 100)).padStart(3, '0') + '%';
      if (p < 1) requestAnimationFrame(paso); else abrirCargador();
    })(t0);
  });
  setTimeout(abrirCargador, 2000); // respaldo si requestAnimationFrame se pausa

  /* =========================================================
     Menú móvil
     ========================================================= */
  safe(() => {
    const b = $('#burger'), m = $('#menu');
    const set = on => {
      m.classList.toggle('abierto', on); b.setAttribute('aria-expanded', on);
      m.setAttribute('aria-hidden', !on); b.setAttribute('aria-label', on ? 'Cerrar menú' : 'Abrir menú');
      document.body.classList.toggle('menu-abierto', on);
    };
    b.addEventListener('click', () => set(!m.classList.contains('abierto')));
    $$('a', m).forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    addEventListener('resize', () => { if (innerWidth >= 1000) set(false); });
  });

  /* =========================================================
     Revelado a prueba de fallos
     ========================================================= */
  const rvEls = $$('[data-rv],.dib');
  function contar(el) {
    const objetivos = el.matches('.num[data-n]') ? [el] : $$('.num[data-n]', el);
    objetivos.forEach(n => {
      if (n._hecho) return; n._hecho = true;
      const fin = +n.dataset.n;
      if (reduce) { n.textContent = fin; return; }
      const o = { v: 0 };
      if (window.anime) {
        anime({ targets: o, v: fin, round: 1, duration: 1500, easing: 'easeOutExpo', update: () => { n.textContent = o.v; }, complete: () => { n.textContent = fin; } });
      } else {
        const t0 = performance.now();
        (function s(now) { const p = clamp((now - t0) / 1400); n.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(s); else n.textContent = fin; })(t0);
      }
    });
  }
  function revelar(el) {
    if (el.classList.contains('on')) return;
    el.classList.add('on');
    if (el.hasAttribute('data-tilt')) setTimeout(() => el.classList.add('fin'), 1300);
    contar(el);
  }
  const ioRv = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { revelar(e.target); ioRv.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -5% 0px' }) : null;
  rvEls.forEach(el => ioRv ? ioRv.observe(el) : revelar(el));
  if (reduce) rvEls.forEach(revelar);
  function revelarGeometria() {
    rvEls.forEach(el => { if (!el.classList.contains('on') && el.getBoundingClientRect().top < vh * .96) revelar(el); });
  }
  setTimeout(revelarGeometria, 2000);
  setTimeout(revelarGeometria, 4500);
  addEventListener('beforeprint', () => rvEls.forEach(revelar));

  /* =========================================================
     Scroll: un solo bucle (hilo dorado + --p de cada sección)
     ========================================================= */
  const cab = $('#cab'), waFlota = $('#wa-flota'), burbuja = $('#wa-burbuja');
  const scrubEls = $$('[data-scrub]');
  const hooks = {};
  const secciones = $$('section[data-nodo]');
  let lastY = scrollY, ticking = false, waVisto = false, nodos = [], etiquetaAct = '';
  const hiloLabel = $('#hilo-label'), nodosBox = $('#hilo-nodos');

  function construirNodos() {
    if (!nodosBox) return;
    nodosBox.innerHTML = '';
    const total = Math.max(1, document.documentElement.scrollHeight - vh);
    nodos = secciones.map(s => {
      const i = document.createElement('i');
      const pos = clamp((s.getBoundingClientRect().top + scrollY) / total);
      i.style.top = (pos * 100).toFixed(2) + '%';
      nodosBox.appendChild(i);
      return { i, pos };
    });
  }

  function scrubear() {
    scrubEls.forEach(el => {
      const r = el.getBoundingClientRect();
      const modo = el.dataset.scrub;
      let p = 0;
      if (modo === 'pin') p = clamp(-r.top / Math.max(1, r.height - vh));
      else if (modo === 'pass') p = clamp(-r.top / Math.max(1, r.height));
      else if (modo === 'enter') p = clamp((vh - r.top) / (vh * .9));
      else if (modo === 'line') p = clamp((vh * .62 - r.top) / Math.max(1, r.height));
      el._p = p;
      el.style.setProperty('--p', p.toFixed(4));
      const h = hooks[el.id]; if (h) h(p, el);
    });
  }

  function frame() {
    ticking = false;
    const y = scrollY;
    const total = Math.max(1, document.documentElement.scrollHeight - vh);
    const prog = clamp(y / total);
    root.style.setProperty('--prog', prog.toFixed(4));
    // header
    cab.classList.toggle('compacto', y > 24);
    const menuAbierto = document.body.classList.contains('menu-abierto');
    if (y > lastY + 6 && y > 320 && !menuAbierto) cab.classList.add('oculto');
    else if (y < lastY - 6 || y < 320) cab.classList.remove('oculto');
    lastY = y;
    // whatsapp flotante
    if (waFlota && WHATSAPP_NUMERO) {
      const ver = y > vh * .7;
      waFlota.classList.toggle('ver', ver);
      if (ver && !waVisto) {
        waVisto = true;
        setTimeout(() => { burbuja && burbuja.classList.add('ver'); setTimeout(() => burbuja && burbuja.classList.remove('ver'), 5000); }, 6000);
      }
    }
    // hilo: nodos + etiqueta
    nodos.forEach(n => n.i.classList.toggle('on', prog >= n.pos - .001));
    let act = secciones[0];
    secciones.forEach(s => { if (s.getBoundingClientRect().top <= vh * .4) act = s; });
    if (act && hiloLabel && act.dataset.nodo !== etiquetaAct) { etiquetaAct = act.dataset.nodo; hiloLabel.textContent = etiquetaAct; }
    safe(scrubear);
    safe(tarjetasGiros);
    safe(pasosLit);
    safe(tecnicaPorScroll);
    safe(faqParallax);
    revelarGeometria();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { vw = innerWidth; vh = innerHeight; layoutGiros(); construirNodos(); onScroll(); }, { passive: true });

  /* =========================================================
     Hero
     ========================================================= */
  const hero = $('#inicio');
  const letras = [];
  safe(() => {
    let idx = 0;
    $$('.h1l', $('#h1')).forEach(linea => {
      const texto = linea.textContent.trim();
      linea.textContent = '';
      linea.setAttribute('aria-hidden', 'true');
      texto.split(' ').forEach((pal, k, arr) => {
        const w = document.createElement('span'); w.className = 'pal';
        Array.from(pal).forEach(c => {
          const s = document.createElement('span'); s.className = 'ch'; s.textContent = c;
          s.style.setProperty('--i', idx++); w.appendChild(s); letras.push(s);
        });
        linea.appendChild(w);
        if (k < arr.length - 1) linea.appendChild(document.createTextNode(' '));
      });
    });
  });
  function iniciarHero() {
    const mostrar = () => letras.forEach(c => c.classList.add('in'));
    setTimeout(mostrar, 3800);
    if (reduce) { mostrar(); return; }
    if (window.anime) {
      anime({ targets: letras, opacity: [0, 1], translateY: ['.6em', '0em'], filter: ['blur(8px)', 'blur(0px)'], delay: anime.stagger(28), duration: 850, easing: 'easeOutExpo', complete: mostrar });
      const resto = $$('.hero-txt > :not(h1)');
      resto.forEach(e => { e.style.opacity = 0; });
      anime({ targets: resto, opacity: [0, 1], translateY: [22, 0], delay: anime.stagger(110, { start: 500 }), duration: 900, easing: 'easeOutCubic' });
      setTimeout(() => resto.forEach(e => { e.style.opacity = 1; e.style.transform = ''; }), 3800);
    } else {
      mostrar();
    }
  }
  // Frase rotativa
  safe(() => {
    const items = $$('#rota b'); if (items.length < 2) return;
    let k = 0;
    setInterval(() => {
      const a = items[k]; k = (k + 1) % items.length; const b = items[k];
      a.classList.remove('on'); a.classList.add('sale');
      b.classList.remove('sale'); b.style.transition = 'none'; b.style.transform = 'translateY(110%)'; void b.offsetWidth;
      b.style.transition = ''; b.style.transform = ''; b.classList.add('on');
      setTimeout(() => a.classList.remove('sale'), 700);
    }, 2400);
  });
  // Marcas del anillo «costura»
  safe(() => {
    const g = $('#marcas'); if (!g) return;
    for (let i = 0; i < 12; i++) {
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      const a = i * Math.PI / 6;
      l.setAttribute('x1', (86 * Math.cos(a)).toFixed(2)); l.setAttribute('y1', (86 * Math.sin(a)).toFixed(2));
      l.setAttribute('x2', (98 * Math.cos(a)).toFixed(2)); l.setAttribute('y2', (98 * Math.sin(a)).toFixed(2));
      l.setAttribute('stroke', '#F5B31B'); l.setAttribute('stroke-width', '1.5'); l.setAttribute('stroke-linecap', 'round');
      g.appendChild(l);
    }
  });
  // Puntero: foco de luz + inclinación 3D del emblema
  const ptr = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0 };
  let tilt = { x: 0, y: 0 };
  safe(() => {
    if (!finePtr) return;
    addEventListener('pointermove', e => {
      ptr.x = e.clientX; ptr.y = e.clientY;
      ptr.nx = (e.clientX / vw - .5) * 2; ptr.ny = (e.clientY / vh - .5) * 2;
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
    const em = $('#em3d'); let vis = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(hero);
    (function loop() {
      if (vis && !reduce) {
        tilt.x = lerp(tilt.x, ptr.nx, .08); tilt.y = lerp(tilt.y, ptr.ny, .08);
        em.style.transform = 'rotateX(' + (-tilt.y * 10).toFixed(2) + 'deg) rotateY(' + (tilt.x * 10).toFixed(2) + 'deg)';
      }
      requestAnimationFrame(loop);
    })();
  });
  // Inclinación 3D de tarjetas
  safe(() => {
    if (!finePtr) return;
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 10).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 10).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  });

  /* =========================================================
     Brasas y chispas (canvas)
     ========================================================= */
  function brasas(canvas, opts) {
    if (!canvas || reduce) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let w = 0, h = 0, dpr = 1, parts = [], vis = true;
    const N = innerWidth < 700 ? opts.movil : opts.escritorio;
    function iniciar() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect(); w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = [];
      for (let i = 0; i < N; i++) {
        const azul = i % 3 === 0;
        parts.push({ x: Math.random() * w, y: Math.random() * h, r: azul ? 1.2 + Math.random() * 1.2 : 1 + Math.random() * 2.2, vy: .15 + Math.random() * .45, ph: Math.random() * 6.28, amp: 8 + Math.random() * 22, f: .4 + Math.random() * .8, azul, vx: 0, bx: 0 });
        parts[i].bx = parts[i].x;
      }
    }
    iniciar();
    addEventListener('resize', iniciar);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(canvas);
    let t = 0;
    (function loop() {
      requestAnimationFrame(loop);
      if (!vis || document.hidden) return;
      t += .016;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const rc = canvas.getBoundingClientRect();
      const px = ptr.x - rc.left, py = ptr.y - rc.top;
      for (const p of parts) {
        p.y -= p.vy * (p.azul ? .6 : 1);
        if (p.azul && finePtr) {
          const dx = px - p.x, dy = py - p.y, d = Math.hypot(dx, dy);
          if (d < 220 && d > 1) { p.bx += dx * .0009; p.y += dy * .0004; }
        }
        p.x = p.bx + Math.sin(t * p.f + p.ph) * p.amp;
        if (p.y < -12) { p.y = h + 12; p.bx = Math.random() * w; }
        const a = .35 + .55 * Math.abs(Math.sin(t * p.f * 1.7 + p.ph));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (p.azul ? 1 : 1.6), 0, 6.283);
        ctx.fillStyle = p.azul ? 'rgba(80,140,255,' + (a * .8) + ')' : 'rgba(255,200,80,' + (a * .22) + ')';
        ctx.fill();
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = p.azul ? 'rgba(160,200,255,' + a + ')' : 'rgba(255,217,120,' + a + ')';
        ctx.fill();
      }
      ctx.lineWidth = .6;
      for (let i = 0; i < parts.length; i++) {
        const a = parts[i]; if (!a.azul) continue;
        for (let j = i + 1; j < parts.length; j++) {
          const b = parts[j]; if (!b.azul) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 120) { ctx.strokeStyle = 'rgba(70,130,255,' + ((1 - d / 120) * .45) + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    })();
  }
  safe(() => brasas($('#brasas'), { movil: 36, escritorio: 70 }));
  safe(() => brasas($('#brasas2'), { movil: 30, escritorio: 56 }));

  /* =========================================================
     Marquesinas reactivas al scroll
     ========================================================= */
  safe(() => {
    const filas = $$('.mq-fila'); if (!filas.length || reduce) return;
    $$('.mq').forEach(m => m.classList.add('js-mq'));
    const est = filas.map(f => {
      const pista = $('.mq-pista', f);
      return { f, pista, dir: +f.dataset.dir, x: 0, vis: true, inic: false };
    });
    est.forEach(s => { if ('IntersectionObserver' in window) new IntersectionObserver(es => { s.vis = es[0].isIntersecting; }).observe(s.f); });
    let sv = 0, ly = scrollY, lt = performance.now(), sk = 0;
    (function loop(now) {
      requestAnimationFrame(loop);
      const dt = Math.min(.05, (now - lt) / 1000); lt = now;
      const v = scrollY - ly; ly = scrollY;
      sv = lerp(sv, v, .12);
      sk = lerp(sk, clamp(sv * .35, -6, 6), .15);
      est.forEach(s => {
        const half = s.pista.scrollWidth / 2; if (!half) return;
        if (!s.inic) { s.x = s.dir === 1 ? -half * .5 : 0; s.inic = true; }
        if (!s.vis) return;
        const base = half / 40;
        const rapido = base * (1 + Math.abs(sv) * .18);
        s.x += s.dir * -1 * -1 * 0; // (claridad) la dirección se aplica abajo
        s.x += (s.dir === -1 ? -1 : 1) * rapido * dt;
        if (s.dir === -1 && s.x <= -half) s.x += half;
        if (s.dir === 1 && s.x >= 0) s.x -= half;
        s.pista.style.transform = 'translate3d(' + s.x.toFixed(1) + 'px,0,0)';
        s.f.style.transform = 'skewX(' + (s.dir === -1 ? -sk : sk).toFixed(2) + 'deg)';
      });
    })(performance.now());
  });

  /* =========================================================
     S3 Giros: scroll horizontal fijado / tarjetas apiladas
     ========================================================= */
  const giros = $('#giros'), riel = $('#gi-riel');
  const gPaneles = $$('.gi-panel', riel || document);
  const gEtiquetas = ['Intro', '01 · Seguridad privada', '02 · Policíaco', '03 · Industrial', '04 · Empresarial', '05 · Negocios'];
  let maxTx = 0;
  function layoutGiros() {
    if (!giros || !riel) return;
    if (desk()) {
      maxTx = Math.max(0, riel.scrollWidth - vw);
      giros.style.setProperty('--h', (maxTx + vh) + 'px');
    } else {
      giros.style.removeProperty('--h'); giros.style.removeProperty('--tx'); maxTx = 0;
    }
  }
  hooks.giros = p => {
    if (desk()) {
      giros.style.setProperty('--tx', (-p * maxTx).toFixed(1));
      const k = Math.min(5, Math.floor(p * 6));
      const l = $('#gi-label'); if (l && l.textContent !== gEtiquetas[k]) l.textContent = gEtiquetas[k];
    }
  };
  function tarjetasGiros() {
    if (!giros || desk()) return;
    gPaneles.forEach((pn, i) => {
      const sig = gPaneles[i + 1]; if (!sig) { pn.style.setProperty('--cp', 0); return; }
      const h = pn.getBoundingClientRect().height || 1;
      const st = 76 + i * 14;
      pn.style.setProperty('--cp', clamp((h - (sig.getBoundingClientRect().top - st)) / h).toFixed(3));
    });
  }
  addEventListener('load', () => { layoutGiros(); construirNodos(); onScroll(); });

  /* =========================================================
     S4 Seguridad: escaneo HUD
     ========================================================= */
  const seg = $('#seguridad');
  const segItems = $$('#seg-lista li');
  const miraPos = [[28, 27], 'full', [31, 53], [28, 76], [78, 77], [76, 29], [48, 74], 'full'];
  const segNombres = ['CASCOS', 'CHALECOS', 'LENTES', 'GUANTES', 'CALZADO', 'AUDITIVA', 'RESPIRATORIA', 'EPP'];
  let segActual = -1, segManual = 0;
  function setSeg(i) {
    if (i === segActual) return; segActual = i;
    segItems.forEach((li, k) => li.classList.toggle('on', k === i));
    const n = $('#seg-n'); if (n) n.textContent = pad2(i + 1);
    const et = $('#hud-etq'); if (et) et.textContent = 'EPP · ' + segNombres[i];
    const m = $('#mira'), pos = miraPos[i];
    if (!m) return;
    if (pos === 'full') m.classList.add('full');
    else { m.classList.remove('full'); m.style.left = pos[0] + '%'; m.style.top = pos[1] + '%'; }
  }
  safe(() => {
    setSeg(0);
    hooks.seguridad = p => { if (desk() && Date.now() > segManual) setSeg(Math.min(7, Math.floor(p * 8))); };
    $$('button', $('#seg-lista')).forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (desk()) {
        const top = seg.getBoundingClientRect().top + scrollY;
        segManual = Date.now() + 1200;
        setSeg(i);
        scrollTo({ top: top + ((i + .5) / 8) * (seg.offsetHeight - vh), behavior: 'smooth' });
      } else { segManual = Date.now() + 6000; setSeg(i); }
    }));
    let visSeg = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visSeg = es[0].isIntersecting; }).observe(seg);
    setInterval(() => { if (!desk() && visSeg && Date.now() > segManual) setSeg((segActual + 1) % 8); }, 1800);
  });

  /* =========================================================
     S5 Personalización
     ========================================================= */
  const tecLis = $$('#tec-lista li'), visor = $('#visor');
  let tecActual = -1, tecManual = 0;
  const tecEtq = ['01 · Bordado', '02 · Estampado', '03 · Vinil textil', '04 · Transfer', '05 · DTF'];
  function setTec(i) {
    if (i === tecActual) return; tecActual = i;
    tecLis.forEach((li, k) => li.classList.toggle('on', k === i));
    $$('.visor-in > .vis', visor).forEach((v, k) => v.classList.toggle('on', k === i));
    const e = $('#visor-etq'); if (e) e.textContent = tecEtq[i];
  }
  safe(() => {
    $$('.tec-m').forEach(c => {
      const orig = $('.visor-in > .vis[data-vis="' + c.dataset.vis + '"]', visor);
      if (orig) { const cl = orig.cloneNode(true); cl.classList.add('on'); cl.querySelectorAll('[loading]').forEach(i => i.loading = 'lazy'); c.appendChild(cl); }
    });
    setTec(0);
    tecLis.forEach((li, k) => {
      const go = () => { tecManual = Date.now() + 2500; setTec(k); };
      $('button', li).addEventListener('click', go);
      $('button', li).addEventListener('focus', go);
      li.addEventListener('mouseenter', () => { if (finePtr) go(); });
    });
  });
  function tecnicaPorScroll() {
    if (Date.now() < tecManual || !tecLis.length) return;
    const sec = $('#personalizacion').getBoundingClientRect();
    if (sec.bottom < 0 || sec.top > vh) return;
    let best = 0, dist = 1e9;
    tecLis.forEach((li, k) => { const r = li.getBoundingClientRect(); const d = Math.abs((r.top + r.height / 2) - vh * .5); if (d < dist) { dist = d; best = k; } });
    setTec(best);
  }

  /* =========================================================
     S6 Mezclilla
     ========================================================= */
  safe(() => {
    const OZ = [8, 10, 12, 14], FILL = [40, 60, 80, 100];
    const rng = $('#peso'), tela = $('#tela'), btns = $$('.paradas button'), cta = $('#mez-cta'), ctaT = $('#mez-cta-t');
    const d = $('#odo-d'), u = $('#odo-u'), fill = $('#peso-fill');
    function set(i) {
      const oz = OZ[i];
      rng.value = i; rng.setAttribute('aria-valuetext', oz + ' onzas');
      btns.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      tela.style.setProperty('--g', oz); tela.style.setProperty('--tinte', (.12 + i * .26).toFixed(2));
      fill.style.width = FILL[i] + '%';
      d.style.transform = 'translateY(' + (oz >= 10 ? -1 : 0) + 'em)';
      u.style.transform = 'translateY(' + (-(oz % 10)) + 'em)';
      ctaT.textContent = 'Ayúdenme a elegir mi mezclilla de ' + oz + ' oz';
      cta.dataset.wa = 'Hola, H Rhino. Ayúdenme a elegir mi mezclilla de ' + oz + ' oz.';
      enlazarWa(cta);
    }
    rng.addEventListener('input', () => set(+rng.value));
    btns.forEach(b => b.addEventListener('click', () => set(+b.dataset.i)));
    set(2);
  });

  /* =========================================================
     S7 Publicidad
     ========================================================= */
  safe(() => {
    const lona = $('#lona'), chips = $$('#chips-pub button');
    chips.forEach(b => b.addEventListener('click', () => {
      lona.dataset.fmt = b.dataset.f;
      chips.forEach(x => x.setAttribute('aria-pressed', x === b));
    }));
  });

  /* =========================================================
     S8 Catálogo: la imagen que se abre
     ========================================================= */
  safe(() => {
    const sec = $('#catalogo'), card = $('#cat-card'), zoom = $('#cat-zoom'), box = $('#hotspots');
    const ficha = $('#ficha-hs'), ft = $('#fh-t'), fwa = $('#fh-wa');
    const HS = [['Máquina de bordado', 10, 10], ['Uniformes', 20, 54], ['Seguridad industrial', 59, 57], ['Personalización', 88, 52], ['Otros productos', 35, 78], ['Mezclilla', 54, 79], ['Publicidad', 76, 77], ['Envíos a todo el país', 59, 92]];
    function cerrarFicha() { ficha.hidden = true; zoom.style.setProperty('--z', 1); }
    HS.forEach(([n, x, y]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'hs'; b.style.left = x + '%'; b.style.top = y + '%'; b.setAttribute('aria-label', 'Ver ' + n);
      b.addEventListener('click', () => {
        ft.textContent = n;
        fwa.dataset.wa = 'Hola, H Rhino. Me interesa esto del catálogo: ' + n + '. ¿Me pueden cotizar?';
        enlazarWa(fwa);
        if (!fwa.dataset.ligado) { fwa.dataset.ligado = 1; fwa.addEventListener('click', e => { e.preventDefault(); abrirWhatsApp(fwa.dataset.wa); }); }
        zoom.style.setProperty('--ox', x + '%'); zoom.style.setProperty('--oy', y + '%'); zoom.style.setProperty('--z', 1.8);
        ficha.hidden = false;
      });
      box.appendChild(b);
    });
    $('#fh-x').addEventListener('click', cerrarFicha);
    hooks.catalogo = p => {
      sec.style.setProperty('--rad', lerp(42, 18, p).toFixed(1) + 'px');
      const ab = p > .85; card.classList.toggle('abierta', ab);
      if (!ab && !ficha.hidden) cerrarFicha();
    };
    const dlg = $('#dlg');
    $('#cat-full').addEventListener('click', () => {
      if (dlg && dlg.showModal) dlg.showModal(); else window.open('assets/img/catalogo-rhino.jpg', '_blank', 'noopener');
    });
    $('#dlg-x').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  });

  /* =========================================================
     S9 Proceso
     ========================================================= */
  const pasos = $$('.paso');
  function pasosLit() {
    pasos.forEach(p => p.classList.toggle('lit', p.getBoundingClientRect().top < vh * .66));
  }

  /* =========================================================
     S10 Cotizador → WhatsApp
     ========================================================= */
  safe(() => {
    const form = $('#cot-form'), pasosF = $$('.paso-f', form);
    const fill = $('#cot-fill'), tit = $('#cot-paso-t'), atras = $('#cot-atras'), sig = $('#cot-sig');
    const prev = $('#prev-txt');
    let cur = 0;
    function mostrar(n) {
      cur = clamp(n, 0, 3);
      pasosF.forEach((f, k) => f.classList.toggle('act', k === cur));
      fill.style.width = ((cur + 1) * 25) + '%';
      tit.textContent = 'Paso ' + (cur + 1) + ' de 4';
      atras.hidden = cur === 0;
      form.classList.toggle('final', cur === 3);
    }
    mostrar(0);
    sig.addEventListener('click', () => mostrar(cur + 1));
    atras.addEventListener('click', () => mostrar(cur - 1));
    const val = n => (form.elements[n] && form.elements[n].value || '').trim();
    function mensaje() {
      const nec = $$('input[name="nec"]:checked', form).map(i => i.value);
      const giro = (form.querySelector('input[name="giro"]:checked') || {}).value;
      const cant = (form.querySelector('input[name="cant"]:checked') || {}).value;
      const nom = val('nombre'), emp = val('empresa'), ciu = val('ciudad'), det = val('detalles');
      let t = 'Hola, H Rhino.';
      t += nec.length ? ' Quiero cotizar: ' + nec.join(', ') + '.' : ' Quiero una cotización.';
      if (giro) t += ' Giro: ' + giro + '.';
      if (cant) t += ' Cantidad aproximada: ' + cant + ' piezas.';
      if (nom) t += ' Soy ' + nom + (emp ? ' de ' + emp : '') + (ciu ? ', desde ' + ciu : '') + '.';
      if (det) t += ' Detalles: ' + det;
      return t;
    }
    // Efecto de escritura de la burbuja
    let objetivo = mensaje(), actual = '';
    prev.textContent = '';
    setInterval(() => {
      if (actual === objetivo) return;
      if (objetivo.startsWith(actual)) actual = objetivo.slice(0, actual.length + (reduce ? 999 : 2));
      else actual = actual.slice(0, Math.max(0, actual.length - 6));
      prev.textContent = actual;
    }, 22);
    const refrescar = () => { objetivo = mensaje(); };
    form.addEventListener('input', refrescar); form.addEventListener('change', refrescar);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const inp = $('#f-nombre'), err = $('#f-err');
      if (!val('nombre')) {
        mostrar(3); inp.setAttribute('aria-invalid', 'true'); err.hidden = false; inp.focus(); return;
      }
      inp.removeAttribute('aria-invalid'); err.hidden = true;
      abrirWhatsApp(mensaje());
    });
    $('#f-nombre').addEventListener('input', () => { $('#f-nombre').removeAttribute('aria-invalid'); $('#f-err').hidden = true; });
  });

  /* =========================================================
     S11 Abierto ahora / Cerrado
     ========================================================= */
  safe(() => {
    const badge = $('#estado'), txt = $('#estado-t');
    const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    function calcular() {
      const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      const parts = f.formatToParts(new Date());
      const get = t => parts.find(p => p.type === t).value;
      const dia = dias[get('weekday')], min = (+get('hour')) * 60 + (+get('minute'));
      const cierra = dia >= 1 && dia <= 5 ? 1080 : dia === 6 ? 900 : 0;
      const abierto = cierra > 0 && min >= 600 && min < cierra;
      badge.classList.toggle('abierto', abierto); badge.classList.toggle('cerrado', !abierto);
      if (abierto) txt.textContent = 'Abierto ahora · cerramos a las ' + (cierra === 1080 ? '18:00' : '15:00');
      else if (dia === 0 || (dia === 6 && min >= 900)) txt.textContent = 'Cerrado · abrimos el lunes a las 10:00';
      else if (min < 600) txt.textContent = 'Cerrado · abrimos hoy a las 10:00';
      else txt.textContent = 'Cerrado · abrimos mañana a las 10:00';
      $$('.horas tr').forEach(tr => tr.classList.toggle('hoy', tr.dataset.dias.split(',').includes(String(dia))));
    }
    calcular(); setInterval(calcular, 60000);
  });

  /* =========================================================
     S12 FAQ con altura animada + marca de agua
     ========================================================= */
  safe(() => {
    $$('.faq-lista details').forEach(d => {
      const s = $('summary', d);
      s.addEventListener('click', e => {
        e.preventDefault();
        if (d.open) {
          d.classList.remove('abierta');
          setTimeout(() => { if (!d.classList.contains('abierta')) d.open = false; }, 400);
        } else {
          d.open = true; void d.offsetHeight;
          requestAnimationFrame(() => d.classList.add('abierta'));
        }
      });
    });
  });
  const faqMarca = $('#faq-marca');
  function faqParallax() {
    if (!faqMarca) return;
    const r = $('#faq').getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    faqMarca.style.setProperty('--fy', ((r.top + r.height / 2 - vh / 2) * -.12).toFixed(1));
  }

  /* =========================================================
     Botón magnético
     ========================================================= */
  safe(() => {
    if (!finePtr || reduce) return;
    $$('.magnetico').forEach(b => {
      addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        if (d < 170) { b.style.transform = 'translate(' + (dx * .28).toFixed(1) + 'px,' + (dy * .28).toFixed(1) + 'px)'; b.style.transition = 'transform .15s ease-out'; }
        else if (b.style.transform) { b.style.transform = ''; b.style.transition = 'transform .5s var(--ease)'; }
      }, { passive: true });
    });
  });

  /* =========================================================
     Arranque
     ========================================================= */
  layoutGiros();
  construirNodos();
  frame();
  if (document.readyState === 'complete') { layoutGiros(); construirNodos(); frame(); }
})();
