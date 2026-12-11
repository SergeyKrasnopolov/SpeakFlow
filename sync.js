// SpeakFlow account sync: per-user snapshot, revision compare-and-swap, no audio uploads.
const SF_URL='https://pgylkfftufgkelvgubjz.supabase.co';
const SF_KEY='sb_publishable_795hYwL0_NnMDk2mXIIB8A_dzUyCgtx';
const SF_TABLE='speakflow_progress';
let sfClient=null,sfInit=null,sfUser=null,sfBusy=false,sfTimer=null,sfRoute='home',sfConflict=null,sfMessage='Не выполнен вход',sfAuthReady=false,sfLastPull=0,sfAgain=false,sfGeneration=0,sfPendingSession=undefined;
function sfRead(k,def=null){try{return JSON.parse(localStorage.getItem(k))??def}catch(e){return def}}
function sfWrite(k,v){localStorage.setItem(k,JSON.stringify(v))}
function sfOwner(){return sfRead('sf-owner',null)}
function sfMeta(id){return sfRead('sf-meta-'+id,{revision:null,base:null,last:null})}
function sfCanonical(v){if(Array.isArray(v))return '['+v.map(sfCanonical).join(',')+']';if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+sfCanonical(v[k])).join(',')+'}';return JSON.stringify(v)}
function sfSnapshot(){const s=JSON.parse(JSON.stringify(D));s.cards.forEach(c=>delete c.st);return s}
function sfValid(s){return !!(s&&Array.isArray(s.cards)&&Array.isArray(s.lex)&&s.names&&Array.isArray(s.names.he)&&Array.isArray(s.names.she)&&s.alt&&s.cards.every(c=>P[c.k]&&s.lex[c.lx]&&Number.isInteger(c.t)&&c.t>=0&&c.t<=2&&Number.isInteger(c.y)&&c.y>=0&&c.y<=2&&['a','r','l'].includes(c.s)))}
function sfSafe(){return !['session'].includes(sfRoute)}
function sfDirty(){if(!sfUser||sfOwner()!==sfUser.id)return false;return sfCanonical(sfSnapshot())!==sfMeta(sfUser.id).base}
function sfRender(){
 const dot=$('#accountDot');if(dot){dot.hidden=!sfUser;dot.dataset.dirty=String(sfDirty()||!!sfConflict)}
 const status=$('#sfStatus');if(status)status.textContent=sfMessage;
 const time=$('#sfLast');if(time){const last=sfUser&&sfMeta(sfUser.id).last;time.textContent=last?new Date(last).toLocaleString():'—'}
 const button=$('#sfSyncNow');if(button)button.disabled=sfBusy||!sfUser||!!sfConflict;
 const conflict=$('#sfConflict');if(conflict)conflict.hidden=!sfConflict;
}
function sfStatus(t){sfMessage=t;sfRender()}
function sfApply(s){if(!sfValid(s))throw Error('Неподдерживаемый формат облачных данных');if(!sfSafe())throw Error('Заверши текущий урок');D=JSON.parse(JSON.stringify(s));Object.assign(config,{engine:'system',voice:'mix',rate:0.9},D.audio||{});clearPreloads();sfWrite('pf4',D);if(sfRoute==='home')home();else if(sfRoute==='lesson')lesson();else if(sfRoute==='words')words();else if(sfRoute==='stats_')stats_();else if(sfRoute==='exam')exam();else if(sfRoute==='account')accountSettings();else if(sfRoute==='audio')audioSettings()}
function sfStoreProfile(){const id=sfOwner();sfWrite('sf-profile-'+(id||'guest'),sfSnapshot())}
function sfSwitch(id){const old=sfOwner();if(old===id)return;if(!sfSafe())throw Error('Заверши урок перед сменой аккаунта');const current=sfSnapshot(),cached=sfRead('sf-profile-'+(id||'guest'));sfStoreProfile();const next=cached||(old===null&&id?current:init());sfWrite('sf-owner',id);sfApply(next)}
function sfRecord(id,row,snapshot){sfWrite('sf-meta-'+id,{revision:row.revision,base:sfCanonical(snapshot),last:row.updated_at||new Date().toISOString()})}
function sfShowConflict(row){sfConflict={row};sfStatus('Данные на устройствах различаются. Выбери версию; другая сохранится локально.')}
async function sfGetRemote(id){const {data,error}=await sfClient.from(SF_TABLE).select('state,revision,updated_at').eq('user_id',id).maybeSingle();if(error)throw error;return data}
async function sfWriteRemote(id,snapshot,row){
 let result;
 const values={state:snapshot,revision:row?Number(row.revision)+1:1,updated_at:new Date().toISOString()};
 if(row)result=await sfClient.from(SF_TABLE).update(values).eq('user_id',id).eq('revision',row.revision).select('revision,updated_at').maybeSingle();
 else result=await sfClient.from(SF_TABLE).insert({user_id:id,...values}).select('revision,updated_at').single();
 if(result.error){if(result.error.code==='23505')return null;throw result.error}return result.data;
}
async function sfSync(force=false){
 if(!sfClient||!sfUser||sfOwner()!==sfUser.id||sfConflict)return;
 if(sfBusy){sfAgain=true;return}
 if(!navigator.onLine){sfStatus('Офлайн · изменения сохранены на устройстве');return}
 if(!force&&!sfDirty()&&Date.now()-sfLastPull<60000)return;
 if(!sfSafe()&&!sfDirty())return;
 clearTimeout(sfTimer);sfBusy=true;sfStatus('Синхронизация…');const id=sfUser.id,gen=sfGeneration;
 const valid=()=>sfUser?.id===id&&sfOwner()===id&&gen===sfGeneration;
 try{
  let row=await sfGetRemote(id);if(!valid())return;sfLastPull=Date.now();const local=sfSnapshot(),localKey=sfCanonical(local),meta=sfMeta(id);
  if(row&&!sfValid(row.state))throw Error('Неподдерживаемый формат облачных данных');
  if(row&&sfCanonical(row.state)===localKey){sfRecord(id,row,local);sfStatus('Синхронизировано ✓');return}
  if(row&&meta.revision===null){if(!sfSafe()){sfStatus('Облачная версия найдена · открой главный экран');return}if(!local.cards.some(c=>c.e||c.s==='l')&&!local.lex.some(l=>l.own)&&!Object.keys(local.alt).length&&!local.audio&&local.table===true){sfRecord(id,row,row.state);sfApply(row.state);sfStatus('Синхронизировано ✓');return}sfShowConflict(row);return}
  if(row&&Number(row.revision)!==Number(meta.revision)){
   if(localKey===meta.base){if(!sfSafe()){sfStatus('Новая облачная версия · открой главный экран');return}sfRecord(id,row,row.state);sfApply(row.state);sfStatus('Синхронизировано ✓');return}
   sfShowConflict(row);return
  }
  if(row&&localKey===meta.base){sfRecord(id,row,local);sfStatus('Синхронизировано ✓');return}
  const written=await sfWriteRemote(id,local,row);if(!valid())return;
  if(!written){const current=await sfGetRemote(id);if(valid()&&current)sfShowConflict(current);else if(valid())sfStatus('Повтори синхронизацию');return}
  sfRecord(id,written,local);sfStatus('Синхронизировано ✓');
 }catch(e){if(valid())sfStatus('Не удалось синхронизировать: '+String(e.message||e))}finally{sfBusy=false;sfRender();if(sfAgain){sfAgain=false;sfSchedule(1500)}else if(valid()&&!sfConflict&&sfDirty()&&sfMessage==='Синхронизировано ✓')sfSchedule(4000)}
}
function sfSchedule(ms=8000){clearTimeout(sfTimer);if(!sfUser||sfConflict)return;sfTimer=setTimeout(()=>sfSync(false),ms)}
window.sfSyncChanged=()=>{if(sfUser&&sfOwner()===sfUser.id&&sfDirty()){if(!sfBusy)sfStatus('Есть локальные изменения');sfSchedule()}};
window.sfSyncScreen=route=>{sfRoute=route||'home';sfRender();if(sfSafe()&&sfPendingSession!==undefined){const session=sfPendingSession;sfPendingSession=undefined;setTimeout(()=>sfHandleSession(session).catch(e=>sfStatus(String(e.message||e))),0)}else if(sfSafe()&&sfUser&&!sfConflict)sfSchedule(1200)};
async function sfResolve(useCloud){
 if(!sfConflict||!sfUser||sfBusy||!sfSafe())return;const id=sfUser.id,row=sfConflict.row,gen=sfGeneration;
 sfBusy=true;sfStatus('Сохранение выбранной версии…');
 try{
  const local=sfSnapshot();sfWrite('sf-conflict-backup-'+id,{local,cloud:row.state,at:Date.now()});
  if(useCloud){sfRecord(id,row,row.state);sfConflict=null;sfApply(row.state)}
  else{const written=await sfWriteRemote(id,local,row);if(sfUser?.id!==id||sfGeneration!==gen)return;if(!written){const current=await sfGetRemote(id);if(current)sfShowConflict(current);return}sfRecord(id,written,local);sfConflict=null}
  sfStatus('Синхронизировано ✓');
 }catch(e){sfStatus('Ошибка: '+String(e.message||e))}finally{sfBusy=false;sfRender()}
}
async function sfHandleSession(session){const next=session?.user||null;if(next?.id===sfUser?.id){sfAuthReady=true;sfRender();return}if(next&&!sfSafe()){sfPendingSession=session;sfStatus('Вход будет доступен после завершения урока');return}sfPendingSession=undefined;sfGeneration++;clearTimeout(sfTimer);sfConflict=null;sfUser=next;sfAuthReady=true;
 if(next){sfSwitch(next.id);sfStatus('Учётная запись подключена');if(sfRoute==='account')accountSettings();sfSync(true)}else{sfStatus(sfOwner()?'Вход истёк · локальные данные сохранены':'Не выполнен вход');if(sfRoute==='account')accountSettings()}}
async function sfConnect(){if(sfClient)return sfClient;if(sfInit)return sfInit;
 sfInit=(async()=>{const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.95.3/+esm');sfClient=createClient(SF_URL,SF_KEY,{auth:{storageKey:'sf-auth-v1',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 sfClient.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>sfHandleSession(session).catch(e=>sfStatus(String(e.message||e))),0)});
 const {data,error}=await sfClient.auth.getSession();if(error)throw error;await sfHandleSession(data.session);return sfClient})().catch(e=>{sfInit=null;sfAuthReady=true;sfStatus('Не удалось подключиться: '+String(e.message||e));throw e});return sfInit;
}
async function sfAuth(signup){
 const email=$('#sfEmail')?.value.trim(),password=$('#sfPassword')?.value;if(!email||!password){sfStatus('Введи email и пароль');return}if(password.length<6){sfStatus('Пароль должен содержать минимум 6 символов');return}if(sfBusy)return;sfBusy=true;sfStatus(signup?'Регистрация…':'Вход…');
 try{const c=await sfConnect();const result=signup?await c.auth.signUp({email,password,options:{emailRedirectTo:'https://sergeykrasnopolov.github.io/SpeakFlow/'}}):await c.auth.signInWithPassword({email,password});if(result.error)throw result.error;if(result.data.session){await sfHandleSession(result.data.session)}else sfStatus('Подтверди email, затем войди в аккаунт.')}catch(e){sfStatus('Ошибка: '+String(e.message||e))}finally{sfBusy=false;sfRender();if(sfUser)sfSchedule(100)}
}
async function sfLogout(){if(sfBusy||!sfUser)return;if(sfDirty()&&!confirm('Есть несинхронизированные изменения. Они останутся в локальном профиле. Выйти?'))return;
 sfBusy=true;try{const {error}=await sfClient.auth.signOut({scope:'local'});if(error)throw error;sfGeneration++;clearTimeout(sfTimer);sfUser=null;sfConflict=null;sfSwitch(null);sfStatus('Выход выполнен');accountSettings()}catch(e){sfStatus(String(e.message||e))}finally{sfBusy=false;sfRender()}}
function accountSettings(){
 view(`<div class="top"><button class="back" onclick="goBack()">‹</button><span class="tag">Учётная запись</span></div><div class="card"><h2>Аккаунт</h2>${sfUser?`<p class="sync-detail">${esc(sfUser.email||'Выполнен вход')}</p><button class="btn g" onclick="sfLogout()">Выйти</button>`:`<div class="account-form"><label class="fld">Email<input id="sfEmail" type="email" autocomplete="email" placeholder="Email"></label><label class="fld">Пароль<input id="sfPassword" type="password" autocomplete="current-password" placeholder="Пароль"></label><div class="account-actions"><button class="btn" onclick="sfAuth(false)">Войти</button><button class="btn g" onclick="sfAuth(true)">Создать аккаунт</button></div></div>`}</div>
 <div class="card"><h2>Синхронизация</h2><p class="sync-detail" id="sfStatus" role="status">${esc(sfMessage)}</p><p class="mk">Последняя синхронизация: <span id="sfLast">—</span></p><button id="sfSyncNow" class="btn g" onclick="sfSync(true)" ${sfUser?'':'disabled'}>Синхронизировать сейчас</button><div id="sfConflict" ${sfConflict?'':'hidden'}><p class="msg w">Выбери, какую версию оставить основной. Обе версии сохраняются в локальной резервной копии.</p><div class="account-actions"><button class="btn" onclick="sfResolve(true)">Использовать облачную</button><button class="btn g" onclick="sfResolve(false)">Использовать локальную</button></div></div><p class="sub" style="margin-top:12px">Автоматически при изменениях и открытии приложения. Карточки, личные слова, настройки и прогресс. Аудио хранится только на устройстве.</p></div>`,0,'home','account');sfRender();if(!sfClient&&!sfInit)sfConnect().catch(()=>{});
}
window.addEventListener('online',()=>{if(sfUser)sfSync(true);else sfConnect().catch(()=>{})});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&sfUser)sfSync(false)});
setTimeout(()=>{if(navigator.onLine)sfConnect().catch(()=>{})},0);
