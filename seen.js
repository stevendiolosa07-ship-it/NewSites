/* Counts how many people open a page and press the main buttons. No cookie, nothing stored in the browser, no way to tell who anyone is. */
(function(){
  var URL_ = "https://164.92.110.116.nip.io/portal-api/agents/seen", P = (/([a-z-]+)\.html/.exec(location.pathname) || [])[1] || "index", said = {};
  if(!/github\.io$|newsites/i.test(location.hostname) || navigator.webdriver || /bot|crawl|spider|preview|headless|lighthouse/i.test(navigator.userAgent) || window.top !== window) return;
  function tell(s){ if(said[s]) return; said[s] = 1; var from = ""; try { var h = new URL(document.referrer).hostname; if(h && h !== location.hostname) from = h; } catch(e){} var b = JSON.stringify({p: P, s: s, r: from}); try { fetch(URL_, {method: "POST", headers: {"Content-Type": "application/json"}, body: b, credentials: "omit", keepalive: true}).catch(function(){}); } catch(e){} }
  tell("view");
  document.addEventListener("click", function(e){ var a = e.target.closest && e.target.closest("a,button"); if(!a) return; var h = a.getAttribute("href") || ""; if(a.id === "buyGo" || /whop\.com\/checkout/.test(h)) tell("buy"); else if(/^hello\.html#book/.test(h)) tell("book"); else if(/voice-tour|portal\.html\?demo/.test(h)) tell("demo"); }, true);
})();
