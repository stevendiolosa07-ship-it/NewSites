// Shows reminders from the work page when that page is closed. It stores nothing and never touches page loads.
self.addEventListener("install", function(){ self.skipWaiting(); });
self.addEventListener("activate", function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener("push", function(e){
  var d = {}; try { d = e.data.json(); } catch(x){}
  e.waitUntil(self.registration.showNotification(String(d.title || "NEW SITES").slice(0, 160), {body: String(d.body || "").slice(0, 300), icon: "brand/chat-192.png", badge: "brand/chat-192.png", tag: String(d.tag || "work"), renotify: true, requireInteraction: true}));
});
self.addEventListener("notificationclick", function(e){
  e.notification.close(); var url = new URL("../work.html", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then(function(l){ var w = l.filter(function(x){ return x.url.indexOf(url) === 0; })[0]; return w ? w.focus() : self.clients.openWindow(url); }));
});
