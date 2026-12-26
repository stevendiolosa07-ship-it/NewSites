// Shows team chat alerts when the page is closed. It stores nothing and never touches page loads.
self.addEventListener("install", function(){ self.skipWaiting(); });
self.addEventListener("activate", function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener("push", function(e){
  var d = {}; try { d = e.data.json(); } catch(x){}
  e.waitUntil(self.registration.showNotification(d.title || "NewSites", {body: d.body || "", icon: "brand/chat-192.png", badge: "brand/chat-192.png", tag: d.call ? "call-" + d.chat : d.urgent ? undefined : "chat-" + (d.chat || ""), vibrate: d.call ? [300, 150, 300, 150, 300] : undefined, requireInteraction: !!d.urgent, data: {chat: d.chat || ""}}));
});
self.addEventListener("notificationclick", function(e){
  e.notification.close(); var c = (e.notification.data || {}).chat || "", url = new URL("chat.html" + (/^[a-f0-9]+$/.test(c) ? "?c=" + c : ""), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then(function(l){ var w = l.filter(function(x){ return /\/chat\.html/.test(x.url); })[0]; return w ? w.navigate(url).then(function(x){ return (x || w).focus(); }).catch(function(){ return self.clients.openWindow(url); }) : self.clients.openWindow(url); }));
});
