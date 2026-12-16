const $=s=>document.querySelector(s),cap=s=>s[0].toUpperCase()+s.slice(1),rnd=()=>Math.random()-.5,ri=n=>~~(Math.random()*n);
const P={I:{p:"I",s3:0,po:"my",w:["yourself"]},you:{p:"you",s3:0,po:"your",w:["your friend (talk to them)"]},he:{p:"he",s3:1,po:"his",w:["a boy"]},she:{p:"she",s3:1,po:"her",w:["a girl"]},we:{p:"we",s3:0,po:"our",w:["you and your friends"]},they:{p:"they",s3:0,po:"their",w:["a group of people"]},it:{p:"it",s3:1,po:"its",w:["a device"]}};
const LEX0=[["work","worked","works","here"],["live","lived","lives","in London"],["play","played","plays","football"],["read","read","reads","books"],["speak","spoke","speaks","English"],["cook","cooked","cooks","dinner"]].map(a=>({b:a[0],p:a[1],s:a[2],x:a[3],own:0}));
const TN=["Past","Present","Future"],MK=["yesterday","every day","tomorrow"],TY=["Say","Deny","Ask"],TR=["＋ Утверждение","− Отрицание","? Вопрос"],SN={S:"подлежащее",A:"вспомогательный",V:"глагол",X:"остальное"};
const IRR={go:["went","goes"],have:["had","has"],do:["did","does"],see:["saw","sees"],eat:["ate","eats"],drink:["drank","drinks"],write:["wrote","writes"],take:["took","takes"],make:["made","makes"],buy:["bought","buys"],come:["came","comes"],give:["gave","gives"],know:["knew","knows"],get:["got","gets"],run:["ran","runs"],sit:["sat","sits"],sleep:["slept","sleeps"],swim:["swam","swims"],drive:["drove","drives"],meet:["met","meets"],say:["said","says"],tell:["told","tells"],think:["thought","thinks"],bring:["brought","brings"],speak:["spoke","speaks"],read:["read","reads"]};
function forms(b){if(IRR[b])return{p:IRR[b][0],s:IRR[b][1],known:1};
 return{s:/(s|sh|ch|x|z|o)$/.test(b)?b+"es":/[^aeiou]y$/.test(b)?b.slice(0,-1)+"ies":b+"s",p:/e$/.test(b)?b+"d":/[^aeiou]y$/.test(b)?b.slice(0,-1)+"ied":b+"ed",known:0}}
const xs=(L,k)=>L.x.replace(/\{p\}/g,P[k].po);
function build(t,y,k,L){const per=P[k],s=["S",per.p],b=["V",L.b];let r;
 if(t==0)r=[[s,["V",L.p]],[s,["A","didn't"],b],[["A","Did"],s,b]][y];
 if(t==1)r=[[s,["V",per.s3?L.s:L.b]],[s,["A",per.s3?"doesn't":"don't"],b],[["A",per.s3?"Does":"Do"],s,b]][y];
 if(t==2)r=[[s,["A","will"],b],[s,["A","won't"],b],[["A","Will"],s,b]][y];
 return r.concat([["X",xs(L,k)]]).filter(a=>a[1]).map(a=>({t:a[0],w:a[1]}))}
const norm=s=>s.toLowerCase().replace(/[’`]/g,"'").replace(/([\p{L}]+)'ll\b/gu,"$1 will").replace(/[.!?,]/g,"").replace(/\b(do|does|did) not\b/g,"$1n't").replace(/\bwill not\b/g,"won't").replace(/\s+/g," ").trim();
const toks=s=>norm(s).split(" ").filter(Boolean);
function diff(sx,v){const u=toks(v),marks=[],bad=[];let p=0;
 sx.forEach(s=>{const n=toks(s.w).length,g=u.slice(p,p+n).join(" ");p+=n;const o=g==norm(s.w);marks.push(o?"good":"err");if(!o)bad.push(SN[s.t])});
 if(p<u.length&&!bad.length)bad.push("лишние слова");
 return{marks,bad,same:bad.length&&[...u].sort().join()==toks(sx.map(s=>s.w).join(" ")).sort().join()}}
function init(){const all=[];for(let t=0;t<3;t++)for(let y=0;y<3;y++)Object.keys(P).filter(k=>k!=="it").forEach(k=>{for(let lx=0;lx<LEX0.length;lx++)all.push([t,y,k,lx])});for(let i=all.length-1;i>0;i--){const j=ri(i+1);[all[i],all[j]]=[all[j],all[i]];}
 return{table:true,lex:LEX0.map(l=>({...l})),names:{he:["Tom","Sasha"],she:["Sara","Susan"]},alt:{},cards:all.slice(0,100).map((c,i)=>{let[t,y,k,lx]=c;return{t,y,k,lx,s:i<50?"a":"r",e:0}})}}
let D=null;try{D=JSON.parse(localStorage.getItem("pf4"))}catch(e){}
if(!D||!D.cards)D=init();
if(D.cards.filter(c=>!D.lex[c.lx]?.own&&c.k!=='it').length<100){const seen=new Set(D.cards.map(c=>[c.k,c.lx,c.t,c.y].join("|")));for(const c of init().cards){if(D.cards.filter(x=>!D.lex[x.lx]?.own&&x.k!=='it').length>=100)break;const k=[c.k,c.lx,c.t,c.y].join("|");if(!seen.has(k)){c.s="r";D.cards.push(c);seen.add(k)}}}
// Preserve learned cards; introduce first-person questions into available reserve slots.
for(let t=0;t<3;t++){if(!D.cards.some(c=>c.k==="I"&&c.y===2&&c.t===t&&!D.lex[c.lx]?.own)){const c=D.cards.find(c=>c.s==="r"&&!D.lex[c.lx]?.own&&c.k!=="it"&&!(c.k==="I"&&c.y===2));if(c){c.t=t;c.y=2;c.k="I";c.e=0;delete c.st}}}
function ensureItCards(d){let lx=d.lex.findIndex(l=>l.b==="work"&&l.x==="properly"&&!l.own);if(lx<0){lx=d.lex.length;d.lex.push({b:"work",p:"worked",s:"works",x:"properly",own:0})}for(let t=0;t<3;t++)for(let y=0;y<3;y++)if(!d.cards.some(c=>c.k==="it"&&c.lx===lx&&c.t===t&&c.y===y))d.cards.push({k:"it",lx,t,y,s:"r",e:0});}
ensureItCards(D);
let promptLanguage="short";try{const p=localStorage.getItem("sf-prompt-language");if(["ru","en","short"].includes(p))promptLanguage=p}catch(e){}
function setPromptLanguage(v){if(!["ru","en","short"].includes(v))return;promptLanguage=v;try{localStorage.setItem("sf-prompt-language",v)}catch(e){}clearPreloads();const cards=lessonCards();document.querySelectorAll("[data-task-preview]").forEach(el=>{const c=cards[Number(el.dataset.taskPreview)];if(c)el.textContent=taskPrompt(c)});if(S?.q?.length&&$("#taskText")){$("#taskText").textContent=taskPrompt(cur());$("#taskText").lang=promptLanguage==="ru"?"ru":"en";$("#taskLabel").textContent=taskLabel(cur());if(S.hf||S.paused)S.promptPending=true;if($("#speechHint"))$("#speechHint").textContent=speechHint()}}
function promptLanguageSelect(){return `<label class="fld">Режим задания<select id="promptLanguage" onchange="setPromptLanguage(this.value)"><option value="ru" ${promptLanguage==="ru"?"selected":""}>Русский · перевод на английский</option><option value="en" ${promptLanguage==="en"?"selected":""}>English · построение предложения</option><option value="short" ${promptLanguage==="short"?"selected":""}>English · короткие задания</option></select></label>`}
const save=()=>{try{localStorage.setItem("pf4",JSON.stringify(D));window.sfSyncChanged?.()}catch(e){}};
const Lx=c=>D.lex[c.lx],sl=c=>build(c.t,c.y,c.k,Lx(c)),full=c=>sl(c).map(s=>s.w).join(" "),sent=c=>cap(full(c))+(c.y==2?"?":"."),key=c=>[c.k,c.lx,c.t,c.y].join("|");
const lessonCards=()=>D.cards.filter(c=>!Lx(c).own);
const stats=()=>{const a=lessonCards(),f=s=>a.filter(c=>c.s==s).length;return{l:f("l"),a:f("a"),r:f("r"),n:a.length}};
const who=k=>{const a=P[k].w.concat(D.names[k]||[]);return a[ri(a.length)]};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"}[c]));
const chips=(sx,marks)=>`<div class="chips">${sx.map((s,i)=>`<div class="chip ${marks?marks[i]:s.t}" ${marks?"":`data-t="${esc(sx.map(x=>x.w).join(" "))}" onclick="speak(this.dataset.t)"`}>${marks&&marks[i]=="err"?"?":esc(s.w)}<small>${SN[s.t]}</small></div>`).join("")}</div>`;
let S=null,rec=null,ron=false;
const NAV=[["home","📚","Уроки"],["words","✍️","Слова"],["exam","🎯","Экзамен"],["stats_","📊","Итоги"]];
function view(h,d,tab,route=tab){trackRoute(route);stopRec();if(!d)cancelAudio();$("#app").className=d?"d":"";$("#app").innerHTML=h;$("#prog").style.display=d?"block":"none";
 const n=$("#nav");n.style.display=d?"none":"flex";n.innerHTML=NAV.map(x=>`<button class="${x[0]==tab?"on":""}" onclick="${x[0]}()"><span>${x[1]}</span>${x[2]}</button>`).join("");scrollTo(0,0);window.sfUpdateScreen?.(route==="home");window.sfSyncScreen?.(route)}
function home(){if(S?.hf||S?.paused)hfStop(1);cancelAudio();const x=stats(),pc=Math.round(x.l/x.n*100);
 view(`<header class="home-head"><h1>SpeakSkill</h1><button class="settings-icon" onclick="audioSettings()" aria-label="Настройки аудио" title="Настройки аудио"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="var(--bg1)"/><circle cx="16" cy="12" r="2" fill="var(--bg1)"/><circle cx="10" cy="18" r="2" fill="var(--bg1)"/></svg></button><button class="settings-icon account-icon" onclick="accountSettings()" aria-label="Учётная запись" title="Учётная запись"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20v-1.5a7.5 7.5 0 0 1 15 0V20"/></svg><i id="accountDot" hidden></i></button></header>
 ${isInstalledApp()?'':'<button class="btn g install-browser" onclick="installApp()">Установить приложение</button>'}
 <button class="card ls" onclick="lesson()"><span class="tag">Урок 1</span><h2>Simple tenses</h2><div class="bar"><i style="width:${pc}%;background:var(--ok)"></i></div><span class="mk">выучено ${x.l} из ${x.n} · ${pc>=90?"освоен 🎉":"цель 90%"}</span></button>
 ${["Continuous (вопрос «что ты делаешь сейчас»)","Perfect","Modal verbs"].map((n,i)=>`<div class="card ls off"><span class="tag">Урок ${i+2}</span><h2>${n}</h2><span class="mk">В разработке</span></div>`).join("")}`,0,"home")}

function lessonInfoMarkup(session=false){
 const cards=session&&S?.cs?S.cs:lessonCards(),words=[...new Map(cards.map(c=>[c.lx,Lx(c)])).values()];
 const tr=l=>l.ru||((RU_LEX[l.b+'|'+l.x]||[]).slice(0,2).join(' '))||(l.b==='work'&&l.x==='properly'?'работать исправно':'');
 const rows=words.map(l=>`<div class="lesson-word"><div><b>${esc([l.b,l.x.replace(/\{p\}/g,'my')].filter(Boolean).join(' '))}</b><small>${esc([l.b,l.p,l.s].join(' · '))}</small>${tr(l)?`<small>${esc(tr(l))}</small>`:''}</div><button class="task-play" type="button" data-t="${esc([l.b,l.x.replace(/\{p\}/g,'my')].filter(Boolean).join(' '))}" onclick="playLessonWord(this.dataset.t)" aria-label="Озвучить слово">▶</button></div>`).join('');
 return `<section id="lessonInfo" class="lesson-notes" hidden role="dialog" aria-modal="true"><div class="notes-page"><div class="quick-header"><button class="back" onclick="closeLessonInfo()">‹</button><b>Урок 1 · Simple tenses</b></div><div class="notes-tabs"><button class="btn g" onclick="notesTab('rules')">Конспект</button><button class="btn g" onclick="notesTab('builder')">Конструктор</button><button class="btn g" onclick="notesTab('words')">Слова</button></div><div data-notes="rules"><h3>Порядок слов</h3><p>В английском порядок слов сравнительно строгий: подлежащее, глагол, дополнение. В вопросе вспомогательный глагол обычно стоит перед подлежащим.</p><div class="notes-pattern">Кто → Действие → Что / кого → Где → Когда</div><p>Daniel reads books at home every day.</p><table class="notes-table"><tr><th>Время</th><th>+</th><th>−</th><th>?</th></tr><tr><th>Past</th><td>S + V2</td><td>S + didn't + V1</td><td>Did + S + V1?</td></tr><tr><th>Present</th><td>S + V1 / Vs</td><td>S + don't / doesn't + V1</td><td>Do / Does + S + V1?</td></tr><tr><th>Future</th><td>S + will + V1</td><td>S + won't + V1</td><td>Will + S + V1?</td></tr></table><p>V1 — начальная форма, V2 — прошедшая. В Present Simple с he, she, it и одним именем добавляем -s/-es. После do, does, did и will используем V1.</p><h3>Когда и где?</h3><p>Обстоятельство времени обычно ставится в конце или начале: Yesterday, Misha worked at home. Наречия частоты обычно стоят перед смысловым глаголом: Masha often reads books.</p><p>Эта схема относится к обычным смысловым глаголам; to be изучается отдельно.</p></div><div data-notes="builder" hidden><h3>Конструктор предложения</h3><div class="notes-selects">${[['nt','Время',['Present','Past','Future']],['nk','Тип',['Statement','Negative','Question']],['ns','Кто',['I','You','He','She','It','We','They','Sasha','Masha','Misha','Dasha','Daniel']],['nv','Действие',['work','cook dinner','read books','visit friends','go']],['np','Где',['—','at home','in London']],['nw','Когда',['—','every day','yesterday','tomorrow','last week','next week']],['npos','Позиция времени',['End','Beginning']]].map(([id,label,opts])=>'<label class="fld">'+label+'<select id="'+id+'" onchange="paintNotesBuilder()">'+opts.map(v=>'<option>'+v+'</option>').join('')+'</select></label>').join('')}</div><div id="notesSentence" class="notes-sentence"></div><p id="notesWarning" class="mk"></p><button class="btn g" onclick="speak(document.querySelector('#notesSentence').textContent)">▶ Прослушать</button></div><div data-notes="words" hidden><h3>Слова урока</h3>${rows}</div></div></section>`
}
function notesTab(tab){document.querySelectorAll('[data-notes]').forEach(el=>el.hidden=el.dataset.notes!==tab);if(tab==='builder')paintNotesBuilder()}
function notesBuild(t,k,s,v,p,w,pos){const third=!['I','You','We','They'].includes(s),forms={'work':['works','worked'],'cook dinner':['cooks dinner','cooked dinner'],'read books':['reads books','read books'],'visit friends':['visits friends','visited friends'],'go':['goes','went']};const [vs,v2]=forms[v];const aux=t==='Past'?'did':t==='Future'?'will':third?'does':'do';let parts=k==='Question'?[aux,s,v]:k==='Negative'?[s,aux==='will'?"won't":aux+"n't",v]:[s,...(t==='Future'?['will',v]:[t==='Past'?v2:third?vs:v])];if(p!=='—')parts.push(p);if(w!=='—'){if(pos==='Beginning')parts.unshift(w+',');else parts.push(w)}let result=parts.join(' ');return result[0].toUpperCase()+result.slice(1)+(k==='Question'?'?':'.')}
function paintNotesBuilder(){const vals=['nt','nk','ns','nv','np','nw','npos'].map(id=>$('#'+id).value);$('#notesSentence').textContent=notesBuild(...vals);const [t,,,,,w]=vals;$('#notesWarning').textContent=(['yesterday','last week'].includes(w)&&t!=='Past'||['tomorrow','next week'].includes(w)&&t!=='Future')?'Для этого базового упражнения выбери подходящее время. В реальной речи возможны другие сочетания.':''}
function toggleLessonInfo(){const p=$('#lessonInfo');if(!p||!p.hidden)return;if(S?.hf){S.resumeNotes=true;hfPause()}else{cancelAudio();stopRec()}trackRoute('lesson-notes');p.hidden=false;document.body.classList.add('lesson-settings-open');notesTab('rules')}
function closeLessonInfo(fromHistory=false){const p=$('#lessonInfo');if(!p||p.hidden)return;if(!fromHistory&&history.state?.sfPath?.at(-1)==='lesson-notes'){history.back();return}cancelAudio();p.hidden=true;document.body.classList.remove('lesson-settings-open');if(S?.resumeNotes){S.resumeNotes=false;hfResume()}}
function playLessonWord(t){if(S?.hf&&$('#in'))hfPause();else stopRec();speak(t)}

function lesson(){const x=stats(),pc=Math.round(x.l/x.n*100),all=x.a+x.r==0;
 view(`<div class="top"><button class="back" onclick="home()">‹</button><span class="tag">Урок 1 · Simple tenses</span></div>
 <div class="card"><div class="big">${pc}%</div><div class="bar"><i style="width:${x.l/x.n*100}%;background:var(--ok)"></i><i style="width:${x.a/x.n*100}%;background:var(--acc)"></i></div>
 <div class="stat"><span>✓ выучено <b>${x.l}</b></span><span>в наборе <b>${x.a}</b></span><span>запас <b>${x.r}</b></span></div>
 <p class="sub" style="margin:12px 0 0">${pc>=90?"Тема освоена 🎉 (≥90%).":"Освоена при ≥90% выученных."} Без единой ошибки: карточка уходит, на её место приходит случайная из запаса. Твои слова подмешиваются сами.</p></div>
 <button class="btn" onclick="${all?"resetL()":"startS('lesson')"}">${all?"Начать урок заново":"Начать сессию"}</button>
 <button class="btn g" style="margin-top:10px" onclick="startS('lesson',1)" ${all?"disabled":""}>🎧 Без рук: слушай и говори</button>
 <div class="row"><button class="btn g" onclick="words()">＋ Своё слово</button><button class="btn g" onclick="resetL()">Заново</button></div>
 <button class="btn g" onclick="toggleLessonInfo()">Конспект урока</button>${lessonInfoMarkup()}${promptLanguageSelect()}<label class="fld" style="display:flex;gap:8px;align-items:center"><input type="checkbox" ${D.table?"checked":""} onchange="D.table=this.checked;save()"> Показывать таблицу-подсказку</label>
 <div class="card" style="margin-top:14px"><details><summary>Карточки урока (${x.n})</summary>${lessonCards().map((c,i)=>`<div class="li"><span class="dot ${c.s}"></span><span data-task-preview="${i}">${esc(taskPrompt(c))}</span><span class="mk">${c.e?"✗"+c.e:""}</span></div>`).join("")}</details></div>`,0,"home","lesson")}
function resetL(){if(!confirm("Сбросить прогресс урока и начать заново?"))return;const a=lessonCards();a.forEach(c=>{c.s="r";c.e=0});a.sort(rnd).slice(0,50).forEach(c=>c.s="a");save();lesson()}
function ensureOwn(){D.lex.forEach((L,i)=>{if(!L.own)return;let n=D.cards.filter(c=>c.lx==i&&c.s=="a").length,g=0;
 while(n<3&&g++<80){const t=ri(3),y=ri(3),ks=Object.keys(P).filter(k=>k!=="it"),k=ks[ri(ks.length)],c={t,y,k,lx:i,s:"a",e:0};if(!D.cards.some(d=>key(d)==key(c))){D.cards.push(c);n++}}})}
function startS(m,hf){let cs;
 if(m=="exam")cs=D.cards.filter(c=>c.s!="r").sort((a,b)=>(b.e-a.e)+(Math.random()-.5)*2).slice(0,50);
 else if(m=="dlg"){const o=D.lex.map((l,i)=>l.own?i:-1).filter(i=>i>=0);if(!o.length)return words();cs=Array.from({length:10},()=>({t:ri(3),y:2,k:"you",lx:o[ri(o.length)],dlg:1,e:0}))}
 else{ensureOwn();const ow=D.cards.filter(c=>c.s=="a"&&Lx(c).own).slice(0,15),a=D.cards.filter(c=>c.s=="a"&&!Lx(c).own),r=D.cards.filter(c=>c.s=="r"&&!Lx(c).own).sort(rnd);
  while(ow.length+a.length<50&&r.length){const c=r.pop();c.s="a";a.push(c)}cs=ow.concat(a.slice(0,50-ow.length))}
 if(!cs.length)return lesson();cs.sort(rnd).forEach(c=>c.st="new");S={cs,q:cs.map((_,i)=>i),names:cs.map(c=>characterName(c)||who(c.k)),tries:0,mode:"ask",m,hf:hf?1:0,tok:0};if(hf)wake();save();card()}
const cur=()=>S.cs[S.q[0]];
const TI=[["⏪","Past","#9b6bff"],["⏺","Present","#f2b24a","#1b1630"],["⏩","Future","#19c3c3","#1b1630"]],YI=[["＋","Say","#2fbf71","#1b1630"],["✕","Deny","#ff5d5d"],["?","Ask","#4c8dff"]];
const tile=x=>`<div class="tile" style="background:${x[2]};color:${x[3]||"#fff"}"><b>${x[0]}</b>${x[1]}</div>`;
const tiles=c=>`<div class="tiles">${c.dlg?"":tile(YI[c.y])}${tile(TI[c.t])}</div>`;

// Russian prompts, generated from the same grammatical card (no changes to learned state).
const RU_T=['Прошедшее','Настоящее','Будущее'],RU_Y=['Утверждение','Отрицание','Вопрос'],RU_ORDER_T=[2,1,0],RU_ORDER_Y=[2,0,1];
const RU_SUB={I:'Я',you:'Ты',he:'Он',she:'Она',we:'Мы',they:'Они',it:'Оно (устройство)'};
const RU_LEX={
 'work|here':['работать','здесь','работаю','работаешь','работает','работает','работаем','работают','работал','работала','работали','поработать'],
 'live|in London':['жить','в Лондоне','живу','живёшь','живёт','живёт','живём','живут','жил','жила','жили','жить'],
 'play|football':['играть','в футбол','играю','играешь','играет','играет','играем','играют','играл','играла','играли','играть'],
 'read|books':['читать','книги','читаю','читаешь','читает','читает','читаем','читают','читал','читала','читали','читать'],
 'speak|English':['говорить','по-английски','говорю','говоришь','говорит','говорит','говорим','говорят','говорил','говорила','говорили','говорить'],
 'cook|dinner':['готовить','ужин','готовлю','готовишь','готовит','готовит','готовим','готовят','готовил','готовила','готовили','готовить']
};
const RU_NAMES={Tom:'Том',Sasha:'Саша',Sara:'Сара',Susan:'Сьюзан','James Wilson':'Джеймс Уилсон',Daniel:'Дэниел','Michael Brown':'Майкл Браун',Oliver:'Оливер','David Miller':'Дэвид Миллер','Emma Wilson':'Эмма Уилсон','Olivia Brown':'Оливия Браун',Alice:'Элис','Emily Miller':'Эмили Миллер'};
function ruPrompt(c){
 const L=Lx(c),k=c.k,name=characterName(c),sub=name?(RU_NAMES[name]||name):RU_SUB[k],row=RU_LEX[L.b+'|'+L.x];
 const mark=['вчера','каждый день','завтра'][c.t],neg=c.y===1?'не ':'',question=c.y===2?'?':'.';
 if(k==='it'&&L.b==='work'&&L.x==='properly')return 'Устройство '+neg+['работало','работает','будет работать'][c.t]+' исправно '+mark+question+' (it)';
 if(!row){const phrase=L.ru?.trim()||[L.b,xs(L,k)].filter(Boolean).join(' ');return (c.dlg?'Ответь о себе: ': '')+sub+' · '+phrase+' · '+RU_T[c.t].toLowerCase()+' · '+RU_Y[c.y].toLowerCase()+question}
 const ix=Object.keys(RU_SUB).indexOf(k);let verb;
 if(c.t===0)verb=k==='I'||k==='you'?row[8]+'(а)':row[k==='she'?9:k==='we'||k==='they'?10:8];
 else if(c.t===1)verb=row[2+ix];
 else verb=['буду','будешь','будет','будет','будем','будут'][ix]+' '+row[0];
 return sub+' '+neg+verb+' '+row[1]+' '+mark+question;
}
function taskPrompt(c){return promptLanguage==='short'?compactPrompt(c):promptLanguage==='en'?promptText(c):ruPrompt(c)}
function taskLabel(c){return c.dlg?'Ответь о себе на английском':promptLanguage==='ru'?'Переведи на английский':'Build a sentence'}
function grammarTable(c,th){
 return `<table id="tb" class="grammar-matrix ${th?'':'hide'}"><thead><tr><th></th>${RU_ORDER_Y.map(y=>`<th>${RU_Y[y]}</th>`).join('')}</tr></thead><tbody>${RU_ORDER_T.map(t=>`<tr><th scope="row">${RU_T[t]}</th>${RU_ORDER_Y.map(y=>`<td class="${t===c.t&&y===c.y?'on':''}" aria-label="${RU_T[t]+' '+RU_Y[y]}">${t===c.t&&y===c.y?'●':'—'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function card(){S.resumeQuick=false;cancelAudio();if(S.hf){S.tok++}const c=cur(),L=Lx(c);S.tries=0;S.mode="ask";S.manualPaused=false;S.promptPending=false;S.wh=characterName(c)||S.names[S.q[0]];const th=!c.dlg&&D.table;
 view(`<div class="top"><button class="back" onclick="goBack()">‹</button><span class="tag">${{lesson:"Simple tenses",exam:"Экзамен",dlg:"Диалог"}[S.m]}${L.own?" · моё слово":""}</span><button class="lnk" onclick="fix()">⚑ исправить</button><button class="lnk" onclick="D.table=!D.table;save();$('#tb')&&$('#tb').classList.toggle('hide')">таблица</button></div>
 <details class="lesson-menu"><summary aria-label="Меню урока">Меню урока <span>⌄</span></summary><div class="lesson-tools"><button class="btn g" id="quickToggle" type="button" aria-expanded="false" aria-controls="lessonQuick" onclick="openQuickSettings()">⚙ Настройки</button><button class="btn g" type="button" onclick="toggleLessonInfo()">ⓘ Об уроке</button></div></details>${quickSettingsMarkup()}
 <div class="card task-card"><div class="task-heading"><div class="tag" id="taskLabel">${taskLabel(c)}</div><button type="button" class="task-play" onclick="playCurrentTask()" aria-label="Озвучить задание" title="Озвучить задание · Ctrl + Space"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5ZM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg></button></div><div class="task russian-task" id="taskText" lang="${promptLanguage==="ru"?"ru":"en"}">${esc(taskPrompt(c))}</div>
 ${c.dlg?'':grammarTable(c,th)}</div>${lessonInfoMarkup(true)}
 ${S.hf?'<div class="row"><button class="btn g" onclick="hfPause()" title="Alt + Space">⏸ Пауза</button><button class="btn g" onclick="hfRepeat()">🔊 Повторить</button></div><div class="mk" id="speechHint" style="margin-top:8px"></div>':S.paused?'<div class="row"><button class="btn" onclick="hfResume()">▶ Продолжить без рук</button></div>':""}<div class="iw"><input id="in" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Скажи в микрофон или напиши…"><button class="er" onclick="erase()" aria-label="Стереть">✕</button></div>
 <div id="fb"></div><div class="row" id="act"></div>
 <div class="micwrap"><button class="mic mic-wide" id="mic" aria-label="Говорить" title="Space — начать или перезапустить запись"><span class="mic-symbol">🎤</span><span class="mic-meter mic-wave" id="micMeter" data-state="off" aria-hidden="true"><i style="--amp:0.43;--delay:0.000s;--speed:0.62s"></i><i style="--amp:0.51;--delay:-0.057s;--speed:0.74s"></i><i style="--amp:0.58;--delay:-0.114s;--speed:0.86s"></i><i style="--amp:0.65;--delay:-0.171s;--speed:0.98s"></i><i style="--amp:0.72;--delay:-0.228s;--speed:1.10s"></i><i style="--amp:0.78;--delay:-0.285s;--speed:0.62s"></i><i style="--amp:0.84;--delay:-0.342s;--speed:0.74s"></i><i style="--amp:0.88;--delay:-0.399s;--speed:0.86s"></i><i style="--amp:0.93;--delay:-0.456s;--speed:0.98s"></i><i style="--amp:0.96;--delay:-0.513s;--speed:1.10s"></i><i style="--amp:0.98;--delay:-0.570s;--speed:0.62s"></i><i style="--amp:1.00;--delay:-0.627s;--speed:0.74s"></i><i style="--amp:1.00;--delay:-0.684s;--speed:0.86s"></i><i style="--amp:1.00;--delay:-0.741s;--speed:0.98s"></i><i style="--amp:0.98;--delay:-0.798s;--speed:1.10s"></i><i style="--amp:0.96;--delay:-0.855s;--speed:0.62s"></i><i style="--amp:0.93;--delay:-0.912s;--speed:0.74s"></i><i style="--amp:0.88;--delay:-0.969s;--speed:0.86s"></i><i style="--amp:0.84;--delay:-1.026s;--speed:0.98s"></i><i style="--amp:0.78;--delay:-1.083s;--speed:1.10s"></i><i style="--amp:0.72;--delay:-1.140s;--speed:0.62s"></i><i style="--amp:0.65;--delay:-1.197s;--speed:0.74s"></i><i style="--amp:0.58;--delay:-1.254s;--speed:0.86s"></i><i style="--amp:0.51;--delay:-1.311s;--speed:0.98s"></i><i style="--amp:0.43;--delay:-1.368s;--speed:1.10s"></i></span><span class="mk" id="micSignal">Микрофон выключен</span><span class="tag" id="ml">Нажми и говори</span></button></div>`,1,null,"session");
 $("#in").addEventListener("keydown",e=>{if(e.key==="Enter")check()});acts();mic();prog();if(S.hf){$("#speechHint").textContent=speechHint();hfRun()}else if(!S.paused&&normalPromptAuto)playCurrentTask();prepareWindow()}
function fix(){const c=cur(),a=prompt("Как правильно сказать? (сохраню как допустимый вариант)",c.dlg?"":sent(c));if(!a||!a.trim())return;
 (D.alt[key(c)]=D.alt[key(c)]||[]).push(norm(a));save();$("#fb").innerHTML='<div class="msg ok">Вариант принят: засчитаю его как верный</div>'}
function erase(){if(S.hf){hfRetry();return}stopRec();$("#in").value="";if(S.mode!="ok")$("#fb").innerHTML="";$("#ml").textContent="Стёрто — диктуй снова";$("#in").focus()}
function restartSpeech(){if(!S||S.mode==="ok")return;if(S.paused){hfResume();return}if(S.hf){hfRetry();return}const resume=S.manualPaused;S.manualPaused=false;cancelAudio();stopRec();if(!resume){$("#in").value="";$("#fb").innerHTML=""}startManualSpeech()}
function startManualSpeech(){if(!S||S.mode==="ok")return;if(isLocalCaptureEngine())startSelectedLocal(null,false);else startBrowserRecognition(null,false)}
function acts(){const micButton=$("#mic");if(micButton)micButton.disabled=S.mode==="ok";$("#act").innerHTML=S.mode=="ok"?`<button class="btn" onclick="next()">Дальше →</button>`:S.tries>=2?`<button class="btn g" onclick="skip()">Пропустить</button><button class="btn g" onclick="reveal()">Показать</button><button class="btn" onclick="erase()">Ещё раз</button>`:`<button class="btn" onclick="check()">Проверить</button>`}
function pick(c,v){if(c.dlg){const A=build(c.t,0,"I",Lx(c)),B=build(c.t,1,"I",Lx(c)),a=diff(A,v),b=diff(B,v);return a.bad.length<=b.bad.length?{sx:A,d:a}:{sx:B,d:b}}const marker=MK[c.t].toLowerCase(),n=norm(v);let best=null;for(const sx of answerVariants(c)){const expected=norm(sx.map(s=>s.w).join(" "));const inputs=new Set([n]);if(!(" "+expected+" ").includes(" "+marker+" ")){const variations=c.t===1?[marker,"everyday"]:[marker];for(const m of variations){if(n.endsWith(" "+m))inputs.add(n.slice(0,-m.length-1));if(n.startsWith(m+" "))inputs.add(n.slice(m.length+1));}}for(const input of inputs){const d=diff(sx,input);if(!best||d.bad.length<best.d.bad.length)best={sx,d};if(!d.bad.length)return best}}return best}
function check(silent=false){if(!silent&&finishSpeechForCheck())return;if(S.hf&&!silent){hfJudge(S.tok);return}const c=cur(),v=visibleSpeech($("#in").value);$("#in").value=v;if(!v.trim()||S.mode=="ok")return;stopRec();
 const{sx,d}=pick(c,v),fb=$("#fb"),al=(D.alt[key(c)]||[]).includes(norm(v));
 if(!d.bad.length||al){if(S.tries==0&&c.st!="bad"){c.st="ok";if(S.m=="lesson")c.s="l"}S.mode="ok";fb.innerHTML=`<div class="msg ok">Верно ✓</div>`+chips(sx)+variantButtons(c,sx);if(!silent)saySequence(al?[v]:feedbackAnswers(c,sx),null,cardVoice(c))}
 else{S.tries++;if(c.st!="bad"){c.st="bad";c.e++;if(S.m=="exam"&&c.s=="l")c.s="a"}fb.innerHTML=S.tries===1?`<div class="msg bad">Не совсем так. Попробуй ещё раз.</div>`:`<div class="msg bad">Правильный вариант:</div>`+chips(sx)+variantButtons(c,sx);if(!silent)saySequence(S.tries===1?["Not quite.","Try again."]:["Not quite.","The answer is.",...feedbackAnswers(c,sx),"Try again."],null,cardVoice(c))}
 save();acts();prog()}
function reveal(){const c=cur(),sx=c.dlg?build(c.t,0,"I",Lx(c)):sl(c);if(S.hf){stopRec();hfCommand('show',S.tok);return}$("#fb").innerHTML=`<div class="msg">Образец (нажми — услышишь), потом повтори вслух:</div>`+chips(sx)+variantButtons(c,sx);saySequence(feedbackAnswers(c,sx),null,cardVoice(c));$("#in").value=""}
function skip(){S.q.push(S.q.shift());card()}
function next(){S.q.shift();S.q.length?card():finish()}
function finish(){if(S.hf||S.paused)hfStop(1);clearPreloads();const n=S.cs.length,ok=S.cs.filter(c=>c.st=="ok").length,x=stats(),pc=Math.round(ok/n*100),ls=S.m=="lesson";
 view(`<div class="top"><span class="tag">${ls?"Сессия":S.m=="exam"?"Экзамен":"Диалог"} завершён</span></div><div class="card"><div class="big">${pc}%</div>
 <p class="sub" style="text-align:center;margin:0">${pc>=90?"Порог 90% взят 🎉":"Порог 90% не взят"}${S.m=="exam"&&pc<90?" — ошибочные вернулись в набор":""}</p>
 <div class="stat"><span>верно с 1-й <b>${ok}</b></span><span>с ошибкой <b>${n-ok}</b></span>${ls?`<span>в запасе <b>${x.r}</b></span>`:""}</div></div>
 ${ls&&x.l/x.n>=.9?`<div class="msg ok" style="margin:0 0 10px">Урок освоен: ${x.l} из ${x.n} 🎉</div>`:""}
 ${ls?`<button class="btn" onclick="startS('lesson')">Продолжить</button><div class="row"><button class="btn g" onclick="resetL()">Урок заново</button><button class="btn g" onclick="lesson()">К уроку</button></div>`:`<button class="btn" onclick="startS('${S.m}')">Ещё раз</button><div class="row"><button class="btn g" onclick="home()">К урокам</button></div>`}`,0,"home","finish")}
function prog(){const n=S.cs.length,ok=S.cs.filter(c=>c.st=="ok").length,bad=S.cs.filter(c=>c.st=="bad").length;
 $("#prog .pi").innerHTML=`<div class="seg">${S.cs.map(c=>`<i class="${c.st=="new"?"":c.st}"></i>`).join("")}<span class="mark"></span></div>
 <div class="stat"><span>✓ <b>${ok}</b> &nbsp; ✗ <b>${bad}</b> &nbsp; осталось <b>${S.q.length}</b></span><span>сессия <b>${Math.round(ok/n*100)}%</b> из 90%</span></div>`}
function exam(){const n=D.cards.filter(c=>c.s!="r").length;
 view(`<h1>Экзамен</h1><p class="sub">50 карточек из всех пройденных уроков и твоих слов. Чаще попадаются те, где были ошибки. Порог 90%. Выученная карточка с ошибкой возвращается в набор.</p>
 <div class="card"><span class="mk">доступно карточек: <b>${n}</b></span></div><button class="btn" onclick="startS('exam')" ${n<10?"disabled":""}>Начать экзамен</button><button class="btn g" style="margin-top:10px" onclick="startS('exam',1)" ${n<10?"disabled":""}>🎧 Экзамен без рук</button>`,0,"exam")}
function stats_(){const g=[0,1,2].map(y=>[0,1,2].map(t=>D.cards.filter(c=>c.t==t&&c.y==y).reduce((s,c)=>s+c.e,0))),mx=Math.max(1,...g.flat()),top=D.cards.filter(c=>c.e).sort((a,b)=>b.e-a.e).slice(0,5),x=stats();
 view(`<h1>Итоги</h1><p class="sub">Выучено в уроке: ${x.l} из ${x.n}. Своих слов: ${D.lex.filter(l=>l.own).length}.</p>
 <div class="card"><div class="tag">Карта ошибок</div><table class="grammar-matrix"><tr><th></th>${RU_ORDER_Y.map(y=>`<th>${RU_Y[y]}</th>`).join("")}</tr>${RU_ORDER_T.map(t=>`<tr><th scope="row">${RU_T[t]}</th>${RU_ORDER_Y.map(y=>`<td style="background:rgba(255,122,122,${g[y][t]/mx*.6});color:var(--tx)">${g[y][t]}</td>`).join("")}</tr>`).join("")}</table></div>
 <div class="card"><div class="tag">Чаще всего ошибки</div>${top.length?top.map(c=>`<div class="li"><span class="dot"></span><span>${esc(sent(c))}</span><span class="mk">✗${c.e}</span></div>`).join(""):'<span class="mk">Ошибок пока нет</span>'}</div>`,0,"stats_")}
function words(){const own=D.lex.map((l,i)=>[l,i]).filter(a=>a[0].own);
 view(`<h1>Мои слова</h1><p class="sub">Добавь глагол и дополнение. Приложение само подставит he / she / группу и спросит про прошлое, настоящее и будущее. Твои слова выпадают чаще.</p>
 <div class="card"><label class="fld">Глагол<input id="cv" type="text" placeholder="maintain" oninput="upd()" autocapitalize="none"></label>
 <label class="fld">Дополнение (my меняется по лицу)<input id="cx" type="text" placeholder="my bike in good condition" oninput="upd()" autocapitalize="none"></label>
 <label class="fld">Русский перевод (инфинитив + дополнение)<input id="cru" type="text" placeholder="поддерживать велосипед в хорошем состоянии" oninput="upd()"></label><div id="pv" style="margin-top:10px"><span class="mk">Введи глагол — покажу примеры.</span></div><button class="btn" id="add" onclick="addW()" style="margin-top:12px" disabled>Добавить слово</button><div id="ad" class="msg ok"></div></div>
 <div class="card"><div class="tag">Имена (считаются как he / she)</div><div class="row"><input id="nn" type="text" placeholder="Sara"><select id="ng"><option value="she">she</option><option value="he">he</option></select></div>
 <button class="btn g" style="margin-top:10px" onclick="addN()">Добавить имя</button><div class="mk" style="margin-top:8px">he: ${esc(D.names.he.join(", ")||"—")}<br>she: ${esc(D.names.she.join(", ")||"—")}</div></div>
 <button class="btn" onclick="startS('dlg')" ${own.length?"":"disabled"}>Диалог: 10 вопросов о тебе</button>
 <div class="card" style="margin-top:12px"><div class="tag">Мои слова (${own.length})</div>${own.map(([l,i])=>`<div class="li"><span class="dot l"></span><span>${esc(l.b)} ${esc(l.x.replace(/\{p\}/g,"my"))}</span><button class="lnk" onclick="delW(${i})">✕</button></div>`).join("")||'<span class="mk">Пока пусто</span>'}</div>`,0,"words")}
let dr=null;
function upd(){const b=$("#cv").value.trim().toLowerCase(),x=$("#cx").value.trim().replace(/\bmy\b/gi,"{p}"),pv=$("#pv"),btn=$("#add");$("#ad").textContent="";
 if(!b){dr=null;btn.disabled=true;pv.innerHTML='<span class="mk">Введи глагол — покажу примеры.</span>';return}
 const f=forms(b);dr={b,p:f.p,s:f.s,x,ru:$("#cru")?.value.trim()||"",own:1};
 const ex=[[0,0,"he"],[1,1,"she"],[2,2,"they"]].map(a=>`<div class="mk" style="margin-top:4px">${esc(cap(build(a[0],a[1],a[2],dr).map(s=>s.w).join(" ")))}${a[1]==2?"?":"."}</div>`).join("");
 pv.innerHTML=`<div class="mk">формы: ${esc(b)} / ${esc(f.p)} / ${esc(f.s)}</div>${ex}${f.known?"":'<div class="msg w">Форма по правилу — проверь написание (stop → stopped и подобные исключения не учитываю).</div>'}`;btn.disabled=false}
function addW(){if(!dr)return;if(D.lex.some(l=>l.own&&l.b==dr.b&&l.x==dr.x)){$("#ad").textContent="Такое слово уже есть";return}
 D.lex.push(dr);save();words();$("#ad").textContent="Добавлено — появится в сессиях и диалоге ✓"}
function delW(i){if(!confirm("Удалить слово и его карточки?"))return;D.lex[i].own=0;D.cards=D.cards.filter(c=>c.lx!=i);save();words()}
function addN(){const n=$("#nn").value.trim(),g=$("#ng").value;if(!n)return;const all=[...D.names.he,...D.names.she].map(x=>x.toLowerCase());if(!all.includes(n.toLowerCase())){D.names[g].push(cap(n));save()}words()}
function mic(){
 const b=$("#mic"),l=$("#ml");
 if(!isLocalCaptureEngine()&&!(window.SpeechRecognition||window.webkitSpeechRecognition)){b.style.opacity=.4;l.textContent="Голос тут не поддерживается — пиши текстом";return}
 b.onclick=restartSpeech;
}


// Session keyboard shortcuts; leave ordinary typing and native button activation intact.
document.addEventListener("keydown",e=>{if(e.code!=="Space"||e.repeat||e.isComposing||!$("#in")||!$("#mic")||!S||S.mode==="ok"||e.metaKey||e.shiftKey)return;if(e.ctrlKey&&e.altKey)return;const editable=e.target?.closest?.("input,textarea,select,[contenteditable=true]");if(!e.ctrlKey&&!e.altKey&&editable)return;if($("#lessonQuick")&&!$("#lessonQuick").hidden)return;e.preventDefault();if(e.ctrlKey){if(S.hf)hfRepeat();else if(!S.paused)playCurrentTask(false)}else if(e.altKey){if(S.hf)hfPause();else if(S.paused)hfResume();else if(S.manualPaused)restartSpeech();else{S.manualPaused=true;cancelAudio();stopRec();$("#ml").textContent="Пауза — нажми микрофон для продолжения"}}else restartSpeech()});
