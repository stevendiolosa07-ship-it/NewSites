/* Your own guide: the voice inside a client's account. It shows only when somebody is signed in and NEW SITES has switched it on for them.
   The server decides whose records it may read from the private key this tab holds. Nothing it says is kept in the browser. */
(function(){
  "use strict";
  if(/[?&]demo=1\b/.test(location.search) || window.nsGuide) return; window.nsGuide = 1;
  var API = "https://164.92.110.116.nip.io/portal-api/agents/guide", KEY = "portal_token", HOP = "ns_guide_hop", BASE = (document.currentScript && document.currentScript.src || location.href).replace(/[^\/]*$/, "");
  var FILE = {portal: "portal.html", crm: "crm.html", work: "work.html", approvals: "approvals.html", results: "results.html", credits: "credits.html", chat: "chat.html", posts: "posts.html"}, HERE = (/([a-z]+)\.html/.exec(location.pathname) || [])[1] || "";
  var ASK = ["What should I do first today?", "What did my AI employees do today?", "Who owes me money?", "Show me my customers"];
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, st = null, had = "", root, ui = {}, rec = null, turn = 0, sound = new Audio(), busy = false;
  function token(){ try { return sessionStorage.getItem(KEY) || ""; } catch(e){ return ""; } }
  function el(t, p, kids){ var e = document.createElement(t); Object.keys(p || {}).forEach(function(k){ if(k === "on") Object.keys(p.on).forEach(function(n){ e.addEventListener(n, p.on[n]); }); else if(k in e && k !== "list") e[k] = p[k]; else e.setAttribute(k, p[k]); }); [].concat(kids || []).forEach(function(c){ if(c) e.append(c); }); return e; }
  function api(path, body){ return fetch(API + path, {method: body ? "POST" : "GET", headers: Object.assign({"X-Portal-Token": token()}, body ? {"Content-Type": "application/json"} : {}), body: body ? JSON.stringify(body) : undefined, cache: "no-store", credentials: "omit"}).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if(!r.ok){ var e = new Error(j.error || "Something went wrong. Try again."); e.status = r.status; throw e; } return j; }); }, function(){ throw new Error("No connection. Try again in a moment."); }); }
  var MIC = "M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 0 0-7 0v6A3.5 3.5 0 0 0 12 15zm6-3.5a6 6 0 0 1-12 0H4.5a7.5 7.5 0 0 0 6.75 7.46V22h1.5v-3.04A7.5 7.5 0 0 0 19.5 11.5z";
  function icon(d){ var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.append(p); return s; }
  var CSS = ":host{all:initial}*{box-sizing:border-box;margin:0;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}[hidden]{display:none!important}button,input,select{font:inherit;color:inherit}button{cursor:pointer}button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #f4d67a;outline-offset:2px}" +
    ".open{position:fixed;z-index:88;right:max(16px,env(safe-area-inset-right));bottom:calc(max(16px,env(safe-area-inset-bottom)) + var(--up,0px));display:flex;align-items:center;gap:10px;min-height:56px;padding:5px 20px 5px 6px;border:1px solid rgba(244,214,122,.5);border-radius:99px;background:linear-gradient(180deg,#f0d488,#c79a2a);color:#14100a;font-size:16px;font-weight:700;box-shadow:0 10px 28px rgba(0,0,0,.45)}.open img{width:46px;height:46px;border-radius:50%;background:#14100a;object-fit:cover}" +
    ".box{position:fixed;z-index:89;right:max(16px,env(safe-area-inset-right));bottom:calc(max(16px,env(safe-area-inset-bottom)) + var(--up,0px));width:min(410px,calc(100vw - 32px));max-height:min(620px,calc(100dvh - 40px));overflow:auto;border-radius:26px;border:1px solid rgba(244,214,122,.34);background:linear-gradient(180deg,#2b2413,#14100a 46%);color:#FFF6DC;padding:16px;box-shadow:0 24px 60px rgba(0,0,0,.6);font-size:16px;line-height:1.45}" +
    ".top{display:flex;align-items:center;gap:10px}.top img{width:44px;height:44px;border-radius:50%;object-fit:cover;background:#0c0a06}.top b{font-size:19px;letter-spacing:-.02em;flex:1}.top span{display:block;font-size:14px;font-weight:500;color:#d9c88f;letter-spacing:0}.q{min-width:44px;min-height:44px;border:0;border-radius:14px;background:none;font-size:15px;font-weight:600;color:#f4d67a;padding:0 10px}.q:hover{background:rgba(244,214,122,.12)}" +
    ".you{margin:14px 0 0 auto;width:fit-content;max-width:90%;padding:9px 14px;border-radius:16px 16px 4px 16px;background:#E8C560;color:#14100a;font-weight:600}.say{margin-top:12px;padding:12px 14px;border-radius:16px 16px 16px 4px;background:rgba(255,246,220,.09);font-size:17px}.say.bad{color:#ffb9a8}.where{margin-top:8px;font-size:14px;color:#d9c88f}" +
    ".chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.chips button{min-height:44px;padding:8px 14px;border-radius:99px;border:1px solid rgba(244,214,122,.36);background:rgba(244,214,122,.08);font-size:15px;font-weight:600;text-align:left}.chips button:hover{background:rgba(244,214,122,.2)}" +
    ".mic{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:54px;margin-top:14px;border:0;border-radius:18px;background:linear-gradient(180deg,#f0d488,#c79a2a);color:#14100a;font-size:17px;font-weight:700}.mic svg{width:22px;fill:currentColor}.mic[aria-pressed=true]{background:#e5483c;color:#fff}.mic:disabled{opacity:.55;cursor:default}form{display:flex;gap:8px;margin-top:10px}form input{flex:1;min-width:0;min-height:48px;padding:0 14px;border-radius:14px;border:1px solid rgba(255,246,220,.3);background:#FFF6DC;color:#14100a;font-size:16px}form button{min-height:48px;padding:0 16px;border-radius:14px;border:1px solid rgba(244,214,122,.5);background:none;color:#f4d67a;font-weight:700}" +
    ".fine{margin-top:12px;font-size:14px;color:#cbbd92}h3{font-size:19px;letter-spacing:-.02em;margin-top:16px}ul{list-style:none;padding:0;margin-top:8px}li{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid rgba(255,246,220,.14)}li p{flex:1}select{min-height:44px;margin-left:8px;padding:0 10px;border-radius:12px;border:1px solid rgba(244,214,122,.4);background:#2b2413}.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}.wipe{min-height:44px;padding:0 14px;border-radius:14px;border:1px solid rgba(255,150,130,.5);background:none;color:#ffb9a8;font-weight:600}" +
    ":host(.left) .box,:host(.left) .open{right:auto;left:24px}.box.mini .chips,.box.mini form,.box.mini .fine{display:none}@media(max-width:560px){.open{padding:4px}.open i{display:none}.box{left:12px;right:12px;width:auto;bottom:12px;max-height:72dvh}}@media(prefers-reduced-motion:no-preference){.mic[aria-pressed=true] svg{animation:p 1s ease-in-out infinite}@keyframes p{50%{transform:scale(1.22)}}}";
  function build(){
    var host = el("div", {id: "nsGuideHost"}); root = host.attachShadow({mode: "open"}); root.append(el("style", {textContent: CSS}));
    var face = function(){ return el("img", {src: BASE + "brand/frontdesk-face.webp", alt: ""}); };
    ui.open = el("button", {type: "button", className: "open", "aria-label": "Talk to your guide", on: {click: function(){ show(true); }}}, [face(), el("i", {textContent: "Your guide", style: "font-style:normal"})]);
    ui.state = el("span", {textContent: "Ready"}); ui.you = el("p", {className: "you", hidden: true}); ui.say = el("p", {className: "say", "aria-live": "polite", textContent: "Ask about your business, or tell me what to open."}); ui.where = el("p", {className: "where", hidden: true});
    ui.chips = el("div", {className: "chips"}, ASK.map(function(q){ return el("button", {type: "button", textContent: q, on: {click: function(){ ask(q); }}}); }));
    ui.micText = el("span", {textContent: "Speak"}); ui.mic = el("button", {type: "button", className: "mic", "aria-pressed": "false", on: {click: listen}}, [icon(MIC), ui.micText]); if(!SR){ ui.mic.disabled = true; ui.micText.textContent = "This browser can’t listen. Type below."; }
    ui.input = el("input", {type: "text", maxLength: 400, placeholder: "Or type here", "aria-label": "Your question", autocomplete: "off"}); ui.talk = el("div", {}, [ui.you, ui.say, ui.where, ui.chips, ui.mic, el("form", {on: {submit: function(e){ e.preventDefault(); ask(ui.input.value); }}}, [ui.input, el("button", {type: "submit", textContent: "Ask"})]), el("p", {className: "fine", textContent: "It can open screens and answer. It can’t send, change or pay anything without you. Answers can be wrong, so check the screen."})]);
    ui.notes = el("div", {hidden: true}); ui.noteBtn = el("button", {type: "button", className: "q", textContent: "Notes", on: {click: function(){ notes(ui.notes.hidden); }}});
    ui.box = el("section", {className: "box", hidden: true, role: "dialog", "aria-label": "Your guide"}, [el("div", {className: "top"}, [face(), el("b", {}, ["Your guide", ui.state]), ui.noteBtn, el("button", {type: "button", className: "q", "aria-label": "Close", textContent: "Close", on: {click: function(){ show(false); }}})]), ui.talk, ui.notes]);
    ui.box.addEventListener("keydown", function(e){ e.stopPropagation(); if(e.key === "Escape") show(false); }); root.append(ui.open, ui.box); document.body.append(host); lift();
  }
  /* sits above the page's own corner button */
  function lift(){ if(!root) return; var f = document.getElementById("portalHelpFab"), r = f && !f.hidden && f.getBoundingClientRect(); root.host.style.setProperty("--up", r && r.height ? Math.round(r.height + 14) + "px" : "0px"); root.host.classList.toggle("left", !!document.querySelector("dialog.soft[open]") && innerWidth > 900); }
  function show(on){ ui.box.classList.remove("mini"); ui.box.hidden = !on; ui.open.hidden = on; if(on){ if(!matchMedia("(pointer:coarse)").matches) ui.mic.disabled ? ui.input.focus() : ui.mic.focus(); } else { hush(); ui.open.focus(); } }
  function state(t){ ui.state.textContent = t; }
  function hush(){ turn += 1; sound.pause(); if(rec){ try { rec.abort(); } catch(e){} rec = null; } mic(false); state("Ready"); }
  function mic(on){ ui.mic.setAttribute("aria-pressed", String(on)); if(SR) ui.micText.textContent = on ? "Listening. Tap when you’re done" : "Speak"; }
  function say(t, bad){ ui.say.textContent = t; ui.say.classList.toggle("bad", !!bad); }
  var WHY = {"not-allowed": "The microphone is blocked. Allow it in your browser’s site settings, or type.", "service-not-allowed": "The microphone is blocked. Allow it in your browser’s site settings, or type.", "no-speech": "I didn’t hear anything. Press Speak and try again.", "audio-capture": "I can’t find a microphone. You can type instead.", network: "Your browser’s speech service can’t be reached. You can type instead."};
  function wake(){ sound.muted = true; sound.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA="; sound.play().catch(function(){}); sound.muted = false; }
  function listen(){
    if(rec){ try { rec.stop(); } catch(e){} return; } hush(); wake(); notes(false); var r = rec = new SR(), text = "", bad = ""; r.lang = "en-US"; r.interimResults = true; r.continuous = false;
    r.onresult = function(e){ text = [].map.call(e.results, function(x){ return x[0].transcript; }).join("").trim(); ui.input.value = text; }; r.onerror = function(e){ bad = e.error; };
    r.onend = function(){ if(rec !== r) return; rec = null; mic(false); state("Ready"); if(text) ask(text); else if(bad !== "aborted") say(WHY[bad] || WHY["no-speech"], true); };
    try { r.start(); mic(true); state("Listening"); } catch(e){ rec = null; say("The microphone didn’t start. You can type instead.", true); }
  }
  function at(){ if(HERE === "portal"){ try { return "portal." + portalTab; } catch(e){ return ""; } } return window.nsAt ? window.nsAt() : HERE; }
  function ask(q){
    q = String(q || "").trim(); if(q.length < 2 || busy) return; hush(); wake(); notes(false); var me = turn; busy = true; ui.input.value = ""; ui.you.textContent = q; ui.you.hidden = false; ui.chips.hidden = true; ui.where.hidden = true; say("Looking…"); state("Thinking");
    api("/ask", {message: q, page: at()}).then(function(r){
      busy = false; if(me !== turn) return; say(r.say); if(r.remembered){ ui.where.hidden = false; ui.where.textContent = "Kept in your notes. Press Notes to see or remove it."; }
      if(r.show && !go(r.show)){ var f = r.show.place.split(".")[0]; if(FILE[f] && f !== HERE){ try { sessionStorage.setItem(HOP, JSON.stringify({t: Date.now(), show: r.show, say: r.say, talk: r.talk, q: q})); } catch(e){} location.href = FILE[f]; return; } }
      speak(r.talk, me);
    }, function(e){ busy = false; if(me !== turn) return; state("Ready"); say(e.message, true); if(e.status === 401) quit(); });
  }
  /* the screen: only the pages above, only through each page's own way of opening things */
  function go(s){
    var p = s.place.split("."), wide = innerWidth > 560; if(p[0] !== HERE) return false;
    if(p[0] === "portal"){ if(typeof setPortalTab !== "function") return true; setPortalTab(p[1]); glow(); return true; }
    if(!p[1]) return true; if(!window.nsGo) return true; var n = 0; (function wait(){ if(window.nsGo(p[1], {id: s.id || "", text: s.text || ""})) return glow(); if((n += 1) < 60) setTimeout(wait, 200); })(); return true;
  }
  function glow(){ lift(); setTimeout(lift, 300); ui.box.classList.toggle("mini", innerWidth <= 560); if(matchMedia("(prefers-reduced-motion:reduce)").matches) return; var g = el("div", {style: "position:fixed;inset:0;z-index:87;pointer-events:none;box-shadow:inset 0 0 0 4px #f4d67a;opacity:1;transition:opacity .9s"}); document.body.append(g); setTimeout(function(){ g.style.opacity = 0; }, 350); setTimeout(function(){ g.remove(); }, 1400); }
  function speak(t, me){
    var i = 0, next = null; if(!t || !t.parts.length) return state("Ready"); var get = function(n){ return n < t.parts.length ? api("/voice", {id: t.id, i: n}).then(function(r){ return r.audio; }, function(){ return ""; }) : null; };
    state("Speaking"); next = get(0); (function play(){
      if(me !== turn) return; if(!next) return state("Ready"); var p = next; i += 1; p.then(function(a){ if(me !== turn) return; next = get(i); if(!a) return play(); sound.src = "data:audio/mpeg;base64," + a; sound.onended = play; sound.onerror = play;
        sound.play().catch(function(){ if(me !== turn) return; state("Ready"); ui.where.hidden = false; ui.where.textContent = ""; ui.where.append(el("button", {type: "button", className: "q", textContent: "Hear the answer", on: {click: function(){ ui.where.hidden = true; speak(t, turn); }}})); }); });
    })();
  }
  function notes(on){
    ui.notes.hidden = !on; ui.talk.hidden = on; ui.noteBtn.textContent = on ? "Back" : "Notes"; if(!on) return; hush(); var paint = function(s){ st = s; ui.notes.textContent = "";
      ui.notes.append(el("h3", {textContent: "What I remember for you"}), el("p", {className: "fine", style: "margin-top:4px", textContent: "Only this account’s guide can use these, and only for you. They are stored locked. Talks fade after 30 days."}),
        s.notes.length ? el("ul", {}, s.notes.map(function(n){ return el("li", {}, [el("p", {textContent: n.text}), el("button", {type: "button", className: "q", textContent: "Forget", "aria-label": "Forget: " + n.text, on: {click: function(){ save({forget: n.id}); }}})]); })) : el("p", {style: "margin-top:12px", textContent: "Nothing yet. Say “Remember that we’re closed on Mondays.”"}));
      var v = el("select", {"aria-label": "Voice", on: {change: function(){ save({voice: v.value}); }}}, s.voices.map(function(x){ return el("option", {value: x, textContent: {heart: "Heart", bella: "Bella", michael: "Michael", george: "George", "george-fx": "George, robot", blend: "Heart and Bella"}[x] || x, selected: x === s.voice}); }));
      var w = el("button", {type: "button", className: "wipe", textContent: "Forget everything", on: {click: function(){ if(w.dataset.sure) return save({wipe: true}); w.dataset.sure = 1; w.textContent = "Yes, forget it all"; }}}); ui.notes.append(el("div", {className: "row"}, [el("label", {}, ["Voice", v]), w])); };
    var save = function(b){ api("/notes", b).then(paint, function(e){ ui.notes.append(el("p", {className: "say bad", textContent: e.message})); }); }; ui.notes.textContent = "Loading"; api("/state").then(paint, function(e){ ui.notes.textContent = e.message; });
  }
  function quit(){ if(root){ hush(); root.host.remove(); root = null; ui = {}; } st = null; }
  function hop(){ var h = null; try { h = JSON.parse(sessionStorage.getItem(HOP) || "null"); sessionStorage.removeItem(HOP); } catch(e){} if(!h || !h.show || Date.now() - h.t > 60000) return; show(true); ui.chips.hidden = true; ui.you.hidden = false; ui.you.textContent = h.q; say(h.say); go(h.show); speak(h.talk, turn); }
  addEventListener("resize", lift); setInterval(lift, 2000);
  /* appears after sign-in, goes away with it */
  (function watch(){ var k = token(); if(k !== had){ if(had) try { sessionStorage.removeItem(HOP); } catch(e){} had = k; quit(); if(k) api("/state").then(function(s){ if(token() !== k || !s.on) return; st = s; build(); hop(); }, function(){}); } setTimeout(watch, 1200); })();
})();
