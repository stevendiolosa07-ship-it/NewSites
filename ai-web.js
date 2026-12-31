/* NewSites AI web: a slow gold backdrop, plus a map of the agent teams. Pick a team to see what webs into it. */
(function () {
  'use strict';
  var TEAMS = [
    { id: 'front', who: 'frontdesk', name: 'Front desk', feeds: ['Phone number', 'Missed calls', 'Web form'], agents: ['Missed-call text back', 'New lead responder'], out: 'A reply to every new lead' },
    { id: 'sales', who: 'quotes', name: 'Follow-up', feeds: ['CRM', 'Sent quotes', 'Past customers'], agents: ['Quote follow-up', 'Customer win-back'], out: 'Quotes chased, old customers asked back' },
    { id: 'book', who: 'booker', name: 'Scheduling', feeds: ['Calendar', 'Cancellations', 'Job updates'], agents: ['Appointment confirmation', 'Open-slot filler', 'Job status update'], out: 'Fewer gaps and no-shows' },
    { id: 'money', who: 'billing', name: 'Payments', feeds: ['Unpaid invoices', 'Renewal dates'], agents: ['Payment reminders', 'Renewal reminder'], out: 'Reminders ready to send' },
    { id: 'reviews', who: 'reviews', name: 'Reviews', feeds: ['Finished jobs', 'CRM'], agents: ['Review request'], out: 'A review ask after the job' },
    { id: 'docs', who: 'paperwork', name: 'Paperwork', feeds: ['Missing files', 'Change requests'], agents: ['Document collector', 'Change approval request'], out: 'Files and sign-offs requested' }
  ];
  /* the character behind each playbook: the same faces the homepage and the client portal use */
  var WHO = { 'Missed-call text back': 'texter', 'New lead responder': 'leads', 'Quote follow-up': 'quotes', 'Customer win-back': 'winback', 'Appointment confirmation': 'booker', 'Open-slot filler': 'dispatcher',
    'Job status update': 'status', 'Payment reminders': 'billing', 'Renewal reminder': 'renewals', 'Review request': 'reviews', 'Document collector': 'paperwork', 'Change approval request': 'signoff' };
  /* what each team did on a sample day: what came in, what it wrote, what you do */
  var DEMO = [
    ['front', 'texter', 'Missed call, 9:42 PM', 'Text desk writes: \u201cSorry we missed you. Is it an emergency, or can we call at 8?\u201d', 'You press OK. It goes out.'],
    ['front', 'leads', 'Web form: \u201cwater through the ceiling\u201d', 'Lead desk asks for the address and marks it urgent.', 'It is the first thing you see.'],
    ['sales', 'quotes', 'A quote has been open for 5 days', 'Quote follow-up writes: \u201cAny questions on the water heater?\u201d', 'You change a word and send it.'],
    ['sales', 'winback', 'Last visit was 14 months ago', 'Win-back suggests a tune-up before winter.', 'You pick who gets it.'],
    ['book', 'booker', 'Six visits tomorrow', 'Booker writes a short confirmation for each one.', 'You OK all six at once.'],
    ['book', 'dispatcher', 'The 2 PM cancels', 'Open-slot filler writes to three people who are waiting.', 'The first yes gets the slot.'],
    ['book', 'status', 'A part is two days late', 'Job updates drafts the news before the customer calls.', 'You read it first, every time.'],
    ['money', 'billing', 'An invoice is 9 days late', 'Billing writes a friendly reminder with the amount.', 'Nothing about money goes out alone.'],
    ['money', 'renewals', 'A service plan ends in 21 days', 'Renewals drafts the offer to renew.', 'You decide the price.'],
    ['reviews', 'reviews', 'A job closed on Tuesday', 'Reviews writes a thank-you with your review link.', 'It goes out after your OK.'],
    ['docs', 'paperwork', 'A job is missing its panel photo', 'Paperwork asks the crew for that one photo.', 'You see it when it arrives.'],
    ['docs', 'signoff', 'The customer adds a second outlet', 'Sign-off asks for a yes in writing, with the price.', 'Work starts after the yes.']
  ];
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function pic(who, face) { var i = el('img'); i.src = 'brand/' + who + (face ? '-face' : '') + '.webp'; i.alt = ''; i.decoding = 'async'; return i; }
  function line(svg, x1, y1, x2, y2, cls) {
    var l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
    if (cls) l.setAttribute('class', cls);
    svg.appendChild(l); return l;
  }

  var css = '#aiweb{border:1px solid var(--line);border-radius:22px;background:rgba(18,14,8,.78);padding:20px 16px;display:grid;gap:14px}' +
    '#aiweb h2{font-size:clamp(20px,3vw,28px)}#aiweb p{margin:0;color:var(--muted)}' +
    '.aw-map{position:relative;height:560px;max-width:860px;width:100%;margin:0 auto}' +
    '.aw-map svg,.aw-web svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}' +
    '#aiweb line{stroke:rgba(212,175,55,.28);stroke-width:1.2}#aiweb line.on{stroke:#F2D479;stroke-width:1.8;stroke-dasharray:6 6;animation:awflow 1.2s linear infinite}' +
    '@keyframes awflow{to{stroke-dashoffset:-24}}' +
    '.aw-core,.aw-team{position:absolute;transform:translate(-50%,-50%);border-radius:999px;text-align:center;line-height:1.2}' +
    '.aw-core{left:50%;top:50%;width:124px;height:124px;display:grid;place-content:center;justify-items:center;gap:7px;border:1px solid #D4AF37;background:radial-gradient(circle,#2a2208,#15110a 70%);box-shadow:0 0 38px rgba(212,175,55,.35);font-size:14px;font-weight:700}.aw-core svg{position:static!important;width:30px;height:30px}' +
    '.aw-team{width:132px;padding:0;border:0;background:none;cursor:pointer;font-size:16px;font-weight:600}.aw-team img{display:block;width:100%;height:92px;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 10px 12px rgba(0,0,0,.55));transition:transform .25s}' +
    '.aw-team span{display:block;position:relative;margin-top:-6px;padding:9px 8px;border-radius:999px;border:1px solid var(--line2);background:#1f180d}.aw-team:hover img,.aw-team[aria-pressed="true"] img{transform:translateY(-5px) scale(1.06)}' +
    '.aw-team[aria-pressed="true"] span{border-color:#F2D479;background:#2a2410;box-shadow:0 0 22px rgba(212,175,55,.45)}' +
    '.aw-web{position:relative;display:grid;grid-template-columns:1fr 1fr 1fr;gap:34px;align-items:center}' +
    '.aw-col{display:grid;gap:8px;position:relative;min-width:0}.aw-col small{letter-spacing:.2em;text-transform:uppercase;color:var(--gold);font-size:12px;text-align:center;justify-self:center;background:#120e08;padding:0 10px}' +
    '.aw-node{border:1px solid var(--line2);border-radius:12px;background:#1f180d;padding:8px 10px;text-align:center;font-size:15px;line-height:1.3}' +
    '.aw-hub{border-color:#D4AF37;background:#221d0c;font-weight:700}.aw-hub img{display:block;height:104px;margin:0 auto 6px;object-fit:contain}' +
    '.aw-who{display:grid;grid-template-columns:48px minmax(0,1fr);gap:12px;align-items:center;text-align:left;padding:7px 14px 7px 7px;font-weight:600}.aw-who img{width:48px;height:48px;border-radius:28%;object-fit:cover}' +
    '.aw-demo{display:grid;grid-template-columns:52px minmax(0,1fr) 52px;gap:14px;align-items:center;margin-top:8px}.aw-arr{display:grid;place-items:center;width:52px;height:52px;border:0;border-radius:50%;cursor:pointer;color:#FFF6DC;background:var(--ns-glass);box-shadow:var(--ns-edge)}.aw-arr:hover{color:#F2D479}.aw-arr:focus-visible{outline:3px solid #F8DE8C;outline-offset:3px}.aw-arr svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}' +
    '.aw-ex{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.aw-ex>div{border-radius:18px;background:#1f180d;border:1px solid var(--line2);padding:16px 18px;min-height:124px;font-size:16px;line-height:1.4}.aw-ex>div:nth-child(2){border-color:#D4AF37;background:#2a2410;display:grid;grid-template-columns:64px minmax(0,1fr);gap:14px;align-items:center}.aw-ex img{width:64px;height:64px;border-radius:28%}.aw-ex b{display:block;color:#F2D479;margin-bottom:4px}.aw-ex.in>div{animation:awin .4s ease both}.aw-ex.in>div:nth-child(2){animation-delay:.12s}.aw-ex.in>div:nth-child(3){animation-delay:.24s}@keyframes awin{from{opacity:0;transform:translateY(10px)}}.aw-count{grid-column:1/-1;text-align:center;color:var(--muted);font-size:15px}' +
    '@media (max-width:760px){.aw-demo{grid-template-columns:52px minmax(0,1fr) 52px}.aw-ex{grid-column:1/-1;grid-row:2;grid-template-columns:minmax(0,1fr)}.aw-ex>div{min-height:0}.aw-count{grid-column:2;grid-row:1}.aw-arr{grid-row:1}.aw-arr:last-of-type{grid-column:3}}' +
    '@media (max-width:620px){.aw-web{grid-template-columns:1fr;gap:28px}.aw-map{height:500px}.aw-team{width:104px;font-size:15px}.aw-team img{height:74px}.aw-core{width:104px;height:104px;font-size:13px}}' +
    '@media (prefers-reduced-motion:reduce){#aiweb line.on,.aw-ex.in>div{animation:none}}' +
    '#aw-sky{position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;opacity:.7}';

  function map(root) {
    var detail, buttons = {}, spokes = {}, current = TEAMS[0];
    var wrap = el('div', 'aw-map'), svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    wrap.appendChild(svg);
    var pos = TEAMS.map(function (t, i) {
      var a = (-90 + i * 60) * Math.PI / 180;
      return [50 + 38 * Math.cos(a), 50 + 38 * Math.sin(a)];
    });
    pos.forEach(function (p, i) {
      var n = pos[(i + 1) % pos.length];
      line(svg, p[0], p[1], n[0], n[1]).setAttribute('vector-effect', 'non-scaling-stroke');
    });
    TEAMS.forEach(function (t, i) {
      var l = line(svg, 50, 50, pos[i][0], pos[i][1]); l.setAttribute('vector-effect', 'non-scaling-stroke'); spokes[t.id] = l;
      var b = el('button', 'aw-team'); b.type = 'button'; b.appendChild(pic(t.who)); b.appendChild(el('span', '', t.name)); b.setAttribute('data-team', t.id);
      b.style.left = pos[i][0] + '%'; b.style.top = pos[i][1] + '%';
      b.addEventListener('click', function () { show(t); });
      buttons[t.id] = b; wrap.appendChild(b);
    });
    var core = el('div', 'aw-core');
    core.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#D4AF37" stroke-width="2.8"><rect x="7" y="22" width="6" height="11" rx="1.4"/><rect x="17" y="14" width="6" height="19" rx="1.4"/><rect x="27" y="6" width="6" height="27" rx="1.4"/></g></svg>Orchestrator';
    wrap.appendChild(core);
    detail = el('div', 'aw-web'); detail.id = 'awDetail'; detail.setAttribute('aria-live', 'polite');
    root.appendChild(wrap); root.appendChild(detail);
    var demo = el('div', 'aw-demo'), ex = el('div', 'aw-ex'), count = el('div', 'aw-count'), at = 0; ex.setAttribute('aria-live', 'polite');
    function arrow(d, say, path) { var b = el('button', 'aw-arr'); b.type = 'button'; b.setAttribute('aria-label', say); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>'; b.addEventListener('click', function () { example((at + d + DEMO.length) % DEMO.length, true); }); return b; }
    demo.appendChild(arrow(-1, 'Previous example', 'M15 5l-7 7 7 7')); demo.appendChild(ex); demo.appendChild(arrow(1, 'Next example', 'M9 5l7 7-7 7')); demo.appendChild(count); root.appendChild(demo);
    function example(i, move) {
      at = i; var d = DEMO[i], t = TEAMS.filter(function (x) { return x.id === d[0]; })[0]; if (move && t !== current) show(t, true);
      ex.textContent = ''; ex.classList.remove('in'); [['What came in', d[2]], ['What the AI did', d[3]], ['What you do', d[4]]].forEach(function (c, n) { var box = el('div'), txt = el('span'); txt.appendChild(el('b', '', c[0])); txt.appendChild(document.createTextNode(c[1])); if (n === 1) box.appendChild(pic(d[1], true)); box.appendChild(txt); ex.appendChild(box); });
      void ex.offsetWidth; ex.classList.add('in'); count.textContent = 'Sample ' + (i + 1) + ' of ' + DEMO.length;
    }

    function column(title, items) {
      var c = el('div', 'aw-col'); c.appendChild(el('small', '', title));
      var nodes = items.map(function (x) { var n = el('div', 'aw-node', x); c.appendChild(n); return n; });
      detail.appendChild(c); return { box: c, nodes: nodes };
    }
    function wire() {
      var old = detail.querySelector(':scope > svg'); if (old) old.remove();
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
    function show(t, fromArrow) {
      current = t; if (!fromArrow) example(DEMO.map(function (d) { return d[0]; }).indexOf(t.id));
      TEAMS.forEach(function (x) {
        buttons[x.id].setAttribute('aria-pressed', String(x === t));
        spokes[x.id].setAttribute('class', x === t ? 'on' : '');
      });
      detail.textContent = '';
      column('Feeds in', t.feeds);
      var mid = column(t.name, [t.name + ' team']); mid.nodes[0].classList.add('aw-hub'); mid.nodes[0].insertBefore(pic(t.who), mid.nodes[0].firstChild);
      mid.box.appendChild(el('div', 'aw-node', t.out));
      column('Playbooks', t.agents).nodes.forEach(function (n) {
        var name = n.textContent, s = el('span', '', name); n.textContent = ''; n.classList.add('aw-who'); n.appendChild(pic(WHO[name], true)); n.appendChild(s);
      });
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
