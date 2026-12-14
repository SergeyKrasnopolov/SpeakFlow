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
function getAsrWorker(){if(asrWorker)return asrWorker;asrWorker=new Worker(new URL('./asr-worker.js?v=3.0.2',location.href),{type:'module'});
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
 const input=$('#in');if(!input)return;if(input.value!==c.shown)c.raw=input.value;const all=[c.raw,t].filter(Boolean).join(' ');c.raw=all;c.shown=visibleSpeech(all);input.value=c.shown;const p=splitCommand(all);if(p.cmd&&(c.hf||p.cmd==='check')){input.value=p.answer;stopRec();if(c.hf)hfCommand(p.cmd,c.tok);else check();return}
 }).catch(e=>{if(validCapture(c)){if(c.hf)hfPause();else stopRec();localLabel('Whisper: '+String(e.message||e))}}).finally(()=>{c.busy=false;window.sfAsrBusy=false;if(validCapture(c)){if(c.queue.length){drainLocal(c);return}if(c.finishing){finishLocalCapture(c)}else localLabel(c.hf?speechHint():'Whisper · слушаю…')}pump()});
}
function flushLocal(c){if(c.frames.length&&c.speechMs>=180){const a=downsample(c.frames,c.ctx.sampleRate);c.lastSpeechMs=c.speechMs;if(c.queue.length<8)c.queue.push(a);else{const old=c.queue.pop(),combined=new Float32Array(old.length+a.length);combined.set(old);combined.set(a,old.length);c.queue.push(combined)}}c.frames=[];c.speechMs=0;c.quiet=0;c.started=false;drainLocal(c)}
async function startLocalRecognition(tok,hf){if(!hf)cancelAudio();stopRec();const gen=++localGeneration;localStarting=true;beginMicTurn();localLabel('Whisper: подготовка модели…');const ok=await prepareWhisper();if(gen!==localGeneration||hf&&(!S?.hf||S.tok!==tok))return;if(!ok){localStarting=false;endMicTurn();if(hf)hfPause();localLabel(asrStatus);return}
 let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});if(gen!==localGeneration){stream.getTracks().forEach(t=>t.stop());return}
 const AC=window.AudioContext||window.webkitAudioContext,ctx=new AC();await ctx.resume();if(gen!==localGeneration){stream.getTracks().forEach(t=>t.stop());ctx.close();return}
 const source=ctx.createMediaStreamSource(stream),node=ctx.createScriptProcessor(2048,1,1),mute=ctx.createGain();mute.gain.value=0;
 const c={gen,tok,hf,stream,ctx,source,node,mute,frames:[],pre:[],queue:[],started:false,speechMs:0,quiet:0,busy:false,finishing:false,lastSpeechMs:0,lastVoice:0,heard:false,raw:$('#in')?.value.trim()||'',shown:$('#in')?.value||''};localCapture=c;localStarting=false;
 node.onaudioprocess=e=>{if(!validCapture(c)||c.finishing)return;const f=new Float32Array(e.inputBuffer.getChannelData(0));let energy=0;for(const v of f)energy+=v*v;const ms=f.length/ctx.sampleRate*1000,rms=Math.sqrt(energy/f.length),loud=rms>0.012,now=performance.now();
 if(loud){c.heard=true;c.lastVoice=now}
 if(now-meterAt>80){meterAt=now;micVisual(loud?'speech':c.busy?'processing':'listening',Math.min(1,rms*8))}
 if(c.hf&&pauseEnabled()&&c.heard&&!loud&&now-c.lastVoice>=voicePrefs.pause*1000&&(c.started||c.busy||c.queue.length||$('#in')?.value.trim())){finishLocalManual(true);return}
 if(!c.started){c.pre.push(f);while(c.pre.length>6)c.pre.shift();if(!loud)return;c.started=true;c.frames=c.pre.slice();c.pre=[];c.speechMs=ms;c.quiet=0}else{c.frames.push(f);if(loud){c.speechMs+=ms;c.quiet=0}else c.quiet+=ms}
 if(c.quiet>=380||c.frames.length*ms>=12000)flushLocal(c)};
 source.connect(node);node.connect(mute);mute.connect(ctx.destination);ron=true;$('#mic')?.classList.add('rec');if(hf)$('#mic').onclick=()=>finishLocalManual(true);micVisual('listening',0);localLabel(hf?speechHint():'Whisper · говори, нажми микрофон для завершения');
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
 c.shown=visibleSpeech(text);input.value=c.shown;clearTimeout(c.commandTimer);
 const p=splitCommand(text);
 if(p.cmd&&(c.hf||p.cmd==='check')){
  const execute=()=>{if(!validCapture(c)||voskText(c)!==text)return;input.value=p.answer;const hf=c.hf,tok=c.tok;stopRec();if(hf)hfCommand(p.cmd,tok);else check()};
  if(final)execute();else if(p.cmd==='check')c.commandTimer=setTimeout(()=>{if(validCapture(c)&&voskText(c)===text)finishVosk(c,true)},220);
 }
}
function finishVosk(c,checkAfter){
 if(!validCapture(c))return;c.checkAfter=!!(c.checkAfter||checkAfter);if(c.finishing)return;c.finishing=true;clearTimeout(c.commandTimer);
 localLabel('Завершаю распознавание…');micVisual('processing');
 const complete=()=>{if(!validCapture(c))return;const text=voskText(c),p=splitCommand(text);$('#in').value=p.cmd?p.answer:visibleSpeech(text);finishLocalCapture(c)};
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
  const c={gen,tok,hf,stream,ctx,source,node,mute,vosk:recognizer,raw:$('#in')?.value.trim()||'',partial:'',lastVoice:performance.now(),heard:false,finishing:false};localCapture=c;localStarting=false;
  recognizer.on('error',m=>{if(validCapture(c)){stopRec();if(hf)hfPause();localLabel('Vosk: '+String(m.error||'ошибка распознавания'))}});
  recognizer.on('partialresult',m=>{if(!validCapture(c))return;c.partial=String(m.result?.partial||'').trim();showVosk(c)});
  recognizer.on('result',m=>{if(!validCapture(c))return;const t=String(m.result?.text||'').trim();if(t)c.raw=[c.raw,t].filter(Boolean).join(' ');c.partial='';showVosk(c,true);if(validCapture(c)&&c.finishing)finishLocalCapture(c)});
  node.onaudioprocess=e=>{if(!validCapture(c)||c.finishing)return;const data=e.inputBuffer.getChannelData(0);let sum=0;for(let i=0;i<data.length;i++)sum+=data[i]*data[i];const rms=Math.sqrt(sum/data.length),now=performance.now(),loud=rms>.012;if(loud){c.heard=true;c.lastVoice=now}if(now-meterAt>80){meterAt=now;micVisual(loud?'speech':'listening',Math.min(1,rms*8))}
   try{recognizer.acceptWaveform(e.inputBuffer)}catch(err){stopRec();if(hf)hfPause();localLabel('Vosk: '+String(err.message||err));return}
   if(hf&&pauseEnabled()&&c.heard&&!loud&&now-c.lastVoice>=voicePrefs.pause*1000&&voskText(c))finishVosk(c,true)
  };
  source.connect(node);node.connect(mute);mute.connect(ctx.destination);ron=true;$('#mic')?.classList.add('rec');if(hf)$('#mic').onclick=()=>finishVosk(c,true);micVisual('listening',0);localLabel(hf?speechHint():'Говори — текст появляется на лету');
 }catch(e){try{recognizer?.remove();stream?.getTracks().forEach(t=>t.stop());ctx?.close()}catch(err){}if(gen!==localGeneration)return;stopRec();if(hf)hfPause();localLabel('Vosk: '+String(e.message||e))}
}

// Portable binary audio package: length-prefixed JSON manifest, then WAV files.
const PACK_MAGIC='SFAUDIO1';let packRun=0,packBusy=false,packMessage='Проверяю кеш…',packReady=0,packTotal=0,packBytes=0,packScan=0;
function packEntries(){const result=new Map();const cards=D.cards.filter(c=>Lx(c));for(const c of cards){const v=cardVoice(c);for(const t of cardClips(c))result.set(clipKey(t,v),{t,v});}const voices=new Set(cards.map(cardVoice));for(const v of voices)for(const t of FEEDBACK)result.set(clipKey(t,v),{t,v});return result}
function renderPack(){const el=$('#packStatus'),bar=$('#packProgress');if(el)el.textContent=packMessage;if(bar)bar.value=packTotal?100*packReady/packTotal:0;const s=$('#summary-packs');if(s)s.textContent=packTotal?packReady+' / '+packTotal+' аудиофайлов':'Подготовка и перенос аудио'}
function packStatus(s){packMessage=s;renderPack()}
async function scanPack(){if(packBusy||!$('#packStatus'))return;const scan=++packScan,entries=packEntries();let n=0,bytes=0;packTotal=entries.size;try{const c=await caches.open(CLIPS);for(const k of entries.keys()){const r=await c.match(clipURL(k));if(r){n++;const size=Number(r.headers.get('Content-Length'));if(size)bytes+=size}}if(scan!==packScan||packBusy)return;packReady=n;packBytes=bytes;packStatus('Готово '+n+' из '+packTotal+' аудиофайлов · '+D.cards.length+' карточек')}catch(e){if(scan===packScan)packStatus('Кеш недоступен: '+e.message)}}
async function generatePack(){
 if(packBusy)return;if(config.engine!=='kokoro'){packStatus('Выбери Kokoro в настройках');return}
 const run=++packRun;packScan++;packBusy=true;const entries=[...packEntries()];packReady=0;packTotal=entries.length;packStatus('Подготовка аудио…');let cursor=0,error=null;
 try{await navigator.storage?.persist?.();
 const work=async()=>{while(run===packRun&&!error){const i=cursor++;if(i>=entries.length)return;const [k,{t,v}]=entries[i];try{const old=await diskGet(k);if(!old){const b=await getClip(t,v,75);await diskPut(k,b)}packReady++;if(run===packRun)packStatus('Готово '+packReady+'/'+packTotal+' · потоки '+[...ttsPool].filter(s=>s.job).length+'/'+ttsThreads())}catch(e){error=e}}};
 await Promise.all(Array.from({length:Math.min(ttsThreads(),entries.length)},work));
 if(error)throw error;if(run===packRun)packStatus('Аудиопакет готов ✓ · '+packReady+'/'+packTotal);else packStatus('Остановлено · сохранено '+packReady+'/'+packTotal)
 }catch(e){packStatus('Остановлено: '+String(e.message||e))}finally{packBusy=false;renderPack();renderTtsPool()}
}
function cancelPack(){packRun++;packStatus('Остановка после текущей записи…')}
async function exportPack(){if(packBusy)return;packBusy=true;try{const c=await caches.open(CLIPS),items=[],parts=[];let total=0;const requests=await c.keys();for(const req of requests){const path=new URL(req.url).pathname,k=decodeURIComponent(path.split('/__tts_cache__/')[1]||'');if(!k)continue;const r=await c.match(req);if(!r)continue;const b=await r.blob();if(!b.size)continue;items.push({k,n:b.size});parts.push(b);total+=b.size;if(total>512*1024*1024)throw Error('Пакет больше 512 МБ')}if(!items.length)throw Error('Нет готового аудио');const header=new TextEncoder().encode(JSON.stringify({version:1,items})),prefix=new Uint8Array(12);prefix.set(new TextEncoder().encode(PACK_MAGIC));new DataView(prefix.buffer).setUint32(8,header.length,true);const file=new Blob([prefix,header,...parts],{type:'application/octet-stream'}),url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='SpeakFlow-audio-'+new Date().toISOString().slice(0,10)+'.sfaudio';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);packStatus('Экспорт: '+items.length+' файлов · '+(file.size/1048576).toFixed(1)+' МБ')}catch(e){packStatus('Экспорт: '+e.message)}finally{packBusy=false}}
async function importPack(file){if(!file||packBusy)return;packBusy=true;try{if(file.size>513*1048576||file.size<12)throw Error('Недопустимый размер пакета');const prefix=await file.slice(0,12).arrayBuffer();if(new TextDecoder().decode(prefix.slice(0,8))!==PACK_MAGIC)throw Error('Это не пакет SpeakFlow');const n=new DataView(prefix).getUint32(8,true);if(n>4*1048576||12+n>file.size)throw Error('Повреждён заголовок');const h=JSON.parse(await file.slice(12,12+n).text());if(h.version!==1||!Array.isArray(h.items)||h.items.length>20000)throw Error('Неподдерживаемый пакет');let offset=12+n;for(const x of h.items){let k;try{k=JSON.parse(x.k)}catch(e){throw Error('Неверный ключ аудио')}if(!Array.isArray(k)||k.length!==4||k[0]!=='kokoro-82m-q8-v1'||!['male','female'].includes(k[1])||![0.75,0.9,1].includes(k[2])||typeof k[3]!=='string'||k[3].length>2000||!Number.isSafeInteger(x.n)||x.n<44||x.n>10*1048576||offset+x.n>file.size)throw Error('Повреждён аудиофайл');offset+=x.n}if(offset!==file.size)throw Error('Размер пакета не совпадает');offset=12+n;packReady=0;packTotal=h.items.length;for(const x of h.items){const b=file.slice(offset,offset+x.n,'audio/wav');const sig=new Uint8Array(await b.slice(0,12).arrayBuffer());if(new TextDecoder().decode(sig.slice(0,4))!=='RIFF'||new TextDecoder().decode(sig.slice(8,12))!=='WAVE')throw Error('Неверный WAV');await diskPut(x.k,b);offset+=x.n;packReady++;packStatus('Импорт '+packReady+'/'+packTotal)}packStatus('Импорт завершён ✓ · '+packReady+' аудиофайлов')}catch(e){packStatus('Импорт: '+e.message+' · уже сохранённые записи остаются в кеше')}finally{packBusy=false}}
