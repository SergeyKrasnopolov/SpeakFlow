// Auto-update at safe screen boundaries; do not interrupt a lesson.
(()=>{
 if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
 let reg=null,onHome=false,hadController=!!navigator.serviceWorker.controller,needsReload=false,reloading=false,lastCheck=0,checking=null,activationRequested=null;
 const status=t=>{const el=document.querySelector('#updateStatus');if(el)el.textContent=t};
 const reload=()=>{if(reloading||!onHome||!needsReload)return;reloading=true;try{save()}catch(e){}location.reload()};
 const activate=()=>{if(!onHome||!reg?.waiting||activationRequested===reg.waiting)return;activationRequested=reg.waiting;reg.waiting.postMessage({type:'SF_ACTIVATE'})};
 const maybeApply=()=>{if(needsReload)reload();else activate()};
 window.sfUpdateScreen=home=>{onHome=!!home;if(onHome)maybeApply();else if(needsReload||reg?.waiting)status('Обновление готово — применится на главной странице')};
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController){needsReload=true;maybeApply()}else{hadController=true}});
 function watch(worker){if(!worker)return;worker.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller){status('Обновление готово — применится на главной странице');maybeApply()}})}
 window.sfCheckUpdate=async(manual=false)=>{
  if(!reg){if(manual)status('Проверка обновлений пока недоступна');return}
  if(checking)return checking;if(!manual&&Date.now()-lastCheck<300000)return;
  lastCheck=Date.now();if(manual)status('Проверяю обновления…');
  checking=reg.update().then(()=>{if(reg.waiting){status('Обновление готово — применится на главной странице');maybeApply()}else if(manual)status(reg.installing?'Обновление скачивается…':'SpeakSkill v3.0.22 · актуальная версия')}).catch(()=>{if(manual)status('Нет связи с сервером обновлений')}).finally(()=>{checking=null});return checking
 };
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{reg=r;reg.addEventListener('updatefound',()=>watch(reg.installing));watch(reg.installing);maybeApply();window.sfCheckUpdate()}).catch(()=>status('Не удалось подключить автообновления'));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')window.sfCheckUpdate()});
 window.addEventListener('online',()=>window.sfCheckUpdate());
 setInterval(()=>{if(document.visibilityState==='visible')window.sfCheckUpdate()},300000);
})();



