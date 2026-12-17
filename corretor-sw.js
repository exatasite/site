// Exata Corretor: permite usar o corretor sem internet.
// Com internet, busca sempre a versão mais nova; sem internet, usa a cópia guardada.
const CACHE = 'exata-corretor-v1';
const ARQUIVOS = ['corretor_cartao.html','estilo.css','corretor.webmanifest',
  'corretor_app/icone-180.png','corretor_app/icone-192.png','corretor_app/icone-512.png','corretor_app/icone-512-mask.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('exata-corretor-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET' || !e.request.url.startsWith('http')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try{
      const r = await fetch(e.request);
      if(r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    }catch(err){
      const g = await c.match(e.request, {ignoreSearch:true});
      if(g) return g;
      throw err;
    }
  })());
});
