// 仅保存查看器自身的固定资源。Local File、用户作品和编辑器页面不参与缓存。
const base=self.registration.scope
const files=['index.html','reader.webmanifest','icon.png'].map(name=>new URL(name,base).href)
const key='local-picture-reader-1:'+base
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const c=await caches.open(key)
  await c.addAll(files.map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
 })())
})
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const u=new URL(event.request.url)
 u.search='';u.hash=''
 const url=u.href===base?files[0]:u.href
 if(!files.includes(url))return
 event.respondWith((async()=>{
  const c=await caches.open(key)
  const cached=await c.match(url)
  if(cached)return cached
  const response=await fetch(url)
  if(response.ok)await c.put(url,response.clone())
  return response
 })())
})
