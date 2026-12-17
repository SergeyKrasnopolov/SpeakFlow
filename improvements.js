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
 const routeNow=path.at(-1);const notes=$('#lessonInfo');if(notes&&!notes.hidden&&['session','lesson'].includes(routeNow)){closeLessonInfo(true);return}const panel=$('#lessonQuick');
 if(S&&panel&&routeNow==='session'&&!panel.hidden){closeQuickSettings(true);return}
 if(S&&panel&&routeNow==='lesson-settings'){openQuickSettings(true);return}
 document.body.classList.remove('lesson-settings-open');
 restoringRoute=true;
 try{
  if(S?.hf||S?.paused)hfStop(1);clearPreloads();cancelAudio();stopRec();releaseWake();S=null;
  let route=path.at(-1)||'home';
  if((route==='session'||route==='finish'||route==='lesson-settings'||route==='lesson-notes')&&path.length>1){history.back();return}
  ({home,lesson,words,exam,stats_,audio:audioSettings,account:accountSettings}[route]||home)();
 }finally{restoringRoute=false}
}
window.addEventListener('popstate',e=>restoreRoute(e.state?.sfPath||['home']));
if(!history.state?.sfPath)history.replaceState({sfPath:['home']},'');

// Separate persistent audio cache and one worker, to avoid inference on the UI thread.
const CLIPS='sf-tts-clips-v2',memoryClips=new Map(),jobs=new Map();
let queue=[],serial=0,workerCooldown=0,windowVersion=0,cacheWriteCount=0;
const ttsPool=new Set();let poolWarm=false,poolCap=12;
function ttsThreads(){try{const n=Number(localStorage.getItem('sf-tts-threads'));if([1,2,4,8,12].includes(n))return n}catch(e){}return /Android|iPhone|iPad/i.test(navigator.userAgent||'')?2:4}
function setTtsThreads(v){const n=Number(v);if(![1,2,4,8,12].includes(n))return;try{localStorage.setItem('sf-tts-threads',String(n))}catch(e){}poolCap=12;workerCooldown=0;trimPool();pump();renderTtsPool()}
function lessonAudioActive(){return !!(S&&$('#in')&&S.q?.length)}
function poolLimit(){const cores=Math.max(1,navigator.hardwareConcurrency||4);return Math.max(1,Math.min(ttsThreads(),poolCap,poolWarm?12:1,cores))}
function prioritizeLessonAudio(){
 if(!lessonAudioActive()||!micTurn)return;
 const ordered=[...ttsPool].sort((a,b)=>(b.job?.priority??-1)-(a.job?.priority??-1));
 for(const slot of ordered.slice(1)){const j=slot.job;if(j){clearTimeout(j.timer);queue.push(j)}slot.job=null;slot.worker.terminate();ttsPool.delete(slot)}
 renderTtsPool();
}
function renderTtsPool(){const el=$('#ttsPoolStatus');if(el)el.textContent='Потоки: '+[...ttsPool].filter(s=>s.job).length+' / '+poolLimit()+(poolCap<ttsThreads()?' · ограничено до '+poolCap+' после сбоя':'')+' · очередь '+queue.length}
function trimPool(){const max=poolLimit();for(const slot of [...ttsPool].reverse()){if(ttsPool.size<=max)break;if(!slot.job){slot.worker.terminate();ttsPool.delete(slot)}}}

const FEEDBACK=['Correct.','Incorrect.','The answer is.','Say your answer first.','Not quite.','Try again.','Say next to continue, or try again.'];
const CHARACTER_NAMES={he:['Tom','James Wilson','Daniel','Michael Brown','Oliver','David Miller'],she:['Sara','Emma Wilson','Susan','Olivia Brown','Alice','Emily Miller']};
function characterName(c){
 if(c.dlg||['whoSubject','possessiveSubject','nameQuestion'].includes(Lx(c)?.kind)||!CHARACTER_NAMES[c.k])return '';
 const own=D.names[c.k]||[],other=D.names[c.k==='he'?'she':'he']||[],blocked=new Set(other.map(nameKey)),uniq=new Map();
 for(const x of [...own,...CHARACTER_NAMES[c.k].filter(n=>!blocked.has(nameKey(n)))])if(String(x).trim()&&!uniq.has(nameKey(x)))uniq.set(nameKey(x),String(x).trim());
 const list=[...uniq.values()].sort((a,b)=>a.localeCompare(b,'en'));
 return list.length?list[hash(key(c))%list.length]:'';
}
function answerVariants(c){
 if(c.dlg)return [build(c.t,0,'I',Lx(c)),build(c.t,1,'I',Lx(c))];
 const base=sl(c),name=characterName(c);if(!name||['whoSubject','possessiveSubject','nameQuestion'].includes(Lx(c).kind))return [base];
 const names=[...new Set([name,name.split(/\s+/)[0]])];
 return [base,...names.map(n=>base.map(s=>s.t==='S'?{...s,w:n}:s))];
}
function feedbackAnswers(c,sx){
 if(c.dlg)return [answerText(c,sx||build(c.t,0,'I',Lx(c)))];
 const variants=answerVariants(c),pronoun=answerText(c,variants[0]),named=variants.length>1?answerText(c,variants[1]):null;
 const matched=sx?answerText(c,sx):null;
 return [...new Set([matched,pronoun,named].filter(Boolean))];
}
function variantButtons(c,sx,force=false){
 const options=c.dlg?[answerText(c,sx||build(c.t,0,'I',Lx(c)))]:answerVariants(c).map(s=>answerText(c,s));
 if(options.length<2&&!force)return '';
 return `<div class="answer-variants">${options.map(t=>`<button class="btn g" data-t="${esc(t)}" onclick="speak(this.dataset.t)" aria-label="Озвучить ${esc(t)}">🔊 ${esc(t)}</button>`).join('')}</div>`;
}
function promptText(c){
 const ext=extendedPrompt(c,'en');if(ext)return ext;
 if(c.dlg)return sent(c);
 const L=Lx(c),phrase=[L.b,xs(L,c.k)].filter(Boolean).join(' '),subject=P[c.k].p;
 const context=c.k==='it'?'Imagine a small device. ':L.b==='read'?'Imagine a quiet moment with a book. ':L.b==='cook'?'Imagine a busy day in the kitchen. ':'';
 const time=['yesterday','every day','tomorrow'][c.t];
 const request=['Make a statement','Make a negative sentence','Ask a question'][c.y];
 const timeHint=['Use the past: yesterday.','Talk about a daily routine: every day.','Talk about the future: tomorrow.'][c.t];
 return context+request+'. '+timeHint+' Use “'+subject+'” and “'+phrase+'”.';
}
function compactPrompt(c){const ext=extendedPrompt(c,'short');if(ext)return ext;if(c.dlg)return promptText(c);const L=Lx(c),phrase=[L.b,xs(L,c.k)].filter(Boolean).join(" ");return ["Statement","Negative","Question"][c.y]+". "+TN[c.t]+". "+cap(P[c.k].p)+", "+phrase+"."}
function answerText(c,sx=sl(c)){let s=sx.map(x=>x.w).join(' ');if(c.t===0&&c.y===0&&Lx(c).b==='read'&&!/\byesterday$/i.test(s))s+=' yesterday';return cap(s)+(c.dlg?'.':c.y===2?'?':'.')}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function cardVoice(c){return config.voice==='mix'?(hash(key(c))%2?'male':'female'):config.voice}
function activeVoice(){return S&&$('#in')&&S.q.length?cardVoice(cur()):config.voice==='mix'?(voiceTurn++%2?'male':'female'):config.voice}
function clipKey(t,v,rate=config.rate){return JSON.stringify(['kokoro-82m-q8-v1',v,rate,t.trim()])}
function clipURL(k){return new URL('./__tts_cache__/'+encodeURIComponent(k),location.href).href}
function remember(k,b){memoryClips.delete(k);memoryClips.set(k,b);while(memoryClips.size>40)memoryClips.delete(memoryClips.keys().next().value)}
async function diskGet(k){try{if(!('caches' in window))return null;const c=await caches.open(CLIPS),r=await c.match(clipURL(k));if(r)return await r.blob();const alt=await compatibleAudioKey(k);if(!alt||alt===k)return null;const hit=await c.match(clipURL(alt));return hit?await hit.blob():null}catch(e){return null}}
async function diskPut(k,b){if(!("caches" in window))throw Error("Cache Storage unavailable");const c=await caches.open(CLIPS);await c.put(clipURL(k),new Response(b,{headers:{"Content-Type":"audio/wav"}}));indexClip(k);if(S?.q?.length&&$("#taskAudio"))refreshTaskAudio()}
function getClip(t,v,priority=1){
 const rate=config.rate,k=clipKey(t,v,rate);
 if(memoryClips.has(k)){const b=memoryClips.get(k);remember(k,b);return Promise.resolve(b)}
 if(jobs.has(k)){const j=jobs.get(k);j.priority=Math.max(j.priority,priority);pump();return j.promise}
 let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});
 const j={id:++serial,k,t,v,rate,priority,promise,resolve,reject,cancelled:false};
 jobs.set(k,j);
 diskGet(k).then(b=>{if(j.cancelled)return;if(b){remember(k,b);jobs.delete(k);resolve(b);return}if(Date.now()<workerCooldown){jobs.delete(k);reject(Error('Kokoro unavailable'));return}queue.push(j);pump()});
 return promise;
}
function rejectQueued(err){for(const j of queue.splice(0)){jobs.delete(j.k);j.reject(err)}}
function failSlot(slot,err){
 if(!ttsPool.has(slot))return;const j=slot.job;slot.job=null;slot.worker.terminate();ttsPool.delete(slot);
 if(j){clearTimeout(j.timer);if(poolWarm&&(j.retries||0)<1){j.retries=(j.retries||0)+1;queue.push(j)}else{jobs.delete(j.k);j.reject(err)}}
 if(!poolWarm){workerCooldown=Date.now()+30000;rejectQueued(err)}else poolCap=Math.max(1,Math.floor(poolLimit()/2));
 trimPool();renderTtsPool();pump();
}
function createSlot(){
 const w=new Worker(new URL('./tts-worker.js',location.href),{type:'module'}),slot={worker:w,job:null};ttsPool.add(slot);
 w.onerror=e=>failSlot(slot,Error(e.message||'Kokoro worker failed'));
 w.onmessage=e=>{if(!ttsPool.has(slot))return;const m=e.data;if(m.type==='progress'){const el=$('#audioStatus');if(el)el.textContent=m.message;return}
 const j=slot.job;if(!j||m.id!==j.id)return;if(m.error){failSlot(slot,Error(m.error));return}
 clearTimeout(j.timer);slot.job=null;poolWarm=true;jobs.delete(j.k);remember(j.k,m.blob);j.resolve(m.blob);diskPut(j.k,m.blob).catch(()=>{});trimPool();renderTtsPool();pump()
 };return slot;
}
function pump(){
 prioritizeLessonAudio();
 if(!queue.length||window.sfAsrBusy||micTurn){renderTtsPool();return}
 if(Date.now()<workerCooldown){rejectQueued(Error('Kokoro unavailable'));renderTtsPool();return}
 queue.sort((a,b)=>b.priority-a.priority||a.id-b.id);
 while(queue.length&&[...ttsPool].filter(s=>s.job).length<poolLimit()){
 const j=queue.shift();if(j.cancelled)continue;
 let slot=[...ttsPool].find(s=>!s.job);
 try{if(!slot)slot=createSlot();slot.job=j;j.timer=setTimeout(()=>failSlot(slot,Error('Kokoro timeout')),180000);slot.worker.postMessage({id:j.id,text:j.t,voice:j.v==='male'?'am_michael':'af_bella',rate:j.rate})}catch(e){if(slot)failSlot(slot,e);else{jobs.delete(j.k);j.reject(e);workerCooldown=Date.now()+30000;rejectQueued(e)}break}
 }renderTtsPool();
}
function clearPreloads(keep=new Set()){
 windowVersion++;
 for(const j of [...jobs.values()])if(![...ttsPool].some(s=>s.job===j)&&j.priority<100&&!(typeof packBusy!=='undefined'&&packBusy&&j.priority===75)&&!keep.has(j.k)){j.cancelled=true;jobs.delete(j.k);j.reject(Error('Preload replaced'))}
 queue=queue.filter(j=>!j.cancelled);
}
function cardClips(c){const clips=[answerText(c)];if(promptLanguage!=="ru")clips.push(taskPrompt(c));return [...new Set(clips)]}
function prepareWindow(){
 prioritizeLessonAudio();
 if(config.engine!=='kokoro'||!S?.q.length){clearPreloads();return}
 const cards=S.q.slice(0,5).map(i=>S.cs[i]),keep=new Set();
 cards.forEach(c=>cardClips(c).forEach(t=>keep.add(clipKey(t,cardVoice(c)))));
 const voices=new Set(cards.map(cardVoice));for(const v of voices)FEEDBACK.forEach(t=>keep.add(clipKey(t,v)));
 clearPreloads(keep);
 cards.forEach((c,i)=>{const v=cardVoice(c);cardClips(c).forEach((t,j)=>getClip(t,v,i===0?90-j:40-i*3-j).catch(()=>{}))});
 for(const v of voices)FEEDBACK.forEach((t,i)=>getClip(t,v, i<2?65-i:10-i).catch(()=>{}));
}
async function warmAudio(){const el=$('#audioStatus');if(config.engine!=='kokoro'){if(el)el.textContent='Выбери Kokoro в настройках.';return}if(el)el.textContent='Подготовка модели…';try{await getClip('Correct.',activeVoice(),100);if(el?.isConnected)el.textContent='Kokoro готов ✓'}catch(e){if(el?.isConnected)el.textContent='Kokoro не загрузился. Проверь интернет.'}}
function say(t,cb,v=activeVoice()){
 cancelAudio();const epoch=audioEpoch;let finished=false;
 let fallbackStarted=false,generationTimer=null;
 const done=()=>{if(finished||epoch!==audioEpoch)return;finished=true;clearTimeout(generationTimer);cb?.()};
 const fallback=()=>{if(epoch!==audioEpoch||finished||fallbackStarted)return;fallbackStarted=true;clearTimeout(generationTimer);systemSay(t,v,done,config.engine!=='system')};
 if(config.engine!=='kokoro'){fallback();return}
 const el=$('#audioStatus'),ml=$('#ml');if(el)el.textContent='Kokoro: подготовка аудио…';if(ml&&S?.hf)ml.textContent='Kokoro: подготовка аудио…';
 if(localEnglishVoices().length)generationTimer=setTimeout(fallback,8500);
 getClip(t,v,100).then(b=>{
  if(epoch!==audioEpoch||fallbackStarted||finished){clearTimeout(generationTimer);return}
  clearTimeout(generationTimer);
  const url=URL.createObjectURL(b),a=new Audio(url);currentAudio=a;
  const dispose=()=>{URL.revokeObjectURL(url);if(currentAudio===a)currentAudio=null};
  a.onended=()=>{dispose();done()};a.onerror=()=>{dispose();fallback()};
  a.play().then(()=>{if(epoch!==audioEpoch)return;if(el?.isConnected)el.textContent='Kokoro: воспроизведение';if(ml?.isConnected&&S?.hf)ml.textContent='Слушай…'}).catch(()=>{dispose();fallback()});
 }).catch(()=>{if(epoch===audioEpoch){if(el?.isConnected)el.textContent='Kokoro недоступен — локальный системный голос';fallback()}});
}
function saySequence(parts,cb,v){if(config.engine==='kokoro')for(const t of parts)getClip(t,v,99).catch(()=>{});const play=i=>{if(i>=parts.length){cb?.();return}say(parts[i],()=>play(i+1),v)};play(0)}

// Boot from the saved route, or safely return from a stale session after reload.
const initialPath=history.state?.sfPath||['home'];
if(['session','finish','lesson-settings'].includes(initialPath.at(-1))&&initialPath.length>1){history.back();restoringRoute=true;home();restoringRoute=false}else restoreRoute(initialPath);


