let wl=null, listenTimer=null, audioEpoch=0, deferredInstall=null, currentAudio=null;
const config=Object.assign({engine:'system',voice:'mix',rate:0.9},D.audio||{});
let voiceTurn=0;
// Per-device controls; never overwrite another device's microphone preferences.
let voicePrefs={mode:'command',word:'check',pause:2.5};
try{const p=JSON.parse(localStorage.getItem('sf-voice-prefs')||'{}');if(['command','pause','both'].includes(p.mode))voicePrefs.mode=p.mode;if(/^[a-z]{2,20}$/i.test(p.word||''))voicePrefs.word=p.word.toLowerCase();if(Number.isFinite(p.pause)&&p.pause>=1&&p.pause<=6)voicePrefs.pause=p.pause}catch(e){}
function setVoicePref(k,v){
 if(k==='word'){v=String(v).trim().toLowerCase();if(!/^[a-z]{2,20}$/.test(v)){const el=$('#voiceWord');if(el)el.value=voicePrefs.word;return}}
 if(k==='pause')v=Math.max(1,Math.min(6,Number(v)||2.5));
 if(k==='mode'&&!['command','pause','both'].includes(v))return;
 voicePrefs[k]=v;try{localStorage.setItem('sf-voice-prefs',JSON.stringify(voicePrefs))}catch(e){}
 refreshVoicePrefs();
}
function commandEnabled(){return voicePrefs.mode!=='pause'}
function pauseEnabled(){return voicePrefs.mode!=='command'}
function speechHint(){if(S?.mode==='wrong')return 'Попробуй ещё раз · Next — дальше';return (voicePrefs.mode==='command'?'Скажи ответ, затем “'+voicePrefs.word+'”.':voicePrefs.mode==='pause'?'Проверка после паузы '+voicePrefs.pause+' с.':'Скажи “'+voicePrefs.word+'” или сделай паузу '+voicePrefs.pause+' с.')+' Repeat — повторить, One more time / Start over — заново, Pause — пауза.'}
function refreshVoicePrefs(){const m=$('#voiceMode'),w=$('#voiceWord'),p=$('#voicePause'),s=$('#voicePauseLabel');if(m)m.value=voicePrefs.mode;if(w){w.value=voicePrefs.word;w.disabled=!commandEnabled()}if(p){p.value=String(voicePrefs.pause);p.disabled=!pauseEnabled()}if(s)s.textContent=voicePrefs.pause+' с'}
let micTurn=false,pauseTimer=null,micSpeaking=false,meterAt=0;
function clearVoicePause(){clearTimeout(pauseTimer);pauseTimer=null}
function micVisual(state,level=null){const el=$('#micMeter');if(!el)return;el.dataset.state=state;el.dataset.measured=level===null?'false':'true';el.style.setProperty('--level',String(level===null?(state==='speech'?.7:state==='listening'?.15:0):Math.max(0,Math.min(1,level))));const label=$('#micSignal');if(label){const t=({off:'Микрофон выключен',starting:'Подключение микрофона…',listening:'Микрофон включён',speech:'Обнаружена речь',processing:'Распознавание…'})[state];if(label.textContent!==t)label.textContent=t}}
function beginMicTurn(){micTurn=true;micSpeaking=false;clearVoicePause();micVisual('starting');prioritizeLessonAudio()}
function endMicTurn(){micTurn=false;micSpeaking=false;clearVoicePause();micVisual('off');setTimeout(()=>pump(),0)}
function armBrowserPause(tok){
 if(!pauseEnabled()||!micTurn||micSpeaking||!S?.hf||S.tok!==tok||!$('#in')?.value.trim())return;
 clearVoicePause();pauseTimer=setTimeout(()=>{pauseTimer=null;if(!micTurn||micSpeaking||!S?.hf||S.tok!==tok||!$('#in')?.value.trim())return;if(rec?.sfFinish)rec.sfFinish(true);else hfJudge(tok)},voicePrefs.pause*1000)
}

function storeAudio(){cancelAudio();clearPreloads();D.audio=config;save();refreshTaskAudio();scanPack()}
const audioOpen=new Set();
function rememberAudioSection(el){if(el.open)audioOpen.add(el.dataset.section);else audioOpen.delete(el.dataset.section)}
function localEnglishVoices(){try{return speechSynthesis.getVoices().filter(v=>v.localService===true&&/^en(?:-|_|$)/i.test(v.lang))}catch(e){return []}}
function refreshEngineLabels(){
 const t=$('#summary-tts');if(t)t.textContent=({kokoro:'Kokoro · локальная модель',local:'Только локальные голоса',system:'Системный · возможна сеть'}[config.engine]||'Системный');
 const a=$('#summary-asr');if(a)a.textContent=({vosk:'Vosk · потоковый offline',whisper:'Whisper Tiny',base:'Whisper Base',native:'Браузер · локально',system:'Браузер · быстрый online'}[asrEngine()]);
 const u=$('#summary-updates');if(u)u.textContent='v3.0.18';
 const v=$('#localVoiceStatus');if(v){v.hidden=config.engine!=='local';const n=localEnglishVoices().length;v.textContent=n?'Локальных английских голосов: '+n:'Нет локального английского голоса. Установи его в настройках устройства.'}
}
try{speechSynthesis.addEventListener('voiceschanged',()=>{if($('#engine'))refreshEngineLabels()})}catch(e){}
function offlineVoiceFailure(message,done){const el=$('#audioStatus');if(el)el.textContent=message;if(S?.hf){hfPause();const ml=$('#ml');if(ml)ml.textContent=message}else{const ml=$('#ml');if(ml)ml.textContent=message;done?.()}}

let normalPromptAuto=true;
try{normalPromptAuto=localStorage.getItem('sf-normal-prompt-auto')!=='0'}catch(e){}
function setNormalPromptAuto(on){normalPromptAuto=!!on;try{localStorage.setItem('sf-normal-prompt-auto',on?'1':'0')}catch(e){}}
function normalPromptControl(){return `<label class="prompt-auto"><input type="checkbox" ${normalPromptAuto?'checked':''} onchange="setNormalPromptAuto(this.checked)"> Озвучивать задания автоматически в обычном режиме</label>`}
function playCurrentTask(resumeMic=false){
 if(!S?.q?.length||!$('#in'))return;
 if(S.hf&&S.mode!=='ok'){hfRepeat();return}
 if(S.mode==='wrong'){S.mode='ask';$('#in').value='';acts()}
 stopRec();cancelAudio();
 const c=cur(),text=taskPrompt(c),el=$('#ml'),session=S,epochCard=S.q[0];
 if(el)el.textContent='Слушай задание…';
 const done=()=>{if(S===session&&S.q[0]===epochCard&&el?.isConnected&&!micTurn){if(resumeMic&&S.mode!=='ok')startManualSpeech();else el.textContent=S.mode==='ok'?'Ответ верный':'Нажми и говори'}};
 if(promptLanguage!=='ru')say(text,done,cardVoice(c));else speakRussianPrompt(text,done)
}
function quickSettingsMarkup(){return `<section class="lesson-quick" id="lessonQuick" role="dialog" aria-modal="true" aria-label="Настройки урока" hidden><div class="quick-page"><div class="quick-header"><button type="button" class="back" aria-label="Назад" onclick="closeQuickSettings()">‹</button><b>Настройки урока</b><button type="button" class="btn g" onclick="closeQuickSettings()">Готово</button></div>${audioControlsMarkup()}</div></section>`}
function openQuickSettings(fromHistory=false){clearWrongAdvance();
 const p=$('#lessonQuick');if(!p||!p.hidden||!S)return;
 if(S.hf){S.resumeQuick=true;hfPause();if(S.mode==='ok')acts()}else{cancelAudio();stopRec()}
 if(!fromHistory)trackRoute('lesson-settings');
 p.hidden=false;document.body.classList.add('lesson-settings-open');
 for(const el of $('#app').children)if(el!==p)el.inert=true;
 $('#quickToggle')?.setAttribute('aria-expanded','true');initAudioControls();p.scrollTop=0;p.querySelector('.back')?.focus({preventScroll:true});
}
function closeQuickSettings(fromHistory=false){
 const p=$('#lessonQuick');if(!p||p.hidden)return;
 if(!fromHistory&&history.state?.sfPath?.at(-1)==='lesson-settings'){history.back();return}
 cancelAudio();p.hidden=true;document.body.classList.remove('lesson-settings-open');
 for(const el of $('#app').children)el.inert=false;
 $('#quickToggle')?.setAttribute('aria-expanded','false');
 if(S?.resumeQuick){S.resumeQuick=false;if(S.mode==='ok'){S.hf=1;S.paused=false;wake();acts()}else hfResume()}else if(S?.mode!=='ok'&&!S?.paused){mic();prepareWindow()}
}
function toggleQuickSettings(){const p=$('#lessonQuick');if(p?.hidden)openQuickSettings();else closeQuickSettings()}

function audioControlsMarkup(){return `<div class="card">${promptLanguageSelect()}${normalPromptControl()}</div><details class="card audio-panel" data-section="tts" ${audioOpen.has('tts')?'open':''} ontoggle="rememberAudioSection(this)"><summary><span><b>Озвучивание</b><small id="summary-tts"></small></span><i></i></summary><div class="audio-panel-content"><label class="fld">Движок<select id="engine" onchange="config.engine=this.value;storeAudio();refreshEngineLabels()"><option value="kokoro">Kokoro · локальная модель</option><option value="local">Системный · только локальные голоса</option><option value="system">Системный · возможна сеть</option></select></label><p id="localVoiceStatus" class="mk" hidden></p><p class="sub">Kokoro требует начальной загрузки модели. Резервный голос — только локальный.</p><label class="fld">Голос<select id="voice" onchange="config.voice=this.value;storeAudio()"><option value="mix">Смешанный</option><option value="female">Женский</option><option value="male">Мужской</option></select></label><label class="fld">Скорость<select id="rate" onchange="config.rate=Number(this.value);storeAudio()"><option value="0.75">Медленно</option><option value="0.9">Умеренно</option><option value="1">Обычно</option></select></label><button class="btn" style="margin-top:12px" onclick="speak('Take your time. Check my answer when you are ready.')">Проверить голос</button><button class="btn g" style="margin-top:8px" onclick="warmAudio()" >Подготовить Kokoro</button><label class="fld">Параллельная генерация Kokoro<select id="ttsThreads" onchange="setTtsThreads(this.value)"><option value="1">1 · экономный</option><option value="2">2 · телефон</option><option value="4">4 · быстрый</option><option value="8">8 · мощный ПК</option><option value="12">12 · экспериментально</option></select></label><p class="mk">Параллельная генерация работает между ответами и при подготовке аудиопакетов. При записи речи новые задачи Kokoro не запускаются.</p><div class="mk" id="ttsPoolStatus" role="status"></div><div class="mk" id="audioStatus" role="status" aria-live="polite"></div></div></details><details class="card audio-panel" data-section="asr" ${audioOpen.has('asr')?'open':''} ontoggle="rememberAudioSection(this)"><summary><span><b>Распознавание речи</b><small id="summary-asr"></small></span><i></i></summary><div class="audio-panel-content"><label class="fld">Движок<select id="asrEngine" onchange="setAsrEngine(this.value);refreshEngineLabels()"><option value="system">Браузер · быстрый online</option><option value="vosk">Vosk · потоковый offline (тест)</option><option value="whisper">Whisper Tiny English · offline</option><option value="base">Whisper Base English · offline</option><option value="native">Браузер · локальное распознавание</option></select></label><p class="sub">Браузер — быстрый старт без моделей. Vosk — потоковый локальный движок, требуется загрузка около 40 МБ. Whisper распознаёт фрагментами.</p><label class="fld">Проверять ответ<select id="voiceMode" onchange="setVoicePref('mode',this.value)"><option value="command">По голосовой команде</option><option value="pause">После паузы</option><option value="both">Команда или пауза</option></select></label><label class="fld">Команда (одно английское слово)<input id="voiceWord" type="text" list="voiceWords" maxlength="20" autocapitalize="none" autocomplete="off" spellcheck="false" onchange="setVoicePref('word',this.value)"><datalist id="voiceWords"><option value="check"><option value="done"><option value="verify"></datalist></label><label class="fld">Длительность паузы: <span id="voicePauseLabel"></span><input id="voicePause" type="range" min="1" max="6" step="0.5" oninput="setVoicePref('pause',this.value)"></label><p class="mk">Автопроверка после паузы действует в режиме без рук и только после появления ответа. Команды Repeat / Repeat please повторяют задание, Pause выключает микрофон до продолжения.</p><button class="btn g" onclick="prepareSelectedAsr()">Загрузить / проверить движок</button><progress id="asrProgress" max="100" value="0" style="width:100%;margin-top:8px"></progress><p class="mk" id="asrStatus" role="status"></p></div></details><details class="card audio-panel" data-section="packs" ${audioOpen.has('packs')?'open':''} ontoggle="rememberAudioSection(this)"><summary><span><b>Аудиопакеты · EN / RU</b><small id="summary-packs"></small></span><i></i></summary><div class="audio-panel-content"><p class="sub">Пакет охватывает задания выбранного режима и ответы. Экспорт переносит всю аудиотеку.</p><button class="btn" type="button" onclick="generateEnglishPack()">Озвучить недостающие · Kokoro (EN)</button><label class="fld">Генерация<select id="packScope" onchange="setPackScope(this.value)"><option value="all">Русский + English</option><option value="en">English · Kokoro (ответы и задания)</option><option value="ru">Русский · Supertonic 3 (задания)</option></select></label><p class="mk">Русская модель: ~400 МБ, рекомендуется ПК. <a href="https://huggingface.co/Supertone/supertonic-3" target="_blank" rel="noopener noreferrer">Первоисточник</a> · <a href="https://huggingface.co/Supertone/supertonic-3/blob/feb60dc71302ce7b6144d8e4d514790a6fbf17ca/LICENSE" target="_blank" rel="noopener noreferrer">Open RAIL-M</a>. Готовые русские записи работают без модели.</p><label class="prompt-auto"><input type="checkbox" ${allowRecordedVariants?'checked':''} onchange="variantPref(this.checked)"> Использовать готовую фразу с другим голосом или скоростью</label><div id="packLibrary" class="mk"></div><div id="packStatus" class="mk" role="status"></div><progress id="packProgress" max="100" value="0" style="width:100%;margin-top:8px"></progress><div class="row"><button class="btn" onclick="generatePack()">Сгенерировать выбранное</button><button class="btn g" onclick="cancelPack()">Стоп</button></div><div class="row"><button id="packExportBtn" class="btn g" onclick="exportPack()">Экспорт</button><button id="packImportBtn" class="btn g" onclick="$(\'#packFile\').click()">Импорт</button></div><input id="packFile" type="file" accept=".sfaudio,application/octet-stream" multiple hidden onchange="importPack(this.files);this.value=\'\'"><div id="packExportResult" class="pack-export-result" hidden></div><button class="btn g" style="margin-top:8px" onclick="scanPack()">Проверить готовность</button></div></details>`}
function initAudioControls(){$('#engine').value=config.engine;$('#voice').value=config.voice;$('#rate').value=String(config.rate);refreshOfflineSettings();refreshEngineLabels();$('#ttsThreads').value=String(ttsThreads());renderTtsPool();refreshVoicePrefs()}
function audioSettings(){view(`<div class="top"><button class="back" onclick="goBack()">‹</button><span class="tag">Настройки аудио</span></div><div class="card update-compact"><div class="update-copy"><b>Обновления</b><span id="updateStatus" class="mk" role="status">SpeakSkill v3.0.18</span></div><button class="btn g update-check" onclick="window.sfCheckUpdate?.(true)" aria-label="Проверить обновления" title="Проверить обновления"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/></svg><span>Проверить</span></button></div>${audioControlsMarkup()}`,0,'home','audio');initAudioControls()}

function installApp(){if(deferredInstall){deferredInstall.prompt();deferredInstall=null}else alert('В Chrome: меню ⋮ → Установить приложение / Добавить на главный экран. На iPhone: Safari → Поделиться → На экран «Домой». Требуется опубликованная HTTPS-версия.')}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
function isInstalledApp(){return ['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(m=>window.matchMedia?.('(display-mode: '+m+')').matches)||navigator.standalone===true||document.referrer.startsWith('android-app://')}
window.addEventListener('appinstalled',()=>{document.querySelector('.install-browser')?.remove()});
async function wake(){try{if(navigator.wakeLock&&S?.hf&&!wl)wl=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S?.hf){wl=null;wake()}});
function releaseWake(){try{wl?.release()}catch(e){}wl=null}
function cancelAudio(){audioEpoch++;try{speechSynthesis.cancel()}catch(e){}if(currentAudio){currentAudio.pause();if(currentAudio.src.startsWith('blob:'))URL.revokeObjectURL(currentAudio.src);currentAudio=null}}
function systemSay(t,voice,done,localOnly=false){const epoch=audioEpoch;let settled=false,timer=null;const finish=()=>{if(settled)return;settled=true;clearTimeout(timer);if(epoch===audioEpoch)done?.()};try{
 const voices=localOnly?localEnglishVoices():speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
 if(localOnly&&!voices.length){offlineVoiceFailure('Нет локального английского голоса · открой настройки аудио',done);return}
 let u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=config.rate;const match=voice==='female'?/female|samantha|zira|jenny/i:/male|david|daniel|guy|mark/i;
 u.voice=voices.find(v=>match.test(v.name))||voices.find(v=>v.lang==='en-US')||voices[0]||null;u.onend=finish;u.onerror=e=>{if(settled||epoch!==audioEpoch)return;if(localOnly&&e.error!=='canceled'&&e.error!=='interrupted')offlineVoiceFailure('Локальный голос недоступен: '+e.error,finish);else finish()};timer=setTimeout(()=>{if(epoch!==audioEpoch)return;if(!settled){settled=true;try{speechSynthesis.cancel()}catch(e){}if(S?.hf){hfPause();$('#ml').textContent='Озвучка не завершилась · нажми для продолжения'}else done?.()}},Math.max(12000,t.length*160));speechSynthesis.speak(u)
 }catch(e){if(localOnly)offlineVoiceFailure('Локальная озвучка недоступна',finish);else finish()}}
function speak(t){if(ron||localStarting){if(S?.hf)hfPause();else stopRec()}say(t,null,activeVoice())}
function stopRec(){stopLocalRecognition();clearTimeout(listenTimer);listenTimer=null;const old=rec;rec=null;try{old?.sfDispose?.();old?.abort()}catch(e){}ron=false;$('#mic')?.classList.remove('rec');endMicTurn()}
function finishSpeechForCheck(){if(localCapture){finishLocalManual(true);return true}if(localStarting){stopRec();return false}if(rec?.sfFinish){rec.sfFinish(true);return true}return false}
let wrongTimer=null;
function clearWrongAdvance(){clearTimeout(wrongTimer);wrongTimer=null}
const retryPrompts = ['Try again.', 'Not yet. Give it another try.', 'One more time.', "Let's try that again.", 'Give it another go.'];
const answerPrompts = ['Listen to the answer.', 'Here’s one way to say it.', 'Try saying it like this.', 'Listen and repeat.'];
function rotatePrompts(phrases){
 let remaining=[],last;
 return ()=>{
  if(!remaining.length) remaining=phrases.slice();
  const choices=remaining.filter(t=>t!==last);
  last=choices[Math.floor(Math.random()*choices.length)];
  remaining.splice(remaining.indexOf(last),1);
  return last;
 };
}
const nextRetryPrompt=rotatePrompts(retryPrompts);
const nextAnswerPrompt=rotatePrompts(answerPrompts);
function retryFeedback(c,sx){
 return S.tries===1?[nextRetryPrompt()]:[nextAnswerPrompt(),answerText(c,sx),'Say next to continue, or try again.']
}
function hfWrongWindow(tok){
 if(!S?.hf||S.tok!==tok||S.mode!=='wrong')return;
 $('#in').value='';hfListen(tok)
}
function hfStop(q){clearWrongAdvance();if(!S)return;S.hf=0;S.paused=false;S.tok++;cancelAudio();stopRec();releaseWake();clearPreloads();if(!q&&$('#in'))card()}
function hfPause(){clearWrongAdvance();if(!S?.hf)return;S.hf=0;S.paused=true;S.tok++;cancelAudio();stopRec();releaseWake();clearPreloads();$('#ml').textContent='Пауза — нажми микрофон для продолжения';$('#mic').onclick=hfResume;const act=$('#act');act.innerHTML='<button class="btn" onclick="hfResume()">▶ Продолжить</button>'}
function hfResume(){if(!S?.paused)return;if(!$('#lessonQuick')?.hidden&&$('#lessonQuick')){S.resumeQuick=true;closeQuickSettings();return}S.hf=1;S.paused=false;wake();if(S.mode==='ok'){next();return}acts();prepareWindow();if(S.promptPending)hfRun();else hfListen(++S.tok)}
function hfPrompt(){return taskPrompt(cur())}
function systemRussianPrompt(t,cb){cancelAudio();const epoch=audioEpoch;let finished=false;const done=()=>{if(finished||epoch!==audioEpoch)return;finished=true;clearTimeout(timer);cb?.()};const timer=setTimeout(()=>{if(epoch===audioEpoch){try{speechSynthesis.cancel()}catch(e){}done()}},12000);try{const voices=speechSynthesis.getVoices().filter(v=>/^ru(?:-|_|$)/i.test(v.lang));if(!voices.length){const el=$('#ml');if(el)el.textContent='Русский голос не установлен';done();return}const u=new SpeechSynthesisUtterance(t);u.lang='ru-RU';u.rate=1;u.voice=voices.find(v=>v.localService===true)||voices[0];u.onend=done;u.onerror=done;speechSynthesis.speak(u)}catch(e){done()}}
function speakRussianPrompt(t,cb){
 cancelAudio();const epoch=audioEpoch,voice=cardVoice(cur());
 const fallback=()=>{if(epoch===audioEpoch)systemRussianPrompt(t,cb)};
 diskGet(ruClipKey(t,voice)).then(blob=>{
  if(epoch!==audioEpoch)return;if(!blob){fallback();return}
  let a,url,settled=false;
  const cleanup=()=>{if(currentAudio===a)currentAudio=null;if(url)URL.revokeObjectURL(url)};
  const fail=()=>{if(settled)return;settled=true;try{a?.pause()}catch(_){}cleanup();fallback()};
  try{url=URL.createObjectURL(blob);a=new Audio(url);currentAudio=a;a.onended=()=>{if(settled)return;settled=true;cleanup();if(epoch===audioEpoch)cb?.()};a.onerror=fail;a.play().catch(fail)}catch(_){fail()}
 }).catch(fallback)
}
function hfRun(){
 const tok=++S.tok,c=cur(),v=cardVoice(c);S.promptPending=true;
 $('#mic').onclick=restartSpeech;
 const play=()=>{if(!S?.hf||tok!==S.tok)return;$('#ml').textContent='Слушай задание…';const done=()=>{if(S?.hf&&tok===S.tok){S.promptPending=false;hfListen(tok)}};if(promptLanguage!=='ru')say(hfPrompt(),done,v);else speakRussianPrompt(hfPrompt(),done)};
 play();
}
function hfRepeat(){if(!S?.hf||S.mode==='ok')return;clearWrongAdvance();if(S.mode==='wrong'){S.mode='ask';$('#in').value='';$('#fb').innerHTML='';acts()}stopRec();hfRun()}
function hfRetry(){if(!S?.hf||S.mode==='ok')return;clearWrongAdvance();S.mode='ask';acts();cancelAudio();stopRec();S.promptPending=false;$('#in').value='';$('#fb').innerHTML='';hfListen(++S.tok)}
const commandPhrases=[
 ['check',['check my answer','check my answers','check one more time','check answer','check the answer','check it']],
 ['repeat',['repeat the question','repeat question','repeat','repead','repiad','say it again','could you repeat','can you repeat']],['retry',['try again','start over','restart','restart recording','start again','clear answer','one more','one more time','once more','record again','redo']],
 ['show',['show the answer','show answer']],['next',['next question','next']],['pause',['pause lesson','pause']],['explain',['explain the mistake','explain']]
];
const legacyCommandList=commandPhrases.flatMap(([cmd,phrases])=>phrases.map(p=>({cmd,words:p.split(' ')}))).sort((a,b)=>b.words.length-a.words.length);
function activeCommands(){
 const list=legacyCommandList.filter(p=>p.cmd!=='check'||commandEnabled()&&voicePrefs.word==='check');
 if(commandEnabled())list.push({cmd:'check',words:[voicePrefs.word]});
 return list.sort((a,b)=>b.words.length-a.words.length)
}
function speechTokens(t){return Array.from(String(t).matchAll(/[a-z]+(?:['’][a-z]+)?/gi),m=>({w:m[0].toLowerCase(),i:m.index,end:m.index+m[0].length}))}
function splitCommand(t){
 const tokens=speechTokens(t),words=tokens.map(x=>x.w);let end=words.length;
 while(end&&['please','now'].includes(words[end-1]))end--;
 for(const {cmd,words:p} of activeCommands()){if(end<p.length)continue;const start=end-p.length;
  if(p.every((w,i)=>w===words[start+i])&&/^[\s,.;:!?…-]*$/.test(t.slice(tokens[tokens.length-1].end))){
   // Do not mistake a valid target sentence ending in the selected word for a command.
   if(start>0&&typeof S!=='undefined'&&S?.q?.length){try{if(!pick(cur(),t).d.bad.length||(D.alt[key(cur())]||[]).includes(norm(t)))continue}catch(e){}}
   return {cmd,answer:t.slice(0,tokens[start].i).trim().replace(/[\s,.;:!?…-]+$/,'')};
  }
 }return {cmd:null,answer:t};
}
function recognitionCommandAllowed(cmd,hf){return !!cmd&&(hf||['check','repeat','pause','retry','next'].includes(cmd))}
function dispatchRecognitionCommand(cmd,hf,tok){if(hf){hfCommand(cmd,tok);return}switch(cmd){case 'next':if(cur().st==='new'){cur().st='bad';cur().e++;save()}next();break;case 'check':check();break;case 'repeat':playCurrentTask(true);break;case 'pause':S.manualPaused=true;cancelAudio();$('#ml').textContent='Пауза — нажми микрофон для продолжения';break;case 'retry':restartSpeech();break}}
function visibleSpeech(t){
 const parsed=splitCommand(t);if(parsed.cmd)return parsed.answer;
 const tokens=speechTokens(t),words=tokens.map(x=>x.w);
 for(let start=Math.max(0,words.length-4);start<words.length-1;start++){
  if(words[start]!=='check')continue;const suffix=words.slice(start);
  if(activeCommands().some(({cmd,words:p})=>cmd==='check'&&suffix.length<=p.length&&suffix.every((w,i)=>i===suffix.length-1?p[i]?.startsWith(w):p[i]===w)))return t.slice(0,tokens[start].i).trim().replace(/[\s,.;:!?…-]+$/,'');
 }return t.trim();
}
function hfListen(tok,carry=null){
 if(!S?.hf||tok!==S.tok)return;
 $('#mic').onclick=restartSpeech;
 if(isLocalCaptureEngine()){startSelectedLocal(tok,true);return}
 stopRec();beginMicTurn();startBrowserRecognition(tok,true,carry);
}
function bestRecognizedAnswer(primary,hypotheses,withCheck=false){
 const accepts=v=>{if(!v.trim()||!S?.q?.length)return false;const c=cur();return !pick(c,v).d.bad.length||(D.alt[key(c)]||[]).includes(norm(v))};
 if(accepts(primary))return primary;
 for(const t of hypotheses){const p=splitCommand(t);if(withCheck?p.cmd!=='check':p.cmd&&p.cmd!=='check')continue;const v=p.cmd?p.answer:visibleSpeech(t);if(accepts(v))return v}
 return primary
}
function recognitionHypotheses(results,base='',prior=[]){
 let out=[...new Set([base,...prior])];
 for(const item of results){const choices=Array.from(item).slice(0,3).map(a=>String(a.transcript||'').trim()).filter(Boolean);if(!choices.length)continue;
  // Keep the search small; alternatives are ordered by the recognizer.
  out=out.flatMap(s=>choices.map(t=>[s,t].filter(Boolean).join(' '))).slice(0,12)
 }
 return out
}
function startBrowserRecognition(tok,hf,carry=null,restarts=0,prior=[]){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){if(hf)hfPause();$('#ml').textContent='Распознавание недоступно — попробуй Chrome';return}
 if(!micTurn)beginMicTurn();
 const r=new SR();rec=r;r.lang='en-US';r.interimResults=true;r.continuous=true;r.maxAlternatives=3;
 let base=carry??$('#in').value.trim(),final='',interim='',ended=false,failed=false,finish=null,commandTimer=null,finishTimer=null,startTimer=null,speechEndTimer=null,hypotheses=prior;
 const valid=()=>rec===r&&(!hf||S?.hf&&S.tok===tok)&&!!$('#in');
 const raw=()=>[base,final,interim].filter(Boolean).join(' ').trim().replace(/\s+/g,' ');
 const confirmed=()=>[base,final].filter(Boolean).join(' ').trim().replace(/\s+/g,' ');
 const show=()=>{const input=$('#in');if(input){const t=visibleSpeech(raw());if(input.value!==t)input.value=t}};
 const dispose=()=>{clearTimeout(commandTimer);clearTimeout(finishTimer);clearTimeout(startTimer);clearTimeout(speechEndTimer)};
 r.sfDispose=dispose;
 const close=()=>{if(ended)return;ended=true;dispose();if(rec===r)rec=null;ron=false;$('#mic')?.classList.remove('rec')};
 const execute=p=>{if(!valid())return;$('#in').value=p.cmd==='check'?bestRecognizedAnswer(p.answer,hypotheses,true):p.answer;close();endMicTurn();try{r.abort()}catch(e){}dispatchRecognitionCommand(p.cmd,hf,tok)};
 const complete=()=>{
  if(!valid())return;const text=raw(),p=splitCommand(text),shouldCheck=finish==='check';
  if(recognitionCommandAllowed(p.cmd,hf)){execute(p);return}
  $('#in').value=shouldCheck?bestRecognizedAnswer(visibleSpeech(text),hypotheses):visibleSpeech(text);close();try{r.abort()}catch(e){}
  if(shouldCheck){endMicTurn();if(hf)hfJudge(tok);else check();return}
  if(hf&&!finish&&!failed){
   micSpeaking=false;if(final.trim()||interim.trim())armBrowserPause(tok);
   $('#ml').textContent='Слушаю…';micVisual('listening');
   listenTimer=setTimeout(()=>{if(micTurn&&S?.hf&&S.tok===tok&&!rec)startBrowserRecognition(tok,true,text,0,hypotheses)},220);
  }else{endMicTurn();if(!failed)$('#ml').textContent='Распознано · проверь ответ';}
 };
 r.sfFinish=checkAfter=>{if(!valid()||finish)return;finish=checkAfter?'check':'stop';clearVoicePause();clearTimeout(commandTimer);micVisual('processing');$('#ml').textContent='Завершаю распознавание…';try{r.stop()}catch(e){complete();return}if(valid())finishTimer=setTimeout(complete,650)};
 r.onresult=e=>{
  if(!valid())return;clearTimeout(startTimer);clearTimeout(speechEndTimer);restarts=0;final='';interim='';hypotheses=recognitionHypotheses(e.results,base,prior);
  for(const item of e.results){if(item.isFinal)final+=' '+item[0].transcript;else interim+=' '+item[0].transcript}
  show();if(raw().trim())micVisual('speech');clearTimeout(commandTimer);if(hf&&!micSpeaking&&final.trim())armBrowserPause(tok);
  const p=splitCommand(confirmed());if(recognitionCommandAllowed(p.cmd,hf)){execute(p);return}
  const draft=splitCommand(raw());
  if(['repeat','retry','next','pause'].includes(draft.cmd)&&S?.mode==='wrong'&&hf&&!finish){const text=raw();commandTimer=setTimeout(()=>{if(valid()&&raw()===text)execute(draft)},350)}else if(draft.cmd==='check'&&!finish){const text=raw();commandTimer=setTimeout(()=>{if(valid()&&raw()===text)r.sfFinish(true)},220)}
 };
 const recover=reason=>{
  if(!valid())return;if(finish){complete();return}const text=raw();show();close();try{r.abort()}catch(e){}
  if(hf&&restarts<2&&S?.hf&&S.tok===tok){micSpeaking=false;clearVoicePause();$('#ml').textContent='Переподключаю микрофон…';micVisual('starting');listenTimer=setTimeout(()=>{if(micTurn&&S?.hf&&S.tok===tok&&!rec)startBrowserRecognition(tok,true,text,restarts+1,hypotheses)},350*(restarts+1));return}
  endMicTurn();if(hf)hfPause();$('#ml').textContent='Микрофон: '+reason+' · нажми для продолжения'
 };
 r.onstart=()=>{if(valid()){clearTimeout(startTimer);micVisual('listening')}};r.onaudiostart=()=>{if(valid()){clearTimeout(startTimer);micVisual('listening')}};
 r.onspeechstart=()=>{if(valid()){clearTimeout(speechEndTimer);micSpeaking=true;clearVoicePause();micVisual('speech')}};
 r.onspeechend=()=>{if(valid()){micSpeaking=false;micVisual('processing');if(hf)armBrowserPause(tok);clearTimeout(speechEndTimer);speechEndTimer=setTimeout(()=>{if(valid()&&!finish&&!micSpeaking)recover('распознавание не завершилось')},5000)}};
 r.onerror=e=>{if(!valid())return;if(e.error==='no-speech'||e.error==='aborted'){if(finish)complete();else if(hf&&e.error==='no-speech')complete();else if(hf)recover(e.error);else{failed=true;complete()}return}if(['network','audio-capture'].includes(e.error)){recover(e.error);return}failed=true;show();close();endMicTurn();if(hf)hfPause();$('#ml').textContent='Микрофон: '+e.error+' · проверь разрешение и движок'};
 r.onend=complete;
 try{configureNativeRecognition(r);startTimer=setTimeout(()=>recover('нет ответа от движка'),8000);r.start();ron=true;$('#mic')?.classList.add('rec');$('#ml').textContent=hf?speechHint():'Слушаю… нажатие начнёт запись заново · Repeat / Pause';$('#mic').onclick=restartSpeech}
 catch(e){close();endMicTurn();if(hf)hfPause();$('#ml').textContent='Микрофон: '+String(e.message||e)}
}
function hfCommand(cmd,tok){if(!S?.hf||tok!==S.tok)return;

 if(S.mode==='wrong'&&['show','explain'].includes(cmd)){clearWrongAdvance();S.mode='ask';acts()}
 switch(cmd){case 'check':hfJudge(tok);break;case 'repeat':hfRepeat();break;case 'retry':hfRetry();break;case 'pause':hfPause();break;case 'next':if(cur().st==='new'){cur().st='bad';cur().e++;save()}next();break;case 'show':case 'explain':{const c=cur(),answers=feedbackAnswers(c,pick(c,$('#in').value).sx);if(c.st==='new'){c.st='bad';c.e++;save();prog()}$('#fb').innerHTML='<div class="msg">Правильные варианты:</div>'+variantButtons(c,null,true);$('#in').value='';saySequence(['The answer is.',...answers,'Try again.'],()=>{if(S?.hf&&tok===S.tok)hfListen(tok)},cardVoice(c));break}}}
function hfJudge(tok){
 if(!S?.hf||tok!==S.tok||S.promptPending||S.mode==='ok')return;
 cancelAudio();stopRec();const session=S,c=cur(),v=cardVoice(c),input=$('#in');
 const current=()=>S===session&&S.hf&&S.tok===tok&&cur()===c;
 input.value=visibleSpeech(input.value);
 if(!input.value.trim()){say('Say your answer first.',()=>{if(current())hfListen(tok)},v);return}
 const sx=pick(c,input.value).sx,accepted=(D.alt[key(c)]||[]).includes(norm(input.value));
 check(true);
 if(S.mode==='ok'){
  saySequence(['Correct.',accepted?input.value:answerText(c,sx)],()=>{
   if(current()){clearWrongAdvance();wrongTimer=setTimeout(()=>{if(current()&&S.mode==='ok')next()},500)}
  },v)
 }else{
  const parts=retryFeedback(c,sx);input.value='';
  saySequence(parts,()=>{if(current())hfWrongWindow(tok)},v)
 }
}
