// Local speech engine. Audio never leaves this worker; no silent cloud fallback.
let asrWorker=null,asrSeq=0,asrJobs=new Map(),asrPrepared=false,asrPreparing=null,asrStatus='Модель ещё не проверена',asrPercent=0,asrFiles=new Map();
let localCapture=null,localGeneration=0,localStarting=false;
function asrEngine(){const v=localStorage.getItem('sf-asr-engine');return ['vosk','whisper','base','native','system'].includes(v)?v:'system'}
function isWhisperEngine(){return ['whisper','base'].includes(asrEngine())}
function isLocalCaptureEngine(){return isWhisperEngine()||asrEngine()==='vosk'}
function startSelectedLocal(tok,hf){return asrEngine()==='vosk'?startVosk(tok,hf):startLocalRecognition(tok,hf)}
function setAsrEngine(v){if(v!==asrEngine()){if(asrPreparing||voskLoading){asrStatus='Дождись завершения текущей загрузки';refreshOfflineSettings();return}if(asrWorker)asrFail(Error('Движок изменён'));if(voskModel&&v!=='vosk'){try{voskModel.terminate()}catch(e){}voskModel=null}asrPrepared=false;asrPercent=0;asrFiles.clear();localStorage.setItem('sf-asr-engine',['vosk','whisper','base','native','system'].includes(v)?v:'system');asrStatus='Движок ещё не проверен';}refreshOfflineSettings()}
function configureNativeRecognition(r){if(asrEngine()!=='native')return;if(!('processLocally' in r))throw Error('Браузер не поддерживает локальное распознавание. Выбери Whisper.');r.processLocally=true;}
async function prepareSelectedAsr(){
 if(asrEngine()==='vosk')return prepareVosk();if(isWhisperEngine())return prepareWhisper();
 if(asrEngine()==='system'){asrStatus='Системное распознавание может использовать сеть';asrPercent=0;renderAsr();return}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR||typeof SR.available!=='function'||typeof SR.install!=='function'||!('processLocally' in SR.prototype)){asrStatus='Локальный движок не поддерживается этим браузером. Выбери Whisper.';asrPercent=0;renderAsr();return}
 const selected=asrEngine(),opts={langs:['en-US'],processLocally:true};asrStatus='Проверка английского пакета…';asrPercent=0;renderAsr();
 try{let a=await SR.available(opts);if(a==='downloadable'||a==='downloading'){if(asrEngine()!==selected)return;asrStatus='Загрузка английского пакета…';renderAsr();await SR.install(opts);a=await SR.available(opts)}if(asrEngine()!==selected)return;asrPercent=a==='available'?100:0;asrStatus=a==='available'?'Английский пакет готов · локальное распознавание':'Английский пакет недоступен: '+a+' · выбери Whisper';renderAsr()}catch(e){if(asrEngine()===selected){asrStatus='Локальный движок: '+String(e.message||e);renderAsr()}}
}
function renderAsr(){const el=$('#asrStatus'),bar=$('#asrProgress');if(el)el.textContent=asrStatus;if(bar)bar.value=asrPercent}
function asrFail(e){if(asrWorker)asrWorker.terminate();asrWorker=null;asrPrepared=false;for(const j of asrJobs.values()){clearTimeout(j.timer);j.reject(e)}asrJobs.clear()}
function getAsrWorker(){if(asrWorker)return asrWorker;asrWorker=new Worker(new URL('./asr-worker.js?v=3.0.24',location.href),{type:'module'});
 asrWorker.onerror=e=>asrFail(Error(e.message||'Whisper worker error'));
 asrWorker.onmessage=e=>{const m=e.data;if(m.type==='progress'){if(m.file&&m.total>0)asrFiles.set(m.file,[m.loaded||0,m.total]);const a=[...asrFiles.values()];if(a.length)asrPercent=Math.min(99,Math.round(a.reduce((s,x)=>s+x[0],0)/a.reduce((s,x)=>s+x[1],0)*100));asrStatus='Whisper: '+(m.file||m.status||'подготовка')+' · '+asrPercent+'%';renderAsr();return}
 const j=asrJobs.get(m.id);if(!j)return;clearTimeout(j.timer);asrJobs.delete(m.id);m.error?j.reject(Error(m.error)):j.resolve(m)};
 return asrWorker
}
function asrRequest(type,audio){return new Promise((resolve,reject)=>{const id=++asrSeq;let w;try{w=getAsrWorker()}catch(e){reject(e);return}const timer=setTimeout(()=>asrFail(Error('Whisper timeout')),240000);asrJobs.set(id,{resolve,reject,timer});try{w.postMessage({id,type,audio,model:asrEngine()==='base'?'base':'tiny'},audio?[audio.buffer]:[])}catch(e){clearTimeout(timer);asrJobs.delete(id);reject(e)}})}
function prepareWhisper(){if(asrPrepared)return Promise.resolve(true);if(asrPreparing)return asrPreparing;
 asrStatus='Загрузка модели и проверка запуска…';asrPercent=0;asrFiles.clear();renderAsr();
 asrPreparing=asrRequest('prepare').then(()=>{asrPrepared=true;asrPercent=100;asrStatus='Whisper '+(asrEngine()==='base'?'Base':'Tiny')+' готов ✓ · проверь работу без сети';renderAsr();return true}).catch(e=>{asrStatus='Ошибка Whisper: '+String(e.message||e);renderAsr();return false}).finally(()=>{asrPreparing=null});return asrPreparing}
function refreshOfflineSettings(){const s=$('#asrEngine');if(s)s.value=asrEngine();renderAsr();renderPack();scanPack()}
function stopLocalRecognition(){localGeneration++;localStarting=false;const c=localCapture;localCapture=null;if(c){clearTimeout(c.finishTimer);clearTimeout(c.commandTimer);try{c.vosk?.remove()}catch(e){}c.stream?.getTracks().forEach(t=>t.stop());try{c.node?.disconnect();c.source?.disconnect();c.mute?.disconnect();c.ctx?.close()}catch(e){}}ron=false}
function downsample(frames,rate){let len=frames.reduce((n,f)=>n+f.length,0),x=new Float32Array(len),off=0;for(const f of frames){x.set(f,off);off+=f.length}if(rate===16000)return x;const ratio=rate/16000,y=new Float32Array(Math.floor(x.length/ratio));for(let i=0;i<y.length;i++){const a=Math.floor(i*ratio),b=Math.max(a+1,Math.min(x.length,Math.floor((i+1)*ratio)));let sum=0;for(let j=a;j<b;j++)sum+=x[j];y[i]=sum/(b-a)}return y}
function validCapture(c){return localCapture===c&&c.gen===localGeneration&&(!c.hf||S?.hf&&S.tok===c.tok)}
function localLabel(s){const el=$('#ml');if(el)el.textContent=s}
function drainLocal(c){if(c.busy||!validCapture(c)||!c.queue.length)return;c.busy=true;window.sfAsrBusy=true;const x=c.queue.shift();localLabel('Whisper: распознаю… можешь продолжать говорить');
 asrRequest('transcribe',x).then(r=>{if(!validCapture(c))return;let t=String(r.text||'').trim().replace(/\[(?:BLANK_AUDIO|MUSIC|INAUDIBLE)\]/gi,'').trim();if(!t||/^(?:thank you(?: for watching)?|you|bye)[.!?]*$/i.test(t)&&c.lastSpeechMs<300)return;
 const input=$('#in');if(!input)return;if(input.value!==c.shown)c.raw=input.value;const all=[c.raw,t].filter(Boolean).join(' ');c.raw=all;c.shown=visibleSpeech(all);updateSpokenAnswer(c.shown);const p=splitCommand(all);if(recognitionCommandAllowed(p.cmd,c.hf)){updateSpokenAnswer(p.answer);stopRec();dispatchRecognitionCommand(p.cmd,c.hf,c.tok);return}
 }).catch(e=>{if(validCapture(c)){if(c.hf)hfPause();else stopRec();localLabel('Whisper: '+String(e.message||e))}}).finally(()=>{c.busy=false;window.sfAsrBusy=false;if(validCapture(c)){if(c.queue.length){drainLocal(c);return}if(c.finishing){finishLocalCapture(c)}else localLabel(c.hf?speechHint():'Whisper · слушаю…')}pump()});
}
function flushLocal(c){if(c.frames.length&&c.speechMs>=180){const a=downsample(c.frames,c.ctx.sampleRate);c.lastSpeechMs=c.speechMs;if(c.queue.length<8)c.queue.push(a);else{const old=c.queue.pop(),combined=new Float32Array(old.length+a.length);combined.set(old);combined.set(a,old.length);c.queue.push(combined)}}c.frames=[];c.speechMs=0;c.quiet=0;c.started=false;drainLocal(c)}
async function startLocalRecognition(tok,hf){if(!hf)cancelAudio();stopRec();const gen=++localGeneration;localStarting=true;beginMicTurn();localLabel('Whisper: подготовка модели…');const ok=await prepareWhisper();if(gen!==localGeneration||hf&&(!S?.hf||S.tok!==tok))return;if(!ok){localStarting=false;endMicTurn();if(hf)hfPause();localLabel(asrStatus);return}
 let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});if(gen!==localGeneration){stream.getTracks().forEach(t=>t.stop());return}
 const AC=window.AudioContext||window.webkitAudioContext,ctx=new AC();await ctx.resume();if(gen!==localGeneration){stream.getTracks().forEach(t=>t.stop());ctx.close();return}
 const source=ctx.createMediaStreamSource(stream),node=ctx.createScriptProcessor(2048,1,1),mute=ctx.createGain();mute.gain.value=0;
 const c={gen,tok,hf,stream,ctx,source,node,mute,frames:[],pre:[],queue:[],started:false,speechMs:0,quiet:0,busy:false,finishing:false,lastSpeechMs:0,lastVoice:0,heard:false,raw:speechBase(),shown:$('#in')?.value||''};localCapture=c;localStarting=false;
 node.onaudioprocess=e=>{if(!validCapture(c)||c.finishing)return;const f=new Float32Array(e.inputBuffer.getChannelData(0));let energy=0;for(const v of f)energy+=v*v;const ms=f.length/ctx.sampleRate*1000,rms=Math.sqrt(energy/f.length),loud=rms>0.012,now=performance.now();
 if(loud){c.heard=true;c.lastVoice=now}
 if(now-meterAt>80){meterAt=now;micVisual(loud?'speech':c.busy?'processing':'listening',Math.min(1,rms*8))}
 if(c.hf&&pauseEnabled()&&c.heard&&!loud&&now-c.lastVoice>=voicePrefs.pause*1000&&(c.started||c.busy||c.queue.length||$('#in')?.value.trim())){finishLocalManual(true);return}
 if(!c.started){c.pre.push(f);while(c.pre.length>6)c.pre.shift();if(!loud)return;c.started=true;c.frames=c.pre.slice();c.pre=[];c.speechMs=ms;c.quiet=0}else{c.frames.push(f);if(loud){c.speechMs+=ms;c.quiet=0}else c.quiet+=ms}
 if(c.quiet>=380||c.frames.length*ms>=12000)flushLocal(c)};
 source.connect(node);node.connect(mute);mute.connect(ctx.destination);ron=true;$('#mic')?.classList.add('rec');$('#mic').onclick=restartSpeech;micVisual('listening',0);localLabel(hf?speechHint():'Whisper · нажми микрофон, чтобы начать заново');
 }catch(e){stream?.getTracks().forEach(t=>t.stop());if(gen!==localGeneration)return;localStarting=false;if(hf)hfPause();else stopRec();localLabel('Микрофон: '+String(e.message||e))}}
function finishLocalCapture(c){if(!validCapture(c))return;const shouldCheck=c.checkAfter,hf=c.hf,tok=c.tok;stopRec();if(shouldCheck){if(hf)hfJudge(tok);else check()}else localLabel('Распознано · проверь ответ')}
function finishLocalManual(checkAfter=false){const c=localCapture;if(!c)return;if(c.vosk){finishVosk(c,checkAfter);return}c.finishing=true;c.checkAfter=!!(c.checkAfter||checkAfter);localLabel('Завершаю распознавание…');flushLocal(c);if(!c.busy&&!c.queue.length)finishLocalCapture(c)}


// Vosk browser streaming (small English acoustic model, Apache-2.0).
const VOSK_JS='https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js';
const VOSK_MODEL='https://fiddle-app.github.io/voice-models/vosk-model-small-en-us-0.15.tar.gz';
let voskModel=null,voskLoading=null;
let voskScriptPromise=null;
function loadVoskScript(){
 if(window.Vosk?.Model)return Promise.resolve();
 if(voskScriptPromise)return voskScriptPromise;
 voskScriptPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=VOSK_JS;s.async=true;let done=false;const finish=e=>{if(done)return;done=true;clearTimeout(timer);if(e){s.remove();reject(e)}else resolve()};const timer=setTimeout(()=>finish(Error('Загрузка библиотеки Vosk не завершилась')),30000);s.onload=()=>window.Vosk?.Model?finish():finish(Error('Vosk недоступен'));s.onerror=()=>finish(Error('Не удалось загрузить Vosk'));document.head.appendChild(s)}).catch(e=>{voskScriptPromise=null;throw e});return voskScriptPromise
}
function voskStatus(text,percent){if(asrEngine()!=='vosk')return;asrStatus=text;asrPercent=percent;renderAsr()}
async function prepareVosk(){
 if(voskModel?.ready){voskStatus('Vosk готов · локальное распознавание',100);return true}if(voskLoading)return voskLoading;
 voskStatus('Vosk: загрузка модели (~40 МБ)…',0);
 voskLoading=(async()=>{await loadVoskScript();const cache=await caches.open('sf-model-runtime-v1');let r=await cache.match(VOSK_MODEL);
 if(!r){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),180000);
  try{r=await fetch(VOSK_MODEL,{signal:abort.signal,credentials:'omit'});if(!r.ok)throw Error('Модель Vosk: HTTP '+r.status);
   const length=Number(r.headers.get('Content-Length'))||41116628;
   if(r.body){const reader=r.body.getReader(),parts=[];let n=0,last=0;
    while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>65*1048576)throw Error('Неожиданный размер модели');parts.push(value);if(Date.now()-last>200){last=Date.now();voskStatus('Vosk: '+(n/1048576).toFixed(1)+' МБ загружено',Math.min(79,Math.round(n/length*79)))}}
    if(n<20*1048576)throw Error('Модель неполная');await cache.put(VOSK_MODEL,new Response(new Blob(parts,{type:'application/gzip'}),{headers:{'Content-Type':'application/gzip'}}));
   }else await cache.put(VOSK_MODEL,r.clone());
  }finally{clearTimeout(timer)}
 }
 voskStatus('Vosk: распаковка и запуск…',80);
 const url=new URL('./__models__/vosk-en-015.tar.gz',location.href).href;
 const m=new window.Vosk.Model(navigator.serviceWorker?.controller?url:VOSK_MODEL,-1);
 try{await new Promise((resolve,reject)=>{let done=false,timer;const end=e=>{if(done)return;done=true;clearTimeout(timer);e?reject(e):resolve()};timer=setTimeout(()=>end(Error('Vosk: запуск не завершился')),90000);m.on('load',e=>e.result?end():end(Error('Vosk: не удалось загрузить модель')));m.on('error',e=>end(Error(e.error||'Ошибка Vosk')));if(m.ready)end()});voskModel=m}
 catch(e){try{m.terminate()}catch(_){}throw e}
 voskStatus('Vosk готов · потоковое локальное распознавание',100);return true
 })().catch(e=>{voskModel=null;voskStatus('Vosk: '+String(e.message||e)+' · выбери браузерный движок',0);return false}).finally(()=>{voskLoading=null});
 return voskLoading;
}
function voskText(c){return [c.raw,c.partial].filter(Boolean).join(' ').trim()}
function showVosk(c,final=false){
 if(!validCapture(c))return;const text=voskText(c),input=$('#in');if(!input)return;
 c.shown=visibleSpeech(text);updateSpokenAnswer(c.shown);clearTimeout(c.commandTimer);
 const p=splitCommand(text);
 if(recognitionCommandAllowed(p.cmd,c.hf)){
  const execute=()=>{if(!validCapture(c)||voskText(c)!==text)return;updateSpokenAnswer(p.answer);const hf=c.hf,tok=c.tok;stopRec();dispatchRecognitionCommand(p.cmd,hf,tok)};
  if(final)execute();else if(p.cmd==='check')c.commandTimer=setTimeout(()=>{if(validCapture(c)&&voskText(c)===text)finishVosk(c,true)},220);
 }
}
function finishVosk(c,checkAfter){
 if(!validCapture(c))return;c.checkAfter=!!(c.checkAfter||checkAfter);if(c.finishing)return;c.finishing=true;clearTimeout(c.commandTimer);
 localLabel('Завершаю распознавание…');micVisual('processing');
 const complete=()=>{if(!validCapture(c))return;const text=voskText(c),p=splitCommand(text);updateSpokenAnswer(p.cmd?p.answer:visibleSpeech(text));if(recognitionCommandAllowed(p.cmd,c.hf)){const hf=c.hf,tok=c.tok;stopRec();dispatchRecognitionCommand(p.cmd,hf,tok)}else finishLocalCapture(c)};
 c.finishTimer=setTimeout(complete,1500);
 try{if(typeof c.vosk.retrieveFinalResult==='function')c.vosk.retrieveFinalResult()}catch(e){}
}
async function startVosk(tok,hf){
 if(!hf)cancelAudio();stopRec();const gen=++localGeneration;localStarting=true;beginMicTurn();localLabel('Vosk: подготовка…');
 const ok=await prepareVosk();if(gen!==localGeneration||hf&&(!S?.hf||S.tok!==tok))return;
 if(!ok){localStarting=false;endMicTurn();if(hf)hfPause();localLabel(asrStatus);return}
 let stream,ctx,recognizer;
 try{
  stream=await navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
  if(gen!==localGeneration){stream.getTracks().forEach(t=>t.stop());return}
  const AC=window.AudioContext||window.webkitAudioContext;ctx=new AC();await ctx.resume();
  if(gen!==localGeneration){stream.getTracks().forEach(t=>t.stop());ctx.close();return}
  recognizer=new voskModel.KaldiRecognizer(ctx.sampleRate);
  const source=ctx.createMediaStreamSource(stream),node=ctx.createScriptProcessor(4096,1,1),mute=ctx.createGain();mute.gain.value=0;
  const c={gen,tok,hf,stream,ctx,source,node,mute,vosk:recognizer,raw:speechBase(),partial:'',lastVoice:performance.now(),heard:false,finishing:false};localCapture=c;localStarting=false;
  recognizer.on('error',m=>{if(validCapture(c)){stopRec();if(hf)hfPause();localLabel('Vosk: '+String(m.error||'ошибка распознавания'))}});
  recognizer.on('partialresult',m=>{if(!validCapture(c))return;c.partial=String(m.result?.partial||'').trim();showVosk(c)});
  recognizer.on('result',m=>{if(!validCapture(c))return;const t=String(m.result?.text||'').trim();if(t)c.raw=[c.raw,t].filter(Boolean).join(' ');c.partial='';showVosk(c,true);if(validCapture(c)&&c.finishing)finishLocalCapture(c)});
  node.onaudioprocess=e=>{if(!validCapture(c)||c.finishing)return;const data=e.inputBuffer.getChannelData(0);let sum=0;for(let i=0;i<data.length;i++)sum+=data[i]*data[i];const rms=Math.sqrt(sum/data.length),now=performance.now(),loud=rms>.012;if(loud){c.heard=true;c.lastVoice=now}if(now-meterAt>80){meterAt=now;micVisual(loud?'speech':'listening',Math.min(1,rms*8))}
   try{recognizer.acceptWaveform(e.inputBuffer)}catch(err){stopRec();if(hf)hfPause();localLabel('Vosk: '+String(err.message||err));return}
   if(hf&&pauseEnabled()&&c.heard&&!loud&&now-c.lastVoice>=voicePrefs.pause*1000&&voskText(c))finishVosk(c,true)
  };
  source.connect(node);node.connect(mute);mute.connect(ctx.destination);ron=true;$('#mic')?.classList.add('rec');$('#mic').onclick=restartSpeech;micVisual('listening',0);localLabel(hf?speechHint():'Говори — текст появляется на лету');
 }catch(e){try{recognizer?.remove();stream?.getTracks().forEach(t=>t.stop());ctx?.close()}catch(err){}if(gen!==localGeneration)return;stopRec();if(hf)hfPause();localLabel('Vosk: '+String(e.message||e))}
}

// Portable binary audio package: length-prefixed JSON manifest, then WAV files.

// Russian prompts use independent cache keys, so older Kokoro packs remain valid.
const RU_MODEL='supertonic-3-ru-feb60dc-v1';
const SILERO='silero-v5_6-ru-v1';
let useSilero=localStorage.getItem('sf-ru-provider')===SILERO;
function russianControls(){
 return `<label class="fld">Озвучка русских заданий<select id="ruProvider" onchange="selectRussian(this.value)">
 <option value="supertonic">Supertonic 3 · в браузере</option>
 <option value="silero" ${useSilero?'selected':''}>Silero V5.6 · пакет с ПК</option></select></label>
 <div id="sileroHelp" ${useSilero?'':'hidden'}>
 <p class="mk">Silero Team · <a href="https://github.com/snakers4/silero-models/blob/master/LICENSE" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>. Только для личной некоммерческой практики. Мужской голос — Айдар, женский — Бая. Без записи прозвучит системный голос.</p>
 <div class="row"><button class="btn g" onclick="previewSilero('male')">▶ Айдар</button><button class="btn g" onclick="previewSilero('female')">▶ Бая</button></div>
 <div class="mk" role="status" id="sileroPreview">Для прослушивания импортируй пакет .sfaudio ниже.</div>
 <p class="mk">1. На ПК скачай генератор. Он содержит тексты заданий, включая твои собственные. Не публикуй файл.</p>
 <button class="btn g" onclick="downloadSilero(10)">Проба · до 10 фраз</button>
 <button class="btn" onclick="downloadSilero()">Скачать генератор недостающих фраз</button>
 <p class="mk">2. В Windows установи Python 3.11 и открой терминал в папке скачивания. Выполни по очереди (укажи имя скачанного файла).</p>
 <code style="overflow-wrap:anywhere;user-select:text">py -3.11 -m pip install torch numpy omegaconf<br>py -3.11 SpeakSkill-Silero.py</code>
 <p class="mk">3. Подтверди запуск клавишей Y и Enter. При первом запуске загрузится модель. Перенеси файлы .sfaudio из новой папки SpeakSkill-Silero на телефон, выбери Silero и нажми «Импорт». Для проверки включи задания на русском.</p>
 </div>`
}
async function previewSilero(voice){
 const label=$('#sileroPreview');
 cancelAudio();const epoch=audioEpoch;
 try{
  await loadClipIndex();
  const key=[...clipIndex].find(k=>{const [id,v]=JSON.parse(k);return id===SILERO&&v===voice});
  const blob=key&&await diskGet(key);
  if(epoch!==audioEpoch||!label.isConnected||!useSilero)return;
  if(!blob){label.textContent='Для этого голоса пока нет записей. Импортируй пакет Silero.';return}
  label.textContent=JSON.parse(key)[3];
  const url=URL.createObjectURL(blob),a=new Audio(url);
  currentAudio=a;a.playbackRate=config.rate;
  a.onended=()=>{URL.revokeObjectURL(url);if(currentAudio===a)currentAudio=null};
  a.onerror=a.onended;
  await a.play()
 }catch(e){if(epoch===audioEpoch){cancelAudio();label.textContent='Не удалось прослушать запись.'}}
}
function selectRussian(v){
 if(packBusy){renderPack();return}
 cancelAudio();useSilero=v==='silero';
 localStorage.setItem('sf-ru-provider',useSilero?SILERO:RU_MODEL);
 setPackScope('ru');renderPack();refreshTaskAudio()
}
async function downloadSilero(limit){
 if(packBusy)return;
 try{
  const keys=[...packEntries('ru').keys()];
  await loadClipIndex(true);
  if(!useSilero)return;
  const missing=keys.filter(k=>!clipIndex.has(k)).slice(0,limit);
  if(!missing.length)return packStatus('Все записи Silero уже есть');
  const response=await fetch('./silero.py?v=3.0.24');
  const template=await response.text();
  if(!response.ok||!template.includes('__SPEAKSKILL_KEYS__'))throw Error('Генератор недоступен. Обнови приложение');
  const bytes=new TextEncoder().encode(JSON.stringify(missing));
  let raw='';
  for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
  const file=new Blob([template.replace('__SPEAKSKILL_KEYS__',btoa(raw))],{type:'application/octet-stream'});
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='SpeakSkill-Silero.py';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  packStatus('Silero · заданий в генераторе — '+missing.length)
 }catch(e){packStatus('Silero · '+e.message)}
}
let ruWorker=null,ruJob=null,ruSerial=0;
function ruClipKey(t,v,rate=config.rate){return JSON.stringify([useSilero?SILERO:RU_MODEL,v,useSilero?1:rate,t.trim()])}
function closeRuWorker(error){
 const job=ruJob;ruJob=null;if(job){clearTimeout(job.timer);job.reject(error||Error('Russian generation stopped'))}
 ruWorker?.terminate();ruWorker=null;
}
function synthesizeRussian(t,v,rate){
 if(ruJob)return Promise.reject(Error('Russian model is already busy'));
 return new Promise((resolve,reject)=>{
  try{
   if(!ruWorker){
    const w=new Worker(new URL('./ru-tts-worker.js?v=3.0.24',location.href),{type:'module'});ruWorker=w;
    w.onerror=e=>closeRuWorker(Error(e.message||'Russian TTS worker failed'));
    w.onmessage=e=>{if(ruWorker!==w)return;const m=e.data;if(m.type==='progress'){if(packBusy)packStatus(m.message+' · '+packReady+'/'+packTotal);return}
     const j=ruJob;if(!j||m.id!==j.id)return;clearTimeout(j.timer);ruJob=null;
     if(m.error)j.reject(Error(m.error));else if(m.blob instanceof Blob&&m.blob.size>44)j.resolve(m.blob);else j.reject(Error('Empty Russian WAV'));
    };
   }
   const id=++ruSerial;ruJob={id,resolve,reject,timer:setTimeout(()=>closeRuWorker(Error('Russian model timed out (10 min)')),600000)};
   ruWorker.postMessage({id,text:t,voice:v,rate});
  }catch(e){if(ruJob)closeRuWorker(e);else reject(e)}
 });
}
async function getRussianClip(t,v,rate=config.rate){const k=ruClipKey(t,v,rate),cached=await diskGet(k);if(cached)return cached;const blob=await synthesizeRussian(t,v,rate);await diskPut(k,blob);return blob}
function russianPackAllowed(){try{return localStorage.getItem('sf-ru-terms-feb60dc')==='1'}catch(_){return false}}
function acceptRussianModel(){if(russianPackAllowed())return true;const accepted=confirm('Русский Supertonic 3: около 400 МБ, локальная генерация. Модель предоставляется по Open RAIL-M с ограничениями использования. Ознакомься с лицензией по ссылке в настройках. Продолжить загрузку?');if(accepted)try{localStorage.setItem('sf-ru-terms-feb60dc','1')}catch(_){}return accepted}

const PACK_MAGIC='SFAUDIO1';let packRun=0,packBusy=false,packMessage='Проверяю кеш…',packReady=0,packTotal=0,packBytes=0,packScan=0;
let packScope='en';try{const p=localStorage.getItem('sf-audio-pack-scope');if(['all','en','ru'].includes(p))packScope=p}catch(_){}
function setPackScope(v){if(packBusy||!['all','en','ru'].includes(v))return;packScope=v;try{localStorage.setItem('sf-audio-pack-scope',v)}catch(_){}scanPack()}
function packEntries(scope=packScope){
 const result=new Map(),cards=courseCards().filter(c=>Lx(c)),rate=config.rate;
 for(const c of cards){const v=cardVoice(c);
  if(scope!=='ru'){for(const t of [...new Set([answerText(c),...(promptLanguage==='ru'?[]:[taskPrompt(c)])])])result.set(clipKey(t,v,rate),{t,v,rate,lang:'en'})}
  if(scope!=='en'){const t=ruPrompt(c);result.set(ruClipKey(t,v,rate),{t,v,rate,lang:'ru'})}
 }
 if(scope!=='ru'){for(const v of new Set(cards.map(cardVoice)))for(const t of FEEDBACK)result.set(clipKey(t,v,rate),{t,v,rate,lang:'en'})}
 return result
}
function renderPack(){
 const provider=$('#ruProvider');
 if(provider){
  provider.value=useSilero?'silero':'supertonic';provider.disabled=packBusy;
  $('#sileroHelp').hidden=!useSilero;$('#supertonicHelp').hidden=useSilero;
  $('#generateSelected').hidden=useSilero&&packScope==='ru';
  $('#generateSelected').textContent=useSilero?'Сгенерировать английские записи':'Сгенерировать выбранное';
 }
 const choice=$('#packScope');if(choice){choice.disabled=packBusy;choice.value=packScope}const el=$('#packStatus'),bar=$('#packProgress');if(el)el.textContent=packMessage;if(bar)bar.value=packTotal?100*packReady/packTotal:0;const s=$('#summary-packs');if(s)s.textContent=packTotal?packReady+' / '+packTotal+' аудиофайлов':'Подготовка и перенос аудио';for(const id of ['packExportBtn','packImportBtn']){const btn=$('#'+id);if(btn)btn.disabled=packBusy}renderPackExport()}
function packStatus(s){packMessage=s;renderPack()}
// Exact keys for storage and duplicate checks. Playback can reuse matching speech
// in another voice or speed, but never another language or different wording.
const clipIndex=new Set(),speechIndex=new Map();
let indexReady=false,indexJob=null,allowRecordedVariants=localStorage.getItem('sf-variants')!=='0',lastImport='';
function speechId(parts){return JSON.stringify([parts[0],parts[3].trim().toLowerCase().replace(/\s+/g,' ')])}
function indexClip(key){
 if(clipIndex.has(key))return;
 let parts;try{parts=JSON.parse(key)}catch{return}
 if(!Array.isArray(parts)||parts.length!==4||typeof parts[3]!=='string'||!['kokoro-82m-q8-v1',RU_MODEL,SILERO].includes(parts[0]))return;
 clipIndex.add(key);const id=speechId(parts);if(!speechIndex.has(id))speechIndex.set(id,[]);speechIndex.get(id).push(key)
}
async function loadClipIndex(force=false){
 if(indexJob){await indexJob;if(!force)return}
 if(indexReady&&!force)return;
 indexJob=(async()=>{
  const cache=await caches.open(CLIPS),requests=await cache.keys();
  clipIndex.clear();speechIndex.clear();
  for(const req of requests){try{const chunk=new URL(req.url).pathname.split('/__tts_cache__/')[1];if(chunk)indexClip(decodeURIComponent(chunk))}catch{}}
  indexReady=true
 })();try{await indexJob}finally{indexJob=null}
}
function matchClip(k){
 if(clipIndex.has(k))return k;
 const parts=JSON.parse(k),candidates=speechIndex.get(speechId(parts))||[];
 const same=candidates.find(key=>{const a=JSON.parse(key);return a[1]===parts[1]&&a[2]===parts[2]});
 if(same||!allowRecordedVariants)return same;
 return candidates.find(key=>JSON.parse(key)[1]===parts[1])||candidates.find(key=>JSON.parse(key)[2]===parts[2])||candidates[0]
}
async function compatibleAudioKey(k){await loadClipIndex();return matchClip(k)}
function variantPref(on){allowRecordedVariants=on;localStorage.setItem('sf-variants',on?'1':'0');memoryClips.clear();clearPreloads();refreshTaskAudio();scanPack()}
async function refreshTaskAudio(){
 const el=$('#taskAudio');if(!el||!S?.q.length)return;
 const c=cur(),v=cardVoice(c),prompt=promptLanguage==='ru'?ruClipKey(taskPrompt(c),v):clipKey(taskPrompt(c),v),answer=clipKey(answerText(c),v);
 try{await loadClipIndex();if(el!==$('#taskAudio'))return;
 const label=k=>clipIndex.has(k)?'готово':matchClip(k)?'есть вариант':'нет записи';
 el.textContent='Аудио · задание — '+label(prompt)+' · ответ — '+label(answer)
 }catch{el.textContent='Аудиотека недоступна'}
}
function showLibrary(){
 const el=$('#packLibrary');if(!el)return;
 const en=[...clipIndex].filter(k=>JSON.parse(k)[0]==='kokoro-82m-q8-v1').length;
 el.textContent=(lastImport?lastImport+' · ':'')+'На устройстве '+clipIndex.size+' записей (EN '+en+', RU '+(clipIndex.size-en)+') · '+speechIndex.size+' уникальных фраз'
}
async function scanPack(){
 if(packBusy||!$('#packStatus'))return;const scan=++packScan,entries=packEntries();
 try{await loadClipIndex(true);if(scan!==packScan||packBusy)return;
  let exact=0,available=0;for(const k of entries.keys()){if(clipIndex.has(k))exact++;if(matchClip(k))available++}
  packReady=available;packTotal=entries.size;showLibrary();refreshTaskAudio();
  packStatus('Для выбранного режима · '+available+' / '+packTotal+' готово · '+(available-exact)+' вариантов · осталось '+(packTotal-available))
 }catch(e){if(scan===packScan)packStatus('Кеш недоступен: '+e.message)}
}
async function generateEnglishPack(){if(packBusy)return;setPackScope('en');if(config.engine!=='kokoro'){config.engine='kokoro';const el=$('#engine');if(el)el.value='kokoro';storeAudio();refreshEngineLabels()}return generatePack()}
async function generatePack(){
 if(packBusy)return;
 if(useSilero&&packScope==='ru')return downloadSilero();
 const scope=useSilero?'en':packScope;
 if(scope!=='ru'&&config.engine!=='kokoro'){packStatus('Для английского выбери Kokoro; либо выбери только русский');return}
 
 const run=++packRun;packScan++;packBusy=true;packExportPlan=null;const entries=[...packEntries(scope)],en=entries.filter(([,x])=>x.lang==='en'),ru=entries.filter(([,x])=>x.lang==='ru');packReady=0;packTotal=entries.length;const start=Date.now();packStatus('Подготовка аудио…');let cursor=0,error=null;
 const update=(label)=>{if(run!==packRun)return;const elapsed=(Date.now()-start)/1000,eta=packReady?Math.ceil(elapsed*(packTotal-packReady)/packReady):null;packStatus(label+' · '+packReady+'/'+packTotal+' · '+(packTotal?Math.floor(100*packReady/packTotal):100)+'%'+(eta===null?'':' · осталось ~'+Math.floor(eta/60)+' мин '+eta%60+' с'))};
 try{
  await loadClipIndex(true);
  if(run!==packRun)return;
  if(entries.every(([k])=>matchClip(k))){packReady=packTotal;packStatus('Все выбранные записи уже есть · '+packTotal+' / '+packTotal);return}
  if(ru.some(([k])=>!matchClip(k))&&!acceptRussianModel()){packStatus('Генерация отменена');return}
  await navigator.storage?.persist?.();
  const work=async()=>{while(run===packRun&&!error){const i=cursor++;if(i>=en.length)return;const [k,{t,v}]=en[i];try{if(!await diskGet(k)){const blob=await getClip(t,v,75);await diskPut(k,blob)}packReady++;update('Kokoro')}catch(e){error=e}}};
  await Promise.all(Array.from({length:Math.min(ttsThreads(),en.length)},work));
  if(error)throw error;
  // Release idle Kokoro workers before loading the large Russian model.
  if(ru.length&&run===packRun){for(const slot of [...ttsPool])if(!slot.job){slot.worker.terminate();ttsPool.delete(slot)}poolWarm=false;}
  for(const [k,{t,v,rate}] of ru){if(run!==packRun)break;update('Supertonic RU');if(!await diskGet(k))await getRussianClip(t,v,rate);packReady++;update('Supertonic RU')}
  if(run===packRun)packStatus('Аудиопакет готов ✓ · '+packReady+'/'+packTotal+' · 100%');else packStatus('Остановлено · сохранено '+packReady+'/'+packTotal)
 }catch(e){packStatus(run!==packRun?'Остановлено · сохранено '+packReady+'/'+packTotal:'Ошибка: '+String(e.message||e))}
 finally{closeRuWorker();packBusy=false;renderPack();renderTtsPool();showLibrary();refreshTaskAudio()}
}
function cancelPack(){packRun++;if(ruWorker)closeRuWorker(Error('Отменено'));packStatus('Остановка · готовые записи сохранены')}
const PACK_PART_BYTES=128*1048576,PACK_HEADER_BYTES=4*1048576,PACK_MAX_ITEMS=20000;
let packExportPlan=null;
const packEncoder=new TextEncoder(),packDecoder=new TextDecoder();
function validPackItem(x){
 if(!x||typeof x.k!=='string')return false;
 let k;try{k=JSON.parse(x.k)}catch(e){return false}
 if(!Array.isArray(k)||k.length!==4||(k[0]===SILERO&&k[2]!==1)||!['kokoro-82m-q8-v1',RU_MODEL,SILERO].includes(k[0])||!['male','female'].includes(k[1])||![0.75,0.9,1].includes(k[2])||typeof k[3]!=='string'||k[3].length>2000||!Number.isSafeInteger(x.n)||x.n<44||x.n>10*1048576)return false;
 return true
}
function packHeader(items){
 if(!items.length||items.length>PACK_MAX_ITEMS)throw Error('Слишком много записей в одном файле');
 const header=packEncoder.encode(JSON.stringify({version:1,items:items.map(({k,n})=>({k,n}))}));
 if(header.length>PACK_HEADER_BYTES)throw Error('Слишком большой заголовок пакета');
 const prefix=new Uint8Array(12);prefix.set(packEncoder.encode(PACK_MAGIC));new DataView(prefix.buffer).setUint32(8,header.length,true);
 return {prefix,header,bytes:12+header.length+items.reduce((sum,x)=>sum+x.n,0)}
}
// Each part is a complete, independently importable v1 package. Bound the total
// container size, not just PCM data, so Blob downloads remain modest on mobile.
function partitionPackItems(items,budget=PACK_PART_BYTES){
 const empty=packEncoder.encode(JSON.stringify({version:1,items:[]})).length,groups=[];
 let group=[],head=empty,bytes=0;
 const flush=()=>{if(group.length){groups.push({items:group,bytes:12+head+bytes});group=[];head=empty;bytes=0}};
 for(const x of items){
  if(!validPackItem(x))throw Error('Неподдерживаемая запись в кеше');
  const entry=packEncoder.encode(JSON.stringify({k:x.k,n:x.n})).length,extra=entry+(group.length?1:0);
  if(group.length&&(group.length>=PACK_MAX_ITEMS||head+extra>PACK_HEADER_BYTES||12+head+extra+bytes+x.n>budget))flush();
  const added=entry+(group.length?1:0);
  if(12+head+added+bytes+x.n>budget||head+added>PACK_HEADER_BYTES)throw Error('Запись слишком большая для части пакета');
  group.push(x);head+=added;bytes+=x.n
 }
 flush();return groups
}
function packTransferProgress(label,start,done,total){
 const pct=total?Math.floor(done/total*100):0,elapsed=(Date.now()-start)/1000,eta=done>0?Math.ceil(elapsed*(total-done)/done):null;
 packStatus(label+' · '+done+'/'+total+' · '+pct+'%'+(eta===null||eta<=0?'':' · осталось ~'+Math.floor(eta/60)+' мин '+eta%60+' с'))
}
function checkPackRun(run){if(run!==packRun)throw Error('Отменено')}
function packMb(n){return (n/1048576).toFixed(1)+' МБ'}
function renderPackExport(){
 const el=$('#packExportResult');if(!el)return;
 const p=packExportPlan;
 if(!p){el.hidden=true;el.innerHTML='';el.dataset.key='';return}
 el.hidden=false;const key=[p.id,packBusy,p.singleSaved,[...p.saved].join(','),p.link?.url||''].join('|');if(el.dataset.key===key)return;el.dataset.key=key;
 const disabled=packBusy?'disabled':'',plural=p.groups.length>1;
 el.innerHTML='<div class="mk">Всего '+p.items.length+' записей · '+packMb(p.bytes)+'</div>'+
  (p.invalid?'<div class="mk">Не включено повреждённых или неподдерживаемых записей: '+p.invalid+'. Они остались в кеше.</div>':'')+
  (plural&&p.canSingle&&typeof window.showSaveFilePicker==='function'?'<button class="btn" '+disabled+' onclick="saveWholePack()">'+(p.singleSaved?'Сохранить одним файлом ещё раз':'Сохранить одним файлом')+'</button>':'')+
  (plural?'<div class="mk">Или скачай все части по очереди. Каждая часть импортируется самостоятельно.</div>':'')+
  '<div class="pack-part-list">'+p.groups.map((g,i)=>'<button class="btn g" '+disabled+' onclick="savePackPart('+i+')">'+(p.saved.has(i)?'✓ ':'')+(plural?'Часть '+(i+1)+' из '+p.groups.length:'Скачать файл')+' · '+packMb(g.bytes)+'</button>').join('')+'</div>'+
  (plural?'<div class="mk">Запущено скачиваний: '+p.saved.size+' / '+p.groups.length+'</div>':'')+
  (p.link?'<a class="btn g pack-download-retry" href="'+esc(p.link.url)+'" download="'+esc(p.link.name)+'">Если скачивание не началось — скачать вручную</a>':'')
}
async function exportPack(){
 if(packBusy)return;const run=++packRun,start=Date.now();packScan++;packBusy=true;packExportPlan=null;packReady=0;packTotal=0;packStatus('Проверяю размер аудиозаписей…');
 try{
  const c=await caches.open(CLIPS),requests=await c.keys(),items=[];let invalid=0;packTotal=requests.length;
  for(let i=0;i<requests.length;i++){
   checkPackRun(run);const req=requests[i],path=new URL(req.url).pathname,marker='/__tts_cache__/';
   if(path.includes(marker)){
    const k=decodeURIComponent(path.split(marker)[1]||''),r=await c.match(req);
    if(k&&r){
     // Keep personal Silero audio out of the general export.
     if(k.startsWith('["'+SILERO+'"'))continue;
     // Read one Blob at a time; retain only metadata, never all audio in memory.
     const b=await r.blob();const item={k,n:b.size,req};
     if(validPackItem(item)){const sig=new Uint8Array(await b.slice(0,12).arrayBuffer());if(packDecoder.decode(sig.slice(0,4))==='RIFF'&&packDecoder.decode(sig.slice(8,12))==='WAVE')items.push(item);else invalid++}else invalid++
    }
   }
   packReady=i+1;if(i%20===0||i===requests.length-1)packTransferProgress('Проверяю кеш',start,packReady,packTotal)
  }
  checkPackRun(run);if(!items.length)throw Error(invalid?'Нет готовых записей в поддерживаемом формате; кеш не изменён':'Нет готового аудио');
  const groups=partitionPackItems(items);let singleBytes=null;try{singleBytes=packHeader(items).bytes}catch(e){}
  const stem='SpeakSkill-audio-'+new Date().toISOString().slice(0,19).replace(/:/g,'-');
  packExportPlan={id:run,items,groups,invalid,bytes:singleBytes??groups.reduce((s,g)=>s+g.bytes,0),canSingle:singleBytes!==null,stem,saved:new Set(),singleSaved:false};
  packReady=packTotal=items.length;
  packStatus('Пакет подготовлен · '+packMb(packExportPlan.bytes)+' · выбери способ сохранения')
 }catch(e){packStatus(run!==packRun?'Экспорт отменён · записи сохранены':'Экспорт: '+e.message)}
 finally{packBusy=false;renderPack()}
}
async function readPackClip(cache,item){
 const r=await cache.match(item.req||clipURL(item.k));if(!r)throw Error('Кеш изменился. Подготовь экспорт заново');
 const b=await r.blob();if(b.size!==item.n)throw Error('Размер записи изменился. Подготовь экспорт заново');return b
}
async function writePackItems(items,write,run,label){
 const start=Date.now(),{prefix,header,bytes}=packHeader(items),cache=await caches.open(CLIPS);packReady=0;packTotal=items.length;packTransferProgress(label,start,0,packTotal);
 checkPackRun(run);await write(prefix);await write(header);
 for(const item of items){checkPackRun(run);const blob=await readPackClip(cache,item);checkPackRun(run);await write(blob);packReady++;if(packReady%10===0||packReady===packTotal)packTransferProgress(label,start,packReady,packTotal)}
 checkPackRun(run);return bytes
}
async function saveWholePack(){
 const p=packExportPlan;if(!p||!p.canSingle||packBusy||typeof window.showSaveFilePicker!=='function')return;
 const run=++packRun;packScan++;packBusy=true;packStatus('Выбери место сохранения…');let writer;
 try{
  // Picker must run directly on the click; writing starts only after selection.
  const handle=await window.showSaveFilePicker({suggestedName:p.stem+'.sfaudio',types:[{description:'Аудиопакет SpeakSkill',accept:{'application/octet-stream':['.sfaudio']}}]});
  checkPackRun(run);writer=await handle.createWritable();
  const bytes=await writePackItems(p.items,b=>writer.write(b),run,'Сохраняю аудиопакет');
  checkPackRun(run);await writer.close();writer=null;p.singleSaved=true;
  packStatus('Экспорт завершён ✓ · '+p.items.length+' аудиофайлов · '+packMb(bytes))
 }catch(e){if(writer)try{await writer.abort()}catch(_){}packStatus(run!==packRun||e.name==='AbortError'?'Сохранение отменено · записи остались в кеше':'Не удалось сохранить одним файлом: '+e.message+' · попробуй скачать части')}
 finally{packBusy=false;renderPack()}
}
async function savePackPart(index){
 const p=packExportPlan,g=p?.groups[index];if(!g||packBusy)return;
 const run=++packRun;packScan++;packBusy=true;packStatus('Подготавливаю файл…');let url=null;
 try{
  const blobs=[],bytes=await writePackItems(g.items,b=>{blobs.push(b)},run,'Подготавливаю '+(index+1)+'/'+p.groups.length);
  checkPackRun(run);const file=new Blob(blobs,{type:'application/octet-stream'});if(file.size!==bytes)throw Error('Размер файла не совпадает');
  const suffix=p.groups.length>1?'-part-'+String(index+1).padStart(3,'0')+'-of-'+String(p.groups.length).padStart(3,'0'):'';
  url=URL.createObjectURL(file);const a=document.createElement('a');a.href=url;a.download=p.stem+suffix+'.sfaudio';document.body.appendChild(a);try{a.click()}finally{a.remove()}
  const downloadUrl=url;p.link={url:downloadUrl,name:a.download};setTimeout(()=>{URL.revokeObjectURL(downloadUrl);if(p.link?.url===downloadUrl){p.link=null;if(packExportPlan===p)renderPackExport()}},120000);url=null;p.saved.add(index);
  packStatus('Скачивание запущено · '+packMb(bytes)+(p.groups.length>1?' · часть '+(index+1)+' из '+p.groups.length:''))
 }catch(e){if(url)URL.revokeObjectURL(url);packStatus(run!==packRun?'Экспорт отменён · записи сохранены':'Экспорт: '+e.message)}
 finally{packBusy=false;renderPack()}
}
async function readPackManifest(file){
 if(!Number.isSafeInteger(file.size)||file.size<12)throw Error('Недопустимый размер пакета');
 const prefix=await file.slice(0,12).arrayBuffer();if(packDecoder.decode(prefix.slice(0,8))!==PACK_MAGIC)throw Error('Это не пакет SpeakSkill');
 const n=new DataView(prefix).getUint32(8,true);if(n>PACK_HEADER_BYTES||12+n>file.size)throw Error('Повреждён заголовок');
 const h=JSON.parse(await file.slice(12,12+n).text());if(h.version!==1||!Array.isArray(h.items)||!h.items.length||h.items.length>PACK_MAX_ITEMS)throw Error('Неподдерживаемый пакет');
 let offset=12+n;
 for(const x of h.items){if(!validPackItem(x)||offset+x.n>file.size)throw Error('Повреждён аудиофайл');offset+=x.n}
 if(offset!==file.size)throw Error('Размер пакета не совпадает');
 return {file,items:h.items,offset:12+n}
}
async function isCachedWav(response){
 try{const blob=await response.blob();if(blob.size<44)return false;const h=new Uint8Array(await blob.slice(0,12).arrayBuffer());return packDecoder.decode(h.slice(0,4))==='RIFF'&&packDecoder.decode(h.slice(8,12))==='WAVE'}catch{return false}
}
async function importPack(files){
 if(!files||packBusy)return;
 // Copy the FileList before resetting the input. Accept legacy single-File calls.
 const selected=typeof files.slice==='function'&&typeof files.size==='number'?[files]:Array.from(files);if(!selected.length)return;
 let added=0,duplicates=0,complete=false;const run=++packRun,start=Date.now();packScan++;packBusy=true;packExportPlan=null;packReady=0;packTotal=0;packStatus('Проверяю пакеты · '+selected.length+' файлов…');
 try{
  // Validate all selected manifests before changing the cache; then stream slices
  // one by one, without allocating a multi-gigabyte buffer.
  const cache=await caches.open(CLIPS);lastImport='';
  const manifests=[];for(const file of selected){checkPackRun(run);manifests.push(await readPackManifest(file))}
  packTotal=manifests.reduce((sum,m)=>sum+m.items.length,0);packTransferProgress('Импорт аудио',start,0,packTotal);
  for(let i=0;i<manifests.length;i++){
   const {file,items}=manifests[i];let offset=manifests[i].offset;
   for(const x of items){
    checkPackRun(run);const existing=await cache.match(clipURL(x.k));
    if(existing&&await isCachedWav(existing)){duplicates++;offset+=x.n;packReady++;if(packReady%20===0)packTransferProgress('Проверяю повторы',start,packReady,packTotal);continue}
    const b=file.slice(offset,offset+x.n,'audio/wav'),sig=new Uint8Array(await b.slice(0,12).arrayBuffer());
    if(packDecoder.decode(sig.slice(0,4))!=='RIFF'||packDecoder.decode(sig.slice(8,12))!=='WAVE')throw Error('Неверный WAV');
    checkPackRun(run);await diskPut(x.k,new Blob([await b.arrayBuffer()],{type:'audio/wav'}));added++;memoryClips.delete(x.k);offset+=x.n;packReady++;
    if(packReady%10===0||packReady===packTotal)packTransferProgress('Импорт '+(i+1)+'/'+manifests.length,start,packReady,packTotal)
   }
  }
  checkPackRun(run);lastImport=(!useSilero&&manifests.some(m=>m.items.some(x=>JSON.parse(x.k)[0]===SILERO))?'Для воспроизведения выбери Silero · ':'')+(added?'Импорт завершён ✓ · добавлено '+added:'Новых записей нет')+' · уже было '+duplicates;complete=true;packStatus(lastImport)
 }catch(e){packStatus((run!==packRun?'Импорт отменён':'Импорт: '+e.message)+' · добавлено '+added+' · уже было '+duplicates)}
 finally{packBusy=false;renderPack();if(complete)await scanPack();else showLibrary()}
}

