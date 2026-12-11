import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import type { Plugin } from 'vite';

function icon(n: number) {
  function chunk(type: string, data: Buffer) {
    const payload = Buffer.concat([Buffer.from(type), data]);
    let crc = 0xffffffff;
    for (const b of payload) { crc ^= b; for (let j=0;j<8;j++) crc=(crc>>>1)^((crc&1)?0xedb88320:0); }
    const len=Buffer.alloc(4), tail=Buffer.alloc(4); len.writeUInt32BE(data.length); tail.writeUInt32BE((crc^0xffffffff)>>>0);
    return Buffer.concat([len,payload,tail]);
  }
  const raw=Buffer.alloc(n*(1+n*3));
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const a=x/n,b=y/n;
    const book=b>.35 && b<.68 && a>.22 && a<.78 && Math.abs(a-.5)>.012;
    const roof=b>.23 && b<.35 && Math.abs(a-.5)<(b-.23)*2.3;
    const p=y*(1+n*3)+1+x*3;
    raw[p]=book||roof?255:4; raw[p+1]=book||roof?255:120; raw[p+2]=book||roof?255:87;
  }
  const header=Buffer.alloc(13);header.writeUInt32BE(n);header.writeUInt32BE(n,4);header[8]=8;header[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}

export function schoolPwa(): Plugin {
  return {name:'school-pwa',apply:'build',enforce:'post',generateBundle(_options,bundle){
    const icons=[192,512].map(n=>({src:'school-'+n+'.png',sizes:n+'x'+n,type:'image/png',purpose:'any'}));
    for(const n of [192,512]) this.emitFile({type:'asset',fileName:'school-'+n+'.png',source:icon(n)});
    this.emitFile({type:'asset',fileName:'manifest.webmanifest',source:JSON.stringify({id:'./',name:'مدرسة الطاهر التعليمية',short_name:'مدرسة الطاهر',lang:'ar',dir:'rtl',start_url:'./',scope:'./',display:'standalone',theme_color:'#047857',background_color:'#f8fafc',icons})});
    const files=Object.keys(bundle).filter(f=>!f.endsWith('.map')).concat(['index.html','manifest.webmanifest','school-192.png','school-512.png']);
    const hash=createHash('sha256');for(const item of Object.values(bundle)) hash.update(item.type==='chunk'?item.code:item.source);
    const version=hash.digest('hex').slice(0,16);
    const source=`
const PREFIX='altaher-shell-'+self.registration.scope;
const CACHE=PREFIX+'-'+${JSON.stringify(version)};
const BASE=self.registration.scope;
const FILES=[...new Set(${JSON.stringify(files)})].map(f=>new URL(f,BASE).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||!u.href.startsWith(BASE))return;
 if(r.mode==='navigate'){
  e.respondWith(caches.open(CACHE).then(c=>c.match(new URL('index.html',BASE).href)).then(v=>v||fetch(r)));return;
 }
 if(FILES.includes(u.href))e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(v=>v||fetch(r)));
});
`;
    this.emitFile({type:'asset',fileName:'sw.js',source});
  }};
}
