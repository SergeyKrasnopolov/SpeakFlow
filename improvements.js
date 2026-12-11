// Route stack: only the home entry permits leaving the app with system Back.
let restoringRoute=false;
function trackRoute(route){
 if(restoringRoute||!route)return;
 const path=history.state?.sfPath||['home'];
 if(route===path.at(-1))return;
 const prev=path.lastIndexOf(route);
 if(prev>=0){history.go(prev-path.length+1);return}
 if(route==='finish'&&path.at(-1)==='session'){history.replaceState({sfPath:[...path.slice(0,-1),'finish']},'');return}
 if(['words','exam','stats_'].includes(route)&&path.length===2&&['words','exam','stats_'].includes(path[1])){history.replaceState({sfPath:['home',route]},'');return}
 history.pushState({sfPath:[...path,route]},'');
}
function goBack(){if((history.state?.sfPath||[]).length>1)history.back();else home()}
function restoreRoute(path){
 restoringRoute=true;
 try{
  if(S?.hf||S?.paused)hfStop(1);clearPreloads();cancelAudio();stopRec();releaseWake();S=null;
  let route=path.at(-1)||'home';
  if(route==='session'||route==='finish'){route=path.at(-2)||'home';history.replaceState({sfPath:path.slice(0,-1).concat(route)},'')}
  ({home,lesson,words,exam,stats_,audio:audioSettings}[route]||home)();
 }finally{restoringRoute=false}
}
window.addEventListener('popstate',e=>restoreRoute(e.state?.sfPath||['home']));
if(!history.state?.sfPath)history.replaceState({sfPath:['home']},'');

// Separate persistent audio cache and one worker, to avoid inference on the UI thread.
const CLIPS='sf-tts-clips-v2',memoryClips=new Map(),jobs=new Map();
let queue=[],running=null,ttsWorker=null,serial=0,workerCooldown=0,windowVersion=0,cacheWriteCount=0;
const FEEDBACK=['Correct.','Not quite.','Try again, or say next.','The answer is.','Try again.','Say your answer first.'];
function promptText(c){
 if(c.dlg)return sent(c);
 const L=Lx(c),phrase=[L.b,xs(L,c.k)].filter(Boolean).join(' ');
 const ref={I:'yourself',you:'the person you are talking to',he:'him',she:'her',we:'yourself and others',they:'them'}[c.k];
 const time=MK[c.t],pronoun=P[c.k].p;
 if(c.y===0)return `How would you say this about ${ref} ${time}: ${phrase}? Use ${pronoun}.`;
 if(c.y===1)return `How would you say this did not apply to ${ref} ${time}: ${phrase}? Use ${pronoun}.`.replace('did not apply',c.t===0?'did not happen':c.t===1?'is not a habit':'is not planned');
 return `How would you ask a question about ${ref} ${time}? Use ${pronoun} and ${phrase}.`;
}
function answerText(c,sx=sl(c)){let s=sx.map(x=>x.w).join(' ');if(c.t===0&&c.y===0&&Lx(c).b==='read'&&!/\byesterday$/i.test(s))s+=' yesterday';return cap(s)+(c.dlg?'.':c.y===2?'?':'.')}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function cardVoice(c){return config.voice==='mix'?(hash(key(c))%2?'male':'female'):config.voice}
function activeVoice(){return S&&$('#in')&&S.q.length?cardVoice(cur()):config.voice==='mix'?(voiceTurn++%2?'male':'female'):config.voice}
function clipKey(t,v,rate=config.rate){return JSON.stringify(['kokoro-82m-q8-v1',v,rate,t.trim()])}
function clipURL(k){return new URL('./__tts_cache__/'+encodeURIComponent(k),location.href).href}
function remember(k,b){memoryClips.delete(k);memoryClips.set(k,b);while(memoryClips.size>40)memoryClips.delete(memoryClips.keys().next().value)}
async function diskGet(k){try{if(!('caches' in window))return null;const c=await caches.open(CLIPS),r=await c.match(clipURL(k));return r?await r.blob():null}catch(e){return null}}
async function diskPut(k,b){try{if(!('caches' in window))return;const c=await caches.open(CLIPS);await c.put(clipURL(k),new Response(b,{headers:{'Content-Type':'audio/wav'}}));if(++cacheWriteCount%12===1){const keys=await c.keys();for(const req of keys.slice(0,Math.max(0,keys.length-240)))await c.delete(req)}}catch(e){}}
function getClip(t,v,priority=1){
 const rate=config.rate,k=clipKey(t,v,rate);
 if(memoryClips.has(k)){const b=memoryClips.get(k);remember(k,b);return Promise.resolve(b)}
 if(jobs.has(k)){const j=jobs.get(k);j.priority=Math.max(j.priority,priority);return j.promise}
 let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});
 const j={id:++serial,k,t,v,rate,priority,promise,resolve,reject,cancelled:false};
 jobs.set(k,j);
 diskGet(k).then(b=>{if(j.cancelled)return;if(b){remember(k,b);jobs.delete(k);resolve(b);return}if(Date.now()<workerCooldown){jobs.delete(k);reject(Error('Kokoro unavailable'));return}queue.push(j);pump()});
 return promise;
}
function workerFail(err){workerCooldown=Date.now()+30000;const j=running;running=null;if(j){clearTimeout(j.timer);jobs.delete(j.k);j.reject(err)}if(ttsWorker){ttsWorker.terminate();ttsWorker=null}for(const q of queue.splice(0)){jobs.delete(q.k);q.reject(err)}}
function workerFor(){
 if(ttsWorker)return ttsWorker;
 ttsWorker=new Worker(new URL('./tts-worker.js',location.href),{type:'module'});
 ttsWorker.onerror=e=>workerFail(Error(e.message||'Kokoro worker failed'));
 ttsWorker.onmessage=e=>{const m=e.data;if(m.type==='progress'){const el=$('#audioStatus');if(el)el.textContent=m.message;return}
  const j=running;if(!j||m.id!==j.id)return;
  if(m.error){workerFail(Error(m.error));return}
  clearTimeout(j.timer);running=null;jobs.delete(j.k);remember(j.k,m.blob);j.resolve(m.blob);diskPut(j.k,m.blob);pump()
 };return ttsWorker;
}
function pump(){
 if(running||!queue.length)return;
 queue.sort((a,b)=>b.priority-a.priority||a.id-b.id);
 const j=queue.shift();if(j.cancelled){pump();return}running=j;
 try{const w=workerFor();j.timer=setTimeout(()=>workerFail(Error('Kokoro timeout')),180000);w.postMessage({id:j.id,text:j.t,voice:j.v==='male'?'am_michael':'af_bella',rate:j.rate})}catch(e){workerFail(e)}
}
function clearPreloads(keep=new Set()){
 windowVersion++;
 for(const j of [...jobs.values()])if(j!==running&&j.priority<100&&!keep.has(j.k)){j.cancelled=true;jobs.delete(j.k);j.reject(Error('Preload replaced'))}
 queue=queue.filter(j=>!j.cancelled);
}
function cardClips(c){return c.dlg?[promptText(c),answerText(c,build(c.t,0,'I',Lx(c))),answerText(c,build(c.t,1,'I',Lx(c)))]:[promptText(c),answerText(c)]}
function prepareWindow(){
 if(config.engine!=='kokoro'||!S?.q.length){clearPreloads();return}
 const cards=S.q.slice(0,5).map(i=>S.cs[i]),keep=new Set();
 cards.forEach(c=>cardClips(c).forEach(t=>keep.add(clipKey(t,cardVoice(c)))));
 const voices=new Set(cards.map(cardVoice));for(const v of voices)FEEDBACK.forEach(t=>keep.add(clipKey(t,v)));
 clearPreloads(keep);const ver=windowVersion;let ready=0;const stat=()=>{const el=$('#bufferStatus');if(el&&ver===windowVersion)el.textContent=`Kokoro: готово ${ready} из ${cards.length} карточек`};stat();
 cards.forEach((c,i)=>{const v=cardVoice(c);Promise.all(cardClips(c).map((t,j)=>getClip(t,v,i===0?90-j:40-i*3-j))).then(()=>{ready++;stat()}).catch(()=>{if(ver===windowVersion&&$('#bufferStatus'))$('#bufferStatus').textContent='Kokoro: подготовка аудио (при ошибке — системный голос)'})});
 for(const v of voices)FEEDBACK.forEach((t,i)=>getClip(t,v, i<2?65-i:10-i).catch(()=>{}));
}
async function warmAudio(){const el=$('#audioStatus');if(config.engine!=='kokoro'){if(el)el.textContent='Выбери Kokoro в настройках.';return}if(el)el.textContent='Подготовка модели…';try{await getClip('Correct.',activeVoice(),100);if(el?.isConnected)el.textContent='Kokoro готов ✓'}catch(e){if(el?.isConnected)el.textContent='Kokoro не загрузился. Проверь интернет.'}}
function say(t,cb,v=activeVoice()){
 cancelAudio();const epoch=audioEpoch;let finished=false;
 const done=()=>{if(finished||epoch!==audioEpoch)return;finished=true;cb?.()};
 const fallback=()=>{if(epoch===audioEpoch)systemSay(t,v,done)};
 if(config.engine!=='kokoro'){fallback();return}
 const el=$('#audioStatus'),ml=$('#ml');if(el)el.textContent='Kokoro: подготовка аудио…';if(ml&&S?.hf)ml.textContent='Kokoro: подготовка аудио…';
 getClip(t,v,100).then(b=>{
  if(epoch!==audioEpoch)return;
  const url=URL.createObjectURL(b),a=new Audio(url);currentAudio=a;
  const dispose=()=>{URL.revokeObjectURL(url);if(currentAudio===a)currentAudio=null};
  a.onended=()=>{dispose();done()};a.onerror=()=>{dispose();fallback()};
  a.play().then(()=>{if(epoch!==audioEpoch)return;if(el?.isConnected)el.textContent='Kokoro: воспроизведение';if(ml?.isConnected&&S?.hf)ml.textContent='Слушай…'}).catch(()=>{dispose();fallback()});
 }).catch(()=>{if(epoch===audioEpoch){if(el?.isConnected)el.textContent='Kokoro недоступен — системный голос';fallback()}});
}
function saySequence(parts,cb,v){const play=i=>{if(i>=parts.length){cb?.();return}say(parts[i],()=>play(i+1),v)};play(0)}

// Boot from the saved route, or safely return from a stale session after reload.
const initialPath=history.state?.sfPath||['home'];
if(['session','finish'].includes(initialPath.at(-1))&&initialPath.length>1){history.back();restoringRoute=true;home();restoringRoute=false}else restoreRoute(initialPath);
