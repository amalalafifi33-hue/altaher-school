type InstallEvent = Event & {prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
let pending:InstallEvent|undefined;
let button:HTMLButtonElement;
function installed(){return matchMedia('(display-mode: standalone)').matches || Boolean((navigator as Navigator & {standalone?:boolean}).standalone);}
function setup(){
 if(installed())return;
 button=document.createElement('button');button.type='button';button.textContent='تثبيت التطبيق';button.setAttribute('aria-label','تثبيت تطبيق مدرسة الطاهر');
 Object.assign(button.style,{position:'fixed',bottom:'16px',left:'16px',zIndex:'60',background:'#047857',color:'white',border:'0',borderRadius:'12px',padding:'10px 15px',fontFamily:'inherit',boxShadow:'0 2px 8px #0003'});
 button.onclick=async()=>{if(pending){await pending.prompt();await pending.userChoice;pending=undefined;}else{alert(/iPhone|iPad|iPod/i.test(navigator.userAgent)?'من Safari اضغط مشاركة ثم إضافة إلى الشاشة الرئيسية.':'من قائمة المتصفح اختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.');}};
 document.body.appendChild(button);
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e as InstallEvent;});
window.addEventListener('appinstalled',()=>button?.remove());
if(import.meta.env.PROD && 'serviceWorker' in navigator){
 setup();
 let registration:ServiceWorkerRegistration|undefined;
 let hadController=Boolean(navigator.serviceWorker.controller);
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!hadController){hadController=true;return;}
  const notice=document.createElement('button');notice.textContent='تم تنزيل تحديث جديد — اضغط للتحديث';notice.type='button';
  Object.assign(notice.style,{position:'fixed',top:'8px',left:'50%',transform:'translateX(-50%)',zIndex:'999',background:'#047857',color:'white',padding:'10px',borderRadius:'8px'});
  notice.onclick=()=>location.reload();document.body.appendChild(notice);
 });
 navigator.serviceWorker.register(new URL('sw.js',new URL(import.meta.env.BASE_URL,location.href)),{updateViaCache:'none'}).then(r=>{registration=r;return r.update();}).catch(console.warn);
 const update=()=>{if(navigator.onLine)registration?.update().catch(console.warn);};
 window.addEventListener('online',update);window.addEventListener('focus',update);document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
}
