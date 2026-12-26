/* NewSites AI web: a slow gold backdrop, plus a map of the agent teams. Pick a team to see what webs into it. */
(function () {
  'use strict';
  var TEAMS = [
    { id: 'front', name: 'Front desk', feeds: ['Phone number', 'Missed calls', 'Web form'], agents: ['Missed-call text back', 'New lead responder'], out: 'A reply to every new lead' },
    { id: 'sales', name: 'Follow-up', feeds: ['CRM', 'Sent quotes', 'Past customers'], agents: ['Quote follow-up', 'Customer win-back'], out: 'Quotes chased, old customers asked back' },
    { id: 'book', name: 'Scheduling', feeds: ['Calendar', 'Cancellations', 'Job updates'], agents: ['Appointment confirmation', 'Open-slot filler', 'Job status update'], out: 'Fewer gaps and no-shows' },
    { id: 'money', name: 'Payments', feeds: ['Unpaid invoices', 'Renewal dates'], agents: ['Payment reminders', 'Renewal reminder'], out: 'Reminders ready to send' },
    { id: 'reviews', name: 'Reviews', feeds: ['Finished jobs', 'CRM'], agents: ['Review request'], out: 'A review ask after the job' },
    { id: 'docs', name: 'Paperwork', feeds: ['Missing files', 'Change requests'], agents: ['Document collector', 'Change approval request'], out: 'Files and sign-offs requested' }
  ];
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function line(svg, x1, y1, x2, y2, cls) {
    var l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
    if (cls) l.setAttribute('class', cls);
    svg.appendChild(l); return l;
  }

  var css = '#aiweb{border:1px solid var(--line);border-radius:22px;background:rgba(18,14,8,.78);padding:20px 16px;display:grid;gap:14px}' +
    '#aiweb h2{font-size:clamp(20px,3vw,28px)}#aiweb p{margin:0;color:var(--muted)}' +
    '.aw-map{position:relative;height:340px;max-width:720px;width:100%;margin:0 auto}' +
    '.aw-map svg,.aw-web svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}' +
    '#aiweb line{stroke:rgba(212,175,55,.28);stroke-width:1.2}#aiweb line.on{stroke:#F2D479;stroke-width:1.8;stroke-dasharray:6 6;animation:awflow 1.2s linear infinite}' +
    '@keyframes awflow{to{stroke-dashoffset:-24}}' +
    '.aw-core,.aw-team{position:absolute;transform:translate(-50%,-50%);border-radius:999px;text-align:center;line-height:1.2}' +
    '.aw-core{left:50%;top:50%;width:92px;height:92px;display:grid;place-items:center;border:1px solid #D4AF37;background:radial-gradient(circle,#2a2208,#15110a 70%);box-shadow:0 0 38px rgba(212,175,55,.35);font-size:11px;letter-spacing:.04em;text-transform:uppercase}' +
    '.aw-team{width:108px;min-height:46px;padding:6px 8px;border:1px solid var(--line2);background:#1f180d;cursor:pointer;font-size:15px}' +
    '.aw-team[aria-pressed="true"]{border-color:#F2D479;background:#2a2410;box-shadow:0 0 22px rgba(212,175,55,.45)}' +
    '.aw-web{position:relative;display:grid;grid-template-columns:1fr 1fr 1fr;gap:34px;align-items:center}' +
    '.aw-col{display:grid;gap:8px;position:relative;min-width:0}.aw-col small{letter-spacing:.2em;text-transform:uppercase;color:var(--gold);font-size:12px;text-align:center;justify-self:center;background:#120e08;padding:0 10px}' +
    '.aw-node{border:1px solid var(--line2);border-radius:12px;background:#1f180d;padding:8px 10px;text-align:center;font-size:15px;line-height:1.3}' +
    '.aw-hub{border-color:#D4AF37;background:#221d0c;text-transform:uppercase;letter-spacing:.06em}' +
    '@media (max-width:620px){.aw-web{grid-template-columns:1fr;gap:28px}}' +
    '@media (prefers-reduced-motion:reduce){#aiweb line.on{animation:none}}' +
    '#aw-sky{position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;opacity:.7}';

  function map(root) {
    var detail, buttons = {}, spokes = {}, current = TEAMS[0];
    var wrap = el('div', 'aw-map'), svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    wrap.appendChild(svg);
    var pos = TEAMS.map(function (t, i) {
      var a = (-90 + i * 60) * Math.PI / 180;
      return [50 + 35 * Math.cos(a), 50 + 41 * Math.sin(a)];
    });
    pos.forEach(function (p, i) {
      var n = pos[(i + 1) % pos.length];
      line(svg, p[0], p[1], n[0], n[1]).setAttribute('vector-effect', 'non-scaling-stroke');
    });
    TEAMS.forEach(function (t, i) {
      var l = line(svg, 50, 50, pos[i][0], pos[i][1]); l.setAttribute('vector-effect', 'non-scaling-stroke'); spokes[t.id] = l;
      var b = el('button', 'aw-team', t.name); b.type = 'button'; b.setAttribute('data-team', t.id);
      b.style.left = pos[i][0] + '%'; b.style.top = pos[i][1] + '%';
      b.addEventListener('click', function () { show(t); });
      buttons[t.id] = b; wrap.appendChild(b);
    });
    wrap.appendChild(el('div', 'aw-core', 'Orchestrator'));
    detail = el('div', 'aw-web'); detail.id = 'awDetail'; detail.setAttribute('aria-live', 'polite');
    root.appendChild(wrap); root.appendChild(detail);

    function column(title, items) {
      var c = el('div', 'aw-col'); c.appendChild(el('small', '', title));
      var nodes = items.map(function (x) { var n = el('div', 'aw-node', x); c.appendChild(n); return n; });
      detail.appendChild(c); return { box: c, nodes: nodes };
    }
    function wire() {
      var old = detail.querySelector('svg'); if (old) old.remove();
      var s = document.createElementNS(NS, 'svg'); s.setAttribute('aria-hidden', 'true'); detail.insertBefore(s, detail.firstChild);
      var base = detail.getBoundingClientRect(), stacked = window.matchMedia('(max-width:620px)').matches;
      var hub = detail.querySelector('.aw-hub').getBoundingClientRect();
      function join(node, into) {
        var r = node.getBoundingClientRect();
        if (stacked) line(s, r.left + r.width / 2 - base.left, (into ? r.bottom : r.top) - base.top, hub.left + hub.width / 2 - base.left, (into ? hub.top : hub.bottom) - base.top, 'on');
        else line(s, (into ? r.right : r.left) - base.left, r.top + r.height / 2 - base.top, (into ? hub.left : hub.right) - base.left, hub.top + hub.height / 2 - base.top, 'on');
      }
      var cols = detail.querySelectorAll('.aw-col');
      cols[0].querySelectorAll('.aw-node').forEach(function (n) { join(n, true); });
      cols[2].querySelectorAll('.aw-node').forEach(function (n) { join(n, false); });
    }
    function show(t) {
      current = t;
      TEAMS.forEach(function (x) {
        buttons[x.id].setAttribute('aria-pressed', String(x === t));
        spokes[x.id].setAttribute('class', x === t ? 'on' : '');
      });
      detail.textContent = '';
      column('Feeds in', t.feeds);
      var mid = column(t.name, [t.name + ' team']); mid.nodes[0].classList.add('aw-hub');
      mid.box.appendChild(el('div', 'aw-node', t.out));
      column('Playbooks', t.agents);
      wire();
    }
    show(current);
    window.addEventListener('resize', wire);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(wire);
    if (window.ResizeObserver) new ResizeObserver(wire).observe(detail);
  }

  function sky() {
    var c = el('canvas'); c.id = 'aw-sky'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    var g = c.getContext('2d'), still = window.matchMedia('(prefers-reduced-motion:reduce)').matches, dots = [], W, H;
    function size() {
      W = c.width = window.innerWidth; H = c.height = window.innerHeight;
      var n = Math.min(70, Math.round(W * H / 16000));
      dots = []; for (var i = 0; i < n; i++) dots.push([Math.random() * W, Math.random() * H, (Math.random() - .5) * .18, (Math.random() - .5) * .18]);
      draw();
    }
    function draw() {
      g.clearRect(0, 0, W, H);
      for (var i = 0; i < dots.length; i++) {
        var a = dots[i];
        for (var j = i + 1; j < dots.length; j++) {
          var b = dots[j], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
          if (d < 150) { g.strokeStyle = 'rgba(212,175,55,' + (0.3 * (1 - d / 150)) + ')'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
        }
        g.fillStyle = 'rgba(242,212,121,.75)'; g.fillRect(a[0] - 1, a[1] - 1, 2.4, 2.4);
      }
    }
    var last = 0;
    function tick(now) {
      if (now - last > 40) {
        last = now;
        dots.forEach(function (d) { d[0] = (d[0] + d[2] * 2 + W) % W; d[1] = (d[1] + d[3] * 2 + H) % H; });
        draw();
      }
      window.requestAnimationFrame(tick);
    }
    size(); window.addEventListener('resize', size);
    if (!still) window.requestAnimationFrame(tick);
  }

  var style = el('style'); style.textContent = css; document.head.appendChild(style);
  var root = document.getElementById('aiweb');
  if (root) { map(root); sky(); }
})();
