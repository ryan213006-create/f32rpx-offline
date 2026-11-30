(function(){
const PDF='f32rpx-pdf',files=[1,2,3,4].map(n=>new URL('manual-part'+n+'.pdf',location.href).href);
const S=window.OFF={state:{page:false,full:false,busy:false,msg:'檢查中…'},download};
const tell=()=>window.offlineChanged&&window.offlineChanged();
async function check(){
  const page=!!(await caches.match(new URL('index.html',location.href).href));
  const c=await caches.open(PDF),parts=await Promise.all(files.map(u=>c.match(u)));
  Object.assign(S.state,{page,full:parts.every(Boolean)});
  S.state.msg=page?(S.state.full?'重點步驟、原圖與四份完整手冊都已存在手機，可以離線使用。':'重點步驟與原圖已可離線使用；完整 PDF 手冊尚未下載。'):'離線功能準備中，請連網後重新整理一次。';
  tell();
}
async function download(){
  if(S.state.busy)return;S.state.busy=true;
  try{const c=await caches.open(PDF);
    for(let i=0;i<files.length;i++){S.state.msg='正在下載手冊 '+(i+1)+' / 4，請保持畫面開啟…';tell();
      const r=await fetch(files[i],{cache:'reload'});if(!r.ok||r.status===206)throw Error('dl');await c.put(files[i],r)}
    S.state.busy=false;await check();
  }catch(e){S.state.busy=false;S.state.msg='手冊沒有下載完整，請檢查網路與手機空間後再試一次。';tell()}
}
async function start(){
  if(!('serviceWorker' in navigator)||!window.isSecureContext){S.state.msg='離線功能需要用 https 網址開啟。';tell();return}
  try{
    let reloaded=false;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!reloaded&&sessionStorage.getItem('f32swr')!=='1'){reloaded=true;try{sessionStorage.setItem('f32swr','1')}catch(e){}location.reload()}});
    const reg=await navigator.serviceWorker.register('./sw.js');reg.update&&reg.update();
    await navigator.serviceWorker.ready;await check();
  }catch(e){S.state.msg='離線功能無法啟用，請確認網路後再試。';tell()}
}
start();
})();
