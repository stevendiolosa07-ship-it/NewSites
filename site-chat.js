/* NEW SITES website chat. One button in the corner; the chat itself opens in its own frame, so it can't read or change the page it is on. */
(function(){
  "use strict";
  var me = document.currentScript, id = me && me.getAttribute("data-chat"); if(!id || !/^c[0-9a-f]{20}$/.test(id) || window.__nsChat) return; window.__nsChat = true;
  var home = me.src.replace(/site-chat\.js.*$/, ""), frame = null, open = false;
  function go(){
    var host = document.createElement("div"), root = host.attachShadow({mode: "closed"}), css = document.createElement("style"), b = document.createElement("button");
    css.textContent = "button{position:fixed;right:18px;bottom:18px;z-index:2147483000;width:62px;height:62px;border-radius:50%;border:2px solid #f3d27a;background:#17120a;color:#f3d27a;cursor:pointer;box-shadow:0 8px 26px rgba(0,0,0,.35);padding:0}button:focus-visible{outline:3px solid #1a6dff;outline-offset:3px}svg{width:28px;height:28px;display:block;margin:auto}iframe{position:fixed;right:18px;bottom:92px;z-index:2147483000;width:380px;height:560px;max-width:calc(100vw - 24px);max-height:calc(100vh - 110px);border:0;border-radius:22px;box-shadow:0 18px 60px rgba(0,0,0,.4);background:#fffaf0}iframe[hidden],button[hidden]{display:none}@media(max-width:480px){iframe{right:12px;left:12px;width:auto;bottom:88px}}@media print{button,iframe{display:none}}";
    var icon = function(x){ b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (x ? '<path d="M6 6l12 12M18 6L6 18"/>' : '<path d="M4 5h16v11H9l-5 4z"/>') + "</svg>"; b.setAttribute("aria-label", x ? "Close the chat" : "Chat with us"); b.setAttribute("aria-expanded", String(x)); };
    b.type = "button"; icon(false); b.addEventListener("click", function(){ open = !open; frame.hidden = !open; icon(open); });
    addEventListener("keydown", function(e){ if(e.key === "Escape" && open) b.click(); });
    /* the chat says by itself that it is on. Until then there is no button */
    frame = document.createElement("iframe"); frame.title = "Chat"; frame.hidden = true; frame.src = home + "site-chat.html#" + id; addEventListener("message", function(e){ if(e.source === frame.contentWindow && e.data === "newsites-chat-on") b.hidden = false; });
    b.hidden = true; root.append(css, b, frame); document.body.appendChild(host);
  }
  if(document.body) go(); else addEventListener("DOMContentLoaded", go);
})();
