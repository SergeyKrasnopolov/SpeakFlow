const $=s=>document.querySelector(s),cap=s=>s[0].toUpperCase()+s.slice(1),rnd=()=>Math.random()-.5,ri=n=>~~(Math.random()*n);
const P={I:{p:"I",s3:0,po:"my",w:["yourself"]},you:{p:"you",s3:0,po:"your",w:["your friend (talk to them)"]},he:{p:"he",s3:1,po:"his",w:["a boy"]},she:{p:"she",s3:1,po:"her",w:["a girl"]},we:{p:"we",s3:0,po:"our",w:["you and your friends"]},they:{p:"they",s3:0,po:"their",w:["a group of people"]},it:{p:"it",s3:1,po:"its",w:["a device"]}};
const LEX0=[["work","worked","works","here"],["live","lived","lives","in London"],["play","played","plays","football"],["read","read","reads","books"],["speak","spoke","speaks","English"],["cook","cooked","cooks","dinner"]].map(a=>({b:a[0],p:a[1],s:a[2],x:a[3],own:0}));
const TN=["Past","Present","Future"],MK=["yesterday","every day","tomorrow"],TY=["Say","Deny","Ask"],TR=["＋ Утверждение","− Отрицание","? Вопрос"],SN={S:"подлежащее",A:"вспомогательный",V:"глагол",X:"остальное"};
const IRR={go:["went","goes"],have:["had","has"],do:["did","does"],see:["saw","sees"],eat:["ate","eats"],drink:["drank","drinks"],write:["wrote","writes"],take:["took","takes"],make:["made","makes"],buy:["bought","buys"],come:["came","comes"],give:["gave","gives"],know:["knew","knows"],get:["got","gets"],run:["ran","runs"],sit:["sat","sits"],sleep:["slept","sleeps"],swim:["swam","swims"],drive:["drove","drives"],meet:["met","meets"],say:["said","says"],tell:["told","tells"],think:["thought","thinks"],bring:["brought","brings"],speak:["spoke","speaks"],read:["read","reads"]};
function forms(b){if(IRR[b])return{p:IRR[b][0],s:IRR[b][1],known:1};
 return{s:/(s|sh|ch|x|z|o)$/.test(b)?b+"es":/[^aeiou]y$/.test(b)?b.slice(0,-1)+"ies":b+"s",p:/e$/.test(b)?b+"d":/[^aeiou]y$/.test(b)?b.slice(0,-1)+"ied":b+"ed",known:0}}
const xs=(L,k)=>L.x.replace(/\{p\}/g,P[k].po);
function build(t,y,k,L){
 if(L.kind==='drill')return [{t:'D',w:drillFor(L)[2].slice(0,-1)}];
 if(['be','continuous','possessive','possessiveSubject','nameQuestion'].includes(L.kind))return beParts(t,y,k,L);if(L.kind==='wouldLike'){const s={t:'S',w:P[k].p},v={t:'V',w:'like'},x={t:'X',w:L.x};return y===2?[{t:'A',w:'Would'},s,v,x]:[s,{t:'A',w:y===1?"wouldn't":'would'},v,x]}if(L.kind==='whoSubject')return [{t:'S',w:'Who'},...(t===2?[{t:'A',w:'will'}]:[]),{t:'V',w:t===0?L.p:t===1?L.s:L.b},{t:'X',w:L.x}];const per=P[k],s=["S",per.p],b=["V",L.b];let r;
 if(t==0)r=[[s,["V",L.p]],[s,["A","didn't"],b],[["A","Did"],s,b]][y];
 if(t==1)r=[[s,["V",per.s3?L.s:L.b]],[s,["A",per.s3?"doesn't":"don't"],b],[["A",per.s3?"Does":"Do"],s,b]][y];
 if(t==2)r=[[s,["A","will"],b],[s,["A","won't"],b],[["A","Will"],s,b]][y];
 return (L.kind==='wh'?[['X',cap(L.wh)],...r.map(([t,w])=>[t,t==='A'?w.toLowerCase():w])]:r).concat([["X",xs(L,k)]]).filter(a=>a[1]).map(a=>({t:a[0],w:a[1]}))}

const UNITS={1:{title:'Simple Tenses',desc:'Утверждения, отрицания, вопросы, порядок слов'},2:{title:'Pronouns & Questions',desc:'Объектные местоимения, специальные вопросы, предлоги'},3:{title:'To be & More',desc:'To be, Continuous, инфинитив, принадлежность'}};
for (const [id, topic] of Object.entries(COURSE)) {
  if (!UNITS[id]) UNITS[id] = {title:topic.title, desc:topic.desc};
}
SN.D = 'фраза';
let activeUnit=1;
const UNIT1_WORDS=[
['study','studied','studies','English','учиться, изучать английский'],['love','loved','loves','music','любить музыку'],['drive','drove','drives','a car','водить машину'],['travel','traveled','travels','a lot','путешествовать'],['open','opened','opens','the door','открывать дверь'],['see','saw','sees','a friend','видеть друга'],['come','came','comes','home','приходить домой'],['go','went','goes','to work','ходить на работу'],['know','knew','knows','the answer','знать ответ'],['finish','finished','finishes','the task','заканчивать задание'],['say','said','says','hello','говорить, произносить'],['buy','bought','buys','a ticket','покупать билет'],['drink','drank','drinks','water','пить воду'],['eat','ate','eats','lunch','есть, обедать'],['feel','felt','feels','better','чувствовать себя лучше'],['fly','flew','flies','to Paris','лететь в Париж'],['forget','forgot','forgets','the password','забывать пароль'],['hope','hoped','hopes','for the best','надеяться на лучшее'],['give','gave','gives','a gift','давать подарок'],['hear','heard','hears','music','слышать музыку'],['lose','lost','loses','the keys','терять ключи'],['ask','asked','asks','a question','задавать вопрос'],['answer','answered','answers','a question','отвечать на вопрос'],['help','helped','helps','a friend','помогать другу'],['take','took','takes','a photo','делать снимок, брать'],['meet','met','meets','a friend','встречать друга'],['pay','paid','pays','the bill','платить по счёту'],['sleep','slept','sleeps','well','спать хорошо'],['make','made','makes','a plan','составлять план'],['get','got','gets','a message','получать сообщение'],['find','found','finds','the keys','находить ключи'],['think','thought','thinks','about work','думать о работе'],['tell','told','tells','a story','рассказывать историю'],['show','showed','shows','a photo','показывать фото'],['leave','left','leaves','home','уходить из дома'],['put','put','puts','the book on the table','класть книгу на стол'],['bring','brought','brings','a bag','приносить сумку'],['begin','began','begins','the lesson','начинать урок'],['write','wrote','writes','a letter','писать письмо'],['set','set','sets','an alarm','устанавливать будильник'],['run','ran','runs','in the park','бегать в парке'],['sit','sat','sits','by the window','сидеть у окна'],['grow','grew','grows','plants','выращивать растения'],['understand','understood','understands','the question','понимать вопрос'],['look','looked','looks','at the picture','смотреть на картинку'],['turn','turned','turns','left','поворачивать налево']
];
const OBJECTS=[['me','меня, мне'],['you','тебя, тебе'],['him','его, ему'],['her','её, ей'],['it','это, его, её'],['us','нас, нам'],['them','их, им']];
const WH_WORDS=[['what','что, какой'],['who','кто, кого'],['where','где, куда'],['when','когда'],['why','почему, зачем'],['how','как']];
const POSSESSIVES=[['my','мой'],['your','твой, ваш'],['his','его'],['her','её'],['its','его, её (предмет)'],['our','наш'],['their','их']];
const UNIT2_EXTRA=[['in','в'],['to','к, в направлении'],['from','из, от'],['well','ну'],['you know','знаешь'],['I mean','я имею в виду'],['like','типа (разговорное)'],['sort of','вроде'],['you know what I mean','понимаешь, что я имею в виду']];
const UNIT3_EXTRA=[['am / is / are','быть (настоящее)'],['was / were','быть (прошедшее)'],['will be','быть (будущее)'],['here','здесь'],['there','там'],['at work','на работе'],['at home','дома'],['now','сейчас'],['want to','хотеть сделать'],['would like to','хотелось бы сделать'],['like to','любить делать'],['name','имя'],['friend','друг'],['problem','проблема'],['student','студент'],['dance','танцевать'],['maybe','может быть'],['ready','готов']];
function unitOf(c,d=D){return d.lex[c.lx]?.unit||1}
function ensureCourse(d){
 const seen=new Set(d.cards.map(c=>[c.k,c.lx,c.t,c.y].join('|')));
 const ensure=(l,grid)=>{let lx=d.lex.findIndex(x=>!x.own&&x.b===l.b&&x.x===l.x&&(x.unit||1)===(l.unit||1)&&(x.kind||'')===(l.kind||'')&&(x.wh||'')===(l.wh||''));if(lx<0){lx=d.lex.length;d.lex.push({...l,own:0})}else if(!d.lex[lx].ru&&l.ru)d.lex[lx].ru=l.ru;for(const [t,y,k] of grid){const id=[k,lx,t,y].join('|');if(!seen.has(id)){d.cards.push({k,lx,t,y,s:'r',e:0});seen.add(id)}}};
 const people=['I','you','he','she','we','they','it'];
 const grid=(seed=0)=>Array.from({length:9},(_,i)=>[Math.floor(i/3),i%3,people[(i+seed)%6]]);
 UNIT1_WORDS.forEach(([b,p,s,x,ru],i)=>ensure({b,p,s,x,ru},grid(i)));
 for(const [b,p,s,x,ru] of [['work','worked','works','here','работать здесь'],['live','lived','lives','in London','жить в Лондоне'],['play','played','plays','football','играть в футбол'],['read','read','reads','books','читать книги'],['speak','spoke','speaks','English','говорить по-английски'],['cook','cooked','cooks','dinner','готовить ужин']])ensure({b,p,s,x,ru},grid(0));
 OBJECTS.forEach(([x,ru],i)=>{for(const [b,p,s,meaning] of [['see','saw','sees','видеть'],['help','helped','helps','помогать'],['call','called','calls','звонить']])ensure({unit:2,kind:'object',b,p,s,x,ru:meaning+' '+ru},Array.from({length:9},(_,j)=>[Math.floor(j/3),j%3,people.filter(k=>k!==['I','you','he','she','it','we','they'][i]&&k!=='it')[(j+i)%5]||'they']))});
 const wh=[['what','read','read','reads','','читать'],['who','see','saw','sees','','видеть'],['where','live','lived','lives','','жить'],['when','come','came','comes','home','приходить домой'],['why','study','studied','studies','English','изучать английский'],['how','travel','traveled','travels','to work','добираться до работы']];
 wh.forEach(([w,b,p,s,x,ru],i)=>ensure({unit:2,kind:'wh',wh:w,b,p,s,x,ru},[0,1,2].flatMap(t=>[[t,2,people[(i+t)%6]],[t,2,people[(i+t+2)%6]]])));
 ensure({unit:2,kind:'whoSubject',wh:'who',b:'help',p:'helped',s:'helps',x:'you',ru:'помогать тебе'},[0,1,2].map(t=>[t,2,'he']));
 [['live','lived','lives','in Moscow','жить в Москве'],['go','went','goes','to school','идти в школу'],['come','came','comes','from London','приезжать из Лондона']].forEach(([b,p,s,x,ru],i)=>ensure({unit:2,kind:'preposition',b,p,s,x,ru},grid(i)));
 const be=[['at work','на работе'],['at home','дома'],['here','здесь'],['there','там'],['a student','студент'],['ready','готов']];
 be.forEach(([x,ru],i)=>ensure({unit:3,kind:'be',b:'be',p:'was',s:'is',x,ru},grid(i)));
 [['work','working','here','работать здесь'],['speak','speaking','English','говорить по-английски'],['cook','cooking','dinner','готовить ужин'],['read','reading','a book','читать книгу'],['write','writing','a letter','писать письмо'],['sleep','sleeping','','спать']].forEach(([b,ing,x,ru],i)=>ensure({unit:3,kind:'continuous',b,p:b,s:b,ing,x,ru},grid(i)));
 [['want','wanted','wants','to speak English','хотеть говорить по-английски'],['like','liked','likes','to dance','любить танцевать'],['want','wanted','wants','to be your friend','хотеть быть твоим другом'],['want','wanted','wants','to travel','хотеть путешествовать']].forEach(([b,p,s,x,ru],i)=>ensure({unit:3,kind:'infinitive',b,p,s,x,ru},grid(i)));
 ensure({unit:3,kind:'wouldLike',b:'would like',p:'would like',s:'would like',x:'to travel',ru:'хотелось бы путешествовать'},[0,1,2].flatMap(y=>[[1,y,'I'],[1,y,'she'],[1,y,'you']]));
 for(const [x,target,ru] of [['my name','Misha','моё имя — Миша'],['his name','Oleg','его имя — Олег'],['her name','Darya','её имя — Дарья'],['their problem','serious','их проблема серьёзная']])ensure({unit:3,kind:'possessiveSubject',b:'be',p:'was',s:'is',x,target,ru},[[1,0,'he'],[1,1,'he'],[1,2,'he']]);
 ensure({unit:3,kind:'nameQuestion',b:'be',p:'was',s:'is',x:'her name',wh:'what',ru:'как её зовут'},[[1,2,'he']]);
 POSSESSIVES.forEach(([po,ru],i)=>ensure({unit:3,kind:'possessive',b:'be',p:'was',s:'is',x:po+' friend',ru:ru+' друг'},[[1,0,'he'],[1,1,'she'],[1,2,'he']]));
 addCourseDrills(d,ensure);
}
function beForm(t,k){return t===2?'will be':t===0?(['you','we','they'].includes(k)?'were':'was'):k==='I'?'am':P[k].s3?'is':'are'}
function beParts(t,y,k,L){const nominal=['possessiveSubject','nameQuestion'].includes(L.kind),subject=['S',nominal?L.x:P[k].p],form=beForm(t,nominal?'he':k),base=t===2?'will':form,tail=t===2?[['V','be']]:[],neg=base==='will'?"won't":base+' not',core=y===2?[['A',base],subject,...tail]:y===1?[subject,['A',neg],...tail]:[subject,['A',base],...tail];if(L.kind==='nameQuestion')return [{t:'X',w:'What'},{t:'A',w:'is'},{t:'S',w:L.x}];return core.concat(L.kind==='continuous'?[['V',L.ing],['X',xs(L,k)]]:[['X',nominal?L.target:xs(L,k)]]).filter(x=>x[1]).map(([t,w])=>({t,w}))}
function extendedPrompt(c,lang){const L=Lx(c);if(L.kind==='drill'){
  const [ru,instruction]=drillFor(L);
  if(lang==='ru')return ru;
  return lang==='short'?instruction:'Say the full sentence. '+instruction;
 }if(!L.unit||L.unit===1)return null;const short=lang==='short',ru=lang==='ru',subject=P[c.k].p,type=['Statement','Negative','Question'][c.y],tense=TN[c.t],kind=L.kind==='continuous'?' Continuous':L.kind==='be'||L.kind==='possessive'?' · to be':'',phrase=[L.b,L.x].filter(Boolean).join(' ');if(L.kind==='nameQuestion')return ru?'Как её зовут?':'What question. Present. Her name.';if(L.kind==='possessiveSubject')return ru?[RU_Y[c.y],L.ru].join(' · '):type+'. '+tense+'. '+L.x+', be '+L.target+'.';if(L.kind==='wouldLike')return ru?[RU_Y[c.y],RU_SUB[c.k],L.ru].join(' · '):type+'. Would like. '+subject+', '+L.x+'.';if(ru){const wh=WH_WORDS.find(x=>x[0]===L.wh)?.[1];return [RU_Y[c.y],RU_T[c.t]+(L.kind==='continuous'?' · Continuous':''),L.kind==='whoSubject'?'кто':RU_SUB[c.k],L.ru,wh?'вопросительное слово: '+wh:''].filter(Boolean).join(' · ')}if(L.kind==='whoSubject')return 'Subject question. '+tense+'. Who, '+phrase+'.';if(L.kind==='wh')return cap(L.wh)+' question. '+tense+'. '+subject+', '+phrase+'.';return (short?type:'Make a '+(c.y===2?'question':c.y===1?'negative sentence':'statement'))+'. '+tense+kind+'. '+subject+', '+phrase+'.'}

const norm=s=>s.toLowerCase().replace(/[’`]/g,"'").replace(/([\p{L}]+)'ll\b/gu,"$1 will").replace(/\b(i)'m\b/g,"$1 am").replace(/\b(you|we|they)'re\b/g,"$1 are").replace(/\b(he|she|it)'s\b/g,"$1 is").replace(/\b(is|are|was|were)n't\b/g,"$1 not").replace(/[.!?,]/g,"").replace(/\b(do|does|did) not\b/g,"$1n't").replace(/\bwill not\b/g,"won't").replace(/\bwould not\b/g,"wouldn't").replace(/[“”"¿¡;:]/g,"").replace(/\s+/g," ").trim();
const toks=s=>norm(s).split(" ").filter(Boolean);
function diff(sx,v){const u=toks(v),marks=[],bad=[];let p=0;
 sx.forEach(s=>{const n=toks(s.w).length,g=u.slice(p,p+n).join(" ");p+=n;const o=g==norm(s.w);marks.push(o?"good":"err");if(!o)bad.push(SN[s.t])});
 if(p<u.length&&!bad.length)bad.push("лишние слова");
 return{marks,bad,same:bad.length&&[...u].sort().join()==toks(sx.map(s=>s.w).join(" ")).sort().join()}}
function init(){const all=[];for(let t=0;t<3;t++)for(let y=0;y<3;y++)Object.keys(P).filter(k=>k!=="it").forEach(k=>{for(let lx=0;lx<LEX0.length;lx++)all.push([t,y,k,lx])});for(let i=all.length-1;i>0;i--){const j=ri(i+1);[all[i],all[j]]=[all[j],all[i]];}
 return{table:true,lex:LEX0.map(l=>({...l})),names:{he:["Tom","Sasha"],she:["Sara","Susan"]},alt:{},cards:all.slice(0,100).map((c,i)=>{let[t,y,k,lx]=c;return{t,y,k,lx,s:i<50?"a":"r",e:0}})}}
let D=null;try{D=JSON.parse(localStorage.getItem("pf4"))}catch(e){}
if(!D||!D.cards)D=init();
if(D.cards.filter(c=>!D.lex[c.lx]?.own&&!D.lex[c.lx]?.unit&&c.k!=='it').length<100){const seen=new Set(D.cards.map(c=>[c.k,c.lx,c.t,c.y].join("|")));for(const c of init().cards){if(D.cards.filter(x=>!D.lex[x.lx]?.own&&!D.lex[x.lx]?.unit&&x.k!=='it').length>=100)break;const k=[c.k,c.lx,c.t,c.y].join("|");if(!seen.has(k)){c.s="r";D.cards.push(c);seen.add(k)}}}
// Preserve learned cards; introduce first-person questions into available reserve slots.
for(let t=0;t<3;t++){if(!D.cards.some(c=>c.k==="I"&&c.y===2&&c.t===t&&!D.lex[c.lx]?.own)){const c=D.cards.find(c=>c.s==="r"&&!D.lex[c.lx]?.own&&c.k!=="it"&&!(c.k==="I"&&c.y===2));if(c){c.t=t;c.y=2;c.k="I";c.e=0;delete c.st}}}
function ensureItCards(d){let lx=d.lex.findIndex(l=>l.b==="work"&&l.x==="properly"&&!l.own);if(lx<0){lx=d.lex.length;d.lex.push({b:"work",p:"worked",s:"works",x:"properly",own:0})}for(let t=0;t<3;t++)for(let y=0;y<3;y++)if(!d.cards.some(c=>c.k==="it"&&c.lx===lx&&c.t===t&&c.y===y))d.cards.push({k:"it",lx,t,y,s:"r",e:0});}
ensureItCards(D);ensureCourse(D);
let promptLanguage="short";try{const p=localStorage.getItem("sf-prompt-language");if(["ru","en","short"].includes(p))promptLanguage=p}catch(e){}
function setPromptLanguage(v){if(!["ru","en","short"].includes(v))return;promptLanguage=v;try{localStorage.setItem("sf-prompt-language",v)}catch(e){}clearPreloads();if($("#packStatus"))scanPack();const cards=lessonCards();document.querySelectorAll("[data-task-preview]").forEach(el=>{const c=cards[Number(el.dataset.taskPreview)];if(c)el.textContent=taskPrompt(c)});if(S?.q?.length&&$("#taskText")){$("#taskText").textContent=taskPrompt(cur());$("#taskText").lang=promptLanguage==="ru"?"ru":"en";$("#taskLabel").textContent=taskLabel(cur());if(S.hf||S.paused)S.promptPending=true;if($("#speechHint"))$("#speechHint").textContent=speechHint();if($("#sessionPrompt"))$("#sessionPrompt").value=v;refreshTaskAudio()}}
function promptLanguageSelect(){return `<label class="fld">Режим задания<select id="promptLanguage" onchange="setPromptLanguage(this.value)"><option value="ru" ${promptLanguage==="ru"?"selected":""}>Русский · перевод на английский</option><option value="en" ${promptLanguage==="en"?"selected":""}>English · построение предложения</option><option value="short" ${promptLanguage==="short"?"selected":""}>English · короткие задания</option></select></label>`}
const save=()=>{try{localStorage.setItem("pf4",JSON.stringify(D));window.sfSyncChanged?.()}catch(e){}};
const Lx=c=>D.lex[c.lx],sl=c=>build(c.t,c.y,c.k,Lx(c)),full=c=>sl(c).map(s=>s.w).join(" "),sent=c=>cap(full(c))+(c.y==2?"?":"."),key=c=>[c.k,c.lx,c.t,c.y].join("|");
function lessonCards(unit=activeUnit){
 const groups=new Map(),drills=[],deck=[],used=new Set();
 const score=c=>c.s==='l'?0:c.e?1:2;
 for(const c of D.cards){
  const l=Lx(c);if(!l||l.own||unitOf(c)!==unit)continue;
  if(l.kind==='drill'){drills.push(c);continue}
  const id=JSON.stringify([l.kind,l.wh,l.b,l.x,l.target]);
  if(!groups.has(id))groups.set(id,[]);groups.get(id).push(c)
 }
 // Round-robin across expressions; a fixed priority keeps the same deck after practice.
 const rows=[...groups].sort(([a],[b])=>a.localeCompare(b,'en')).map(([id,cards])=>cards.sort((a,b)=>score(a)-score(b)||hash(id+a.k+a.t+a.y)-hash(id+b.k+b.t+b.y)));
 for(let i=0;deck.length<100&&rows.some(r=>r.length>i);i++)for(const row of rows){
  if(deck.length===100)break;const c=row[i];if(c&&!used.has(key(c))){used.add(key(c));deck.push(c)}
 }
 return drills.concat(deck)
}
function courseCards(){return [...Object.keys(UNITS).flatMap(id=>lessonCards(+id)),...D.cards.filter(c=>Lx(c)?.own)]}
const stats=(unit=activeUnit)=>{const a=lessonCards(unit),f=s=>a.filter(c=>c.s==s).length;return{l:f("l"),a:f("a"),r:f("r"),n:a.length}};
const nameKey=n=>String(n).trim().replace(/\s+/g,' ').toLocaleLowerCase('en');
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
 ${Object.entries(UNITS).map(([id,u])=>{const x=stats(Number(id)),pc=Math.round(x.l/Math.max(1,x.n)*100);return `<div class="card unit-card"><button class="unit-open" onclick="lesson(${id})"><span class="tag">Урок ${id}${+id>=33?' · черновик':''}</span><h2>${u.title}</h2><p class="mk">${u.desc}</p><div class="bar"><i style="width:${pc}%;background:var(--ok)"></i></div><span class="mk">${x.l} / ${x.n} · ${pc}%</span></button>${unitLaunchButtons(Number(id),true)}</div>`}).join("")}`,0,"home")}

function lessonInfoMarkup(session=false){
 const unit=session&&S?.q?.length?unitOf(cur()):activeUnit,cards=lessonCards(unit).filter(c=>Lx(c).kind!=='drill'),words=[...new Map(cards.map(c=>[c.lx,Lx(c)])).values()];
 const seed=session&&Lx(cur()).kind!=='drill'?cur():cards.find(c=>c.t===1&&c.y===0&&c.k!=='it'&&(unit!==3||Lx(c).kind==='be'))||cards[0];
 const board=seed?practiceGrid(seed,'notesGrid',true):'';
 const tr=l=>l.ru||(l.b==='work'&&l.x==='properly'?'работать исправно':'');
 const rows=words.map(l=>`<div class="lesson-word"><div><b>${esc([l.b,l.x.replace(/\{p\}/g,'my')].filter(Boolean).join(' '))}</b><small>${esc([l.b,l.p,l.s].join(' · '))}</small>${tr(l)?`<small>${esc(tr(l))}</small>`:''}</div><button class="task-play" type="button" data-t="${esc([l.b,l.x.replace(/\{p\}/g,'my')].filter(Boolean).join(' '))}" onclick="playLessonWord(this.dataset.t)" aria-label="Озвучить слово">▶</button></div>`).join('');
 return `<section id="lessonInfo" class="lesson-notes" hidden role="dialog" aria-modal="true"><div class="notes-page"><div class="quick-header"><button class="back" onclick="closeLessonInfo()">‹</button><b>Урок ${unit} · ${UNITS[unit].title}</b></div><details class="notes-words"><summary>Посмотреть слова урока</summary>${COURSE[unit].words.map(courseWord).join('')}${unit<=3?unitVocabulary(unit):''}${rows}</details><div class="notes-rules">${courseNotes(unit)}${unit>3?'':unit!==1?unitNotes(unit,board):`<h3>Порядок слов</h3><p>В английском порядок слов сравнительно строгий: подлежащее, глагол, дополнение. В вопросе вспомогательный глагол обычно стоит перед подлежащим.</p><div class="notes-pattern">Кто → Действие → Что / кого → Где → Когда</div><p>Daniel reads books at home every day.</p>${board}<p>V1 — начальная форма, V2 — прошедшая. В Present Simple с he, she, it и одним именем добавляем -s/-es. После do, does, did и will используем V1.</p><h3>Три времени</h3><p><b>Present Simple:</b> регулярные действия и факты. Masha reads every day. She doesn't read every day.</p><p><b>Past Simple:</b> завершённое действие в прошлом. I visited a friend. Правильные глаголы получают -ed; неправильные имеют особую форму: see → saw, go → went. Did возвращает глагол к V1.</p><p><b>Future Simple:</b> решения, обещания и прогнозы. We will travel. Will Daniel travel? После will — начальная форма.</p><h3>Типичные ошибки</h3><p>She work → She works.<br>Did he went? → Did he go?<br>He doesn't works → He doesn't work.</p><h3>Когда и где?</h3><p>Обстоятельство времени обычно ставится в конце или начале: Yesterday, Misha worked at home. Наречия частоты обычно стоят перед смысловым глаголом: Masha often reads books.</p><p>Эта схема относится к обычным смысловым глаголам; to be изучается отдельно.</p>`}</div></div></section>`
}

function miniTable(headers,rows){return '<table class="notes-table"><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
function unitVocabulary(unit){const items=unit===1?[['I','я'],['you','ты, вы'],['he','он'],['she','она'],['it','оно, это'],['we','мы'],['they','они'],['door','дверь'],['window','окно'],['yesterday','вчера'],['every day','каждый день'],['tomorrow','завтра']]:unit===2?[...OBJECTS,...WH_WORDS,...UNIT2_EXTRA]:[...POSSESSIVES,...UNIT3_EXTRA];return '<div class="unit-vocab">'+items.map(([en,ru])=>'<div class="lesson-word"><div><b>'+esc(en)+'</b><small>'+esc(ru)+'</small></div><button class="task-play" data-t="'+esc(en)+'" onclick="playLessonWord(this.dataset.t)">▶</button></div>').join('')+'</div>'}
function unitNotes(unit,board){if(unit===2)return '<h3>1 · Кого? Кому?</h3><p>Объектное местоимение ставится после глагола или предлога: I see her. He talks to us.</p>'+miniTable(['Кто?','Кого / кому?','Перевод'],['I','you','he','she','it','we','they'].map((s,i)=>[s,...OBJECTS[i]]))+board+'<h3>2 · Специальные вопросы</h3><div class="notes-pattern">Wh + do / does / did / will + S + V1?</div>'+miniTable(['Слово','Значение'],WH_WORDS)+'<p>Where does Masha live? — Где живёт Маша?<br>What did you read? — Что ты прочитал?</p><p>Если Who — подлежащее, do/does/did не нужны: Who helps you? Who helped you? Who will help you?</p><h3>3 · Предлоги</h3>'+miniTable(['Предлог','Пример'],[['in','I live in Moscow.'],['to','We go to school.'],['from','She comes from London.']])+'<h3>4 · Разговорные связки</h3><p>Well… · You know… · I mean… · Like… · Sort of… помогают выиграть время, но не обязательны в каждом предложении.</p>';return '<h3>1 · To be</h3><p>To be связывает подлежащее с состоянием, профессией или местом. Не добавляй do/does/did.</p>'+board+'<p>I am ready. Daniel was at work. Will Masha be here?</p><h3>2 · Действие в процессе</h3><div class="notes-pattern">S + be + V-ing</div><p>I am speaking. I was speaking. I will be speaking. Вопрос и отрицание строятся через be. Сравни: I work every day / I am working now.</p><h3>3 · Инфинитив</h3><p>После want и would like: to + V1. После like также возможна форма -ing.</p><p>I want to speak English. I would like to travel. I like to dance.</p><h3>4 · Чей?</h3>'+miniTable(['Кто','Чей','Перевод'],['I','you','he','she','it','we','they'].map((s,i)=>[s,...POSSESSIVES[i]]))+'<p>My name is Daniel. She is their friend. His name is Misha.</p>'}
function toggleLessonInfo(){clearWrongAdvance();const p=$('#lessonInfo');if(!p||!p.hidden)return;if(S?.hf){S.resumeNotes=true;hfPause()}else{cancelAudio();stopRec()}trackRoute('lesson-notes');p.hidden=false;document.body.classList.add('lesson-settings-open');p.scrollTop=0;drawMatrix('notesGrid')}
function closeLessonInfo(fromHistory=false){const p=$('#lessonInfo');if(!p||p.hidden)return;if(!fromHistory&&history.state?.sfPath?.at(-1)==='lesson-notes'){history.back();return}cancelAudio();p.hidden=true;document.body.classList.remove('lesson-settings-open');if(S?.resumeNotes){S.resumeNotes=false;if(S.mode==='ok'){S.hf=1;S.paused=false;wake();acts()}else hfResume()}}
function playLessonWord(t){if(S?.hf&&$('#in'))hfPause();else stopRec();speak(t)}

function lesson(unit=activeUnit){activeUnit=Number(unit)||1;S=null;const x=stats(),pc=Math.round(x.l/x.n*100),all=x.a+x.r==0;
 view(`<div class="top"><button class="back" onclick="home()">‹</button><span class="tag">Урок ${activeUnit} · ${UNITS[activeUnit].title}</span></div>
 <div class="card"><div class="big">${pc}%</div><div class="bar"><i style="width:${x.l/x.n*100}%;background:var(--ok)"></i><i style="width:${x.a/x.n*100}%;background:var(--acc)"></i></div>
 <div class="stat"><span>✓ выучено <b>${x.l}</b></span><span>в наборе <b>${x.a}</b></span><span>запас <b>${x.r}</b></span></div>
 <p class="sub" style="margin:12px 0 0">${activeUnit>3?'Пробный урок · 2 карточки. После прохождения можно начать заново.':`${pc>=90?"Тема освоена 🎉 (≥90%).":"Освоена при ≥90% выученных."} Без единой ошибки: карточка уходит, на её место приходит случайная из запаса. ${activeUnit===1?'Твои слова подмешиваются сами.':''}`}</p></div>
 
 <div class="row"><button class="btn g" onclick="words()">＋ Своё слово</button><button class="btn g" onclick="resetL()">Заново</button></div>
 <button class="btn g" onclick="toggleLessonInfo()">Конспект урока</button>${lessonInfoMarkup()}${promptLanguageSelect()}<label class="fld" style="display:flex;gap:8px;align-items:center"><input type="checkbox" ${D.table?"checked":""} onchange="D.table=this.checked;save()"> Показывать подсказку</label>
 <div class="card" style="margin-top:14px"><details><summary>Карточки урока (${x.n})</summary>${lessonCards().map((c,i)=>`<div class="li"><span class="dot ${c.s}"></span><span data-task-preview="${i}">${esc(taskPrompt(c))}</span><span class="mk">${c.e?"✗"+c.e:""}</span></div>`).join("")}</details></div><div class="unit-launch-bottom">${unitLaunchButtons(activeUnit)}</div>`,0,"home","lesson")}
function unitLaunchButtons(unit,compact=false){const x=stats(unit),done=x.a+x.r===0;
 if(compact)return '<div class="unit-actions">'+['Начать урок','Начать без рук'].map((label,i)=>'<button aria-label="'+label+'" title="'+label+'" onclick="launchUnit('+unit+','+i+')" '+(done?'disabled':'')+'><svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round">'+(i?'<path d="M3 17v-5a9 9 0 0 1 18 0v5M3 14h4v7H5a2 2 0 0 1-2-2zM21 14h-4v7h2a2 2 0 0 0 2-2z"/>':'<path d="M6 4v16l14-8Z" fill="currentColor"/>')+'</svg></button>').join('')+'</div>';
 return '<div class="unit-launch"><button class="btn g" onclick="launchUnit('+unit+',0)" '+(done?'disabled':'')+' aria-label="Начать урок">▶ Начать</button><button class="btn" onclick="launchUnit('+unit+',1)" '+(done?'disabled':'')+' aria-label="Начать без рук">🎧 Без рук</button></div>'}
function launchUnit(unit,hf){activeUnit=unit;if(!stats(unit).a&&!stats(unit).r)return lesson(unit);startS('lesson',hf)}
function resetL(){if(!confirm("Сбросить прогресс урока и начать заново?"))return;const a=lessonCards();a.forEach(c=>{c.s="r";c.e=0});a.sort(rnd).slice(0,50).forEach(c=>c.s="a");save();lesson()}
function ensureOwn(){D.lex.forEach((L,i)=>{if(!L.own)return;let n=D.cards.filter(c=>c.lx==i&&c.s=="a").length,g=0;
 while(n<3&&g++<80){const t=ri(3),y=ri(3),ks=Object.keys(P).filter(k=>k!=="it"),k=ks[ri(ks.length)],c={t,y,k,lx:i,s:"a",e:0};if(!D.cards.some(d=>key(d)==key(c))){D.cards.push(c);n++}}})}
function startS(m,hf){let cs;
 if(m=="exam")cs=courseCards().filter(c=>c.s!="r").sort((a,b)=>(b.e-a.e)+(Math.random()-.5)*2).slice(0,50);
 else if(m=="dlg"){const o=D.lex.map((l,i)=>l.own?i:-1).filter(i=>i>=0);if(!o.length)return words();cs=Array.from({length:10},()=>({t:ri(3),y:2,k:"you",lx:o[ri(o.length)],dlg:1,e:0}))}
 else{if(activeUnit===1)ensureOwn();const ow=activeUnit===1?D.cards.filter(c=>c.s=="a"&&Lx(c).own).slice(0,15):[],a=lessonCards().filter(c=>c.s=="a"),r=lessonCards().filter(c=>c.s=="r").sort(rnd);
  while(ow.length+a.length<50&&r.length){const c=r.pop();c.s="a";a.push(c)}cs=ow.concat(a.slice(0,50-ow.length))}
 if(!cs.length)return lesson();cs.sort(rnd).forEach(c=>c.st="new");S={cs,q:cs.map((_,i)=>i),names:cs.map(c=>characterName(c)||who(c.k)),tries:0,mode:"ask",m,unit:activeUnit,hf:hf?1:0,tok:0};if(hf)wake();save();card()}
const cur=()=>S.cs[S.q[0]];
const TI=[["⏪","Past","#9b6bff"],["⏺","Present","#f2b24a","#1b1630"],["⏩","Future","#19c3c3","#1b1630"]],YI=[["＋","Say","#2fbf71","#1b1630"],["✕","Deny","#ff5d5d"],["?","Ask","#4c8dff"]];
const tile=x=>`<div class="tile" style="background:${x[2]};color:${x[3]||"#fff"}"><b>${x[0]}</b>${x[1]}</div>`;
const tiles=c=>`<div class="tiles">${c.dlg?"":tile(YI[c.y])}${tile(TI[c.t])}</div>`;

// Russian prompts, generated from the same grammatical card (no changes to learned state).
const RU_T=['Прошедшее','Настоящее','Будущее'],RU_Y=['Утверждение','Отрицание','Вопрос'],RU_ORDER_T=[2,1,0],RU_ORDER_Y=[2,0,1];
const RU_SUB={I:'Я',you:'Ты',he:'Он',she:'Она',we:'Мы',they:'Они',it:'Оно (устройство)'};
const RU_NAMES={Tom:'Том',Sasha:'Саша',Sara:'Сара',Susan:'Сьюзан','James Wilson':'Джеймс Уилсон',Daniel:'Дэниел','Michael Brown':'Майкл Браун',Oliver:'Оливер','David Miller':'Дэвид Миллер','Emma Wilson':'Эмма Уилсон','Olivia Brown':'Оливия Браун',Alice:'Элис','Emily Miller':'Эмили Миллер'};
// Infinitive, masculine past, six present forms, optional feminine/plural past.
const conjugations=Object.fromEntries(`work работать работал работаю работаешь работает работаем работаете работают
live жить жил живу живёшь живёт живём живёте живут
play играть играл играю играешь играет играем играете играют
read читать читал читаю читаешь читает читаем читаете читают
speak говорить говорил говорю говоришь говорит говорим говорите говорят
cook готовить готовил готовлю готовишь готовит готовим готовите готовят
study изучать изучал изучаю изучаешь изучает изучаем изучаете изучают
love любить любил люблю любишь любит любим любите любят
drive водить водил вожу водишь водит водим водите водят
travel путешествовать путешествовал путешествую путешествуешь путешествует путешествуем путешествуете путешествуют
open открывать открывал открываю открываешь открывает открываем открываете открывают
see видеть видел вижу видишь видит видим видите видят
come приходить приходил прихожу приходишь приходит приходим приходите приходят
go ходить ходил хожу ходишь ходит ходим ходите ходят
know знать знал знаю знаешь знает знаем знаете знают
finish заканчивать заканчивал заканчиваю заканчиваешь заканчивает заканчиваем заканчиваете заканчивают
say говорить говорил говорю говоришь говорит говорим говорите говорят
buy покупать покупал покупаю покупаешь покупает покупаем покупаете покупают
drink пить пил пью пьёшь пьёт пьём пьёте пьют
eat обедать обедал обедаю обедаешь обедает обедаем обедаете обедают
feel чувствовать чувствовал чувствую чувствуешь чувствует чувствуем чувствуете чувствуют
fly летать летал летаю летаешь летает летаем летаете летают
forget забывать забывал забываю забываешь забывает забываем забываете забывают
hope надеяться надеялся надеюсь надеешься надеется надеемся надеетесь надеются надеялась надеялись
give дарить дарил дарю даришь дарит дарим дарите дарят
hear слышать слышал слышу слышишь слышит слышим слышите слышат
lose терять терял теряю теряешь теряет теряем теряете теряют
ask задавать задавал задаю задаёшь задаёт задаём задаёте задают
answer отвечать отвечал отвечаю отвечаешь отвечает отвечаем отвечаете отвечают
help помогать помогал помогаю помогаешь помогает помогаем помогаете помогают
take делать делал делаю делаешь делает делаем делаете делают
meet встречать встречал встречаю встречаешь встречает встречаем встречаете встречают
pay оплачивать оплачивал оплачиваю оплачиваешь оплачивает оплачиваем оплачиваете оплачивают
sleep спать спал сплю спишь спит спим спите спят
make составлять составлял составляю составляешь составляет составляем составляете составляют
get получать получал получаю получаешь получает получаем получаете получают
find находить находил нахожу находишь находит находим находите находят
think думать думал думаю думаешь думает думаем думаете думают
tell рассказывать рассказывал рассказываю рассказываешь рассказывает рассказываем рассказываете рассказывают
show показывать показывал показываю показываешь показывает показываем показываете показывают
leave уходить уходил ухожу уходишь уходит уходим уходите уходят
put класть клал кладу кладёшь кладёт кладём кладёте кладут
bring приносить приносил приношу приносишь приносит приносим приносите приносят
begin начинать начинал начинаю начинаешь начинает начинаем начинаете начинают
write писать писал пишу пишешь пишет пишем пишете пишут
set ставить ставил ставлю ставишь ставит ставим ставите ставят
run бегать бегал бегаю бегаешь бегает бегаем бегаете бегают
sit сидеть сидел сижу сидишь сидит сидим сидите сидят
grow выращивать выращивал выращиваю выращиваешь выращивает выращиваем выращиваете выращивают
understand понимать понимал понимаю понимаешь понимает понимаем понимаете понимают
look смотреть смотрел смотрю смотришь смотрит смотрим смотрите смотрят
turn поворачивать поворачивал поворачиваю поворачиваешь поворачивает поворачиваем поворачиваете поворачивают
call звонить звонил звоню звонишь звонит звоним звоните звонят
want хотеть хотел хочу хочешь хочет хотим хотите хотят
like любить любил люблю любишь любит любим любите любят
commute добираться добирался добираюсь добираешься добирается добираемся добираетесь добираются добиралась добирались
arrive приезжать приезжал приезжаю приезжаешь приезжает приезжаем приезжаете приезжают`.split('\n').map(row=>{const [b,...forms]=row.split(' ');return [b,forms]}));
// Completed actions often sound more natural in Russian with a perfective verb.
const completedRu=Object.fromEntries(`read прочитал прочитаю прочитаешь прочитает прочитаем прочитают
cook приготовил приготовлю приготовишь приготовит приготовим приготовят
open открыл открою откроешь откроет откроем откроют
see увидел увижу увидишь увидит увидим увидят
come пришёл приду придёшь придёт придём придут пришла пришли
go пошёл пойду пойдёшь пойдёт пойдём пойдут пошла пошли
finish закончил закончу закончишь закончит закончим закончат
say сказал скажу скажешь скажет скажем скажут
buy купил куплю купишь купит купим купят
drink выпил выпью выпьешь выпьет выпьем выпьют
eat пообедал пообедаю пообедаешь пообедает пообедаем пообедают
fly полетел полечу полетишь полетит полетим полетят
forget забыл забуду забудешь забудет забудем забудут
give подарил подарю подаришь подарит подарим подарят
hear услышал услышу услышишь услышит услышим услышат
lose потерял потеряю потеряешь потеряет потеряем потеряют
ask задал задам задашь задаст зададим зададут
answer ответил отвечу ответишь ответит ответим ответят
help помог помогу поможешь поможет поможем помогут помогла помогли
take сделал сделаю сделаешь сделает сделаем сделают
meet встретил встречу встретишь встретит встретим встретят
pay оплатил оплачу оплатишь оплатит оплатим оплатят
make составил составлю составишь составит составим составят
get получил получу получишь получит получим получат
find нашёл найду найдёшь найдёт найдём найдут нашла нашли
tell рассказал расскажу расскажешь расскажет расскажем расскажут
show показал покажу покажешь покажет покажем покажут
leave ушёл уйду уйдёшь уйдёт уйдём уйдут ушла ушли
put положил положу положишь положит положим положат
bring принёс принесу принесёшь принесёт принесём принесут принесла принесли
begin начал начну начнёшь начнёт начнём начнут
write написал напишу напишешь напишет напишем напишут
set поставил поставлю поставишь поставит поставим поставят
understand понял пойму поймёшь поймёт поймём поймут
turn повернул поверну повернёшь повернёт повернём повернут
call позвонил позвоню позвонишь позвонит позвоним позвонят
arrive приехал приеду приедешь приедет приедем приедут`.split('\n').map(row=>{const [b,...forms]=row.split(' ');return [b,forms]}));
function russianSentence(c){
 const L=Lx(c),{k,t,y}=c,neg=y===1?'не ':'',f=k==='she',plural=['we','they'].includes(k),i={I:0,you:1,he:2,she:2,it:2,we:3,they:5}[k];
 const who={I:'я',you:'ты',he:'он',she:'она',it:'устройство',we:'мы',they:'они'}[k],future=['буду','будешь','будет','будем','будете','будут'][i],past=plural?'были':f?'была':k==='it'?'было':'был';
 const phrase=(...a)=>cap(a.filter(Boolean).join(' ').replace(/\s+/g,' ').trim())+(y===2?'?':'.');
 if(L.kind==='nameQuestion')return 'Как её зовут?';
 if(L.kind==='possessiveSubject'){
  if(L.x==='their problem')return phrase('их проблема',neg+'серьёзная');
  return phrase({'my name':'меня','his name':'его','her name':'её'}[L.x],'зовут',neg+({Misha:'Миша',Oleg:'Олег',Darya:'Дарья'}[L.target]));
 }
 if(L.kind==='wouldLike')return phrase(['мне','тебе',f?'ей':'ему','нам','','им'][i],neg+'хотелось бы путешествовать');
 if(['be','possessive'].includes(L.kind)){
  let x=L.ru;
  if(L.x==='ready')x=plural?'готовы':f?'готова':k==='it'?'готово':'готов';
  if(L.x==='a student')x=plural?(t===1?'студенты':'студентами'):f?(t===1?'студентка':'студенткой'):(t===1?'студент':'студентом');
  if(L.kind==='possessive'){const j=POSSESSIVES.findIndex(([p])=>L.x===p+' friend');x=(f?['моя','твоя','его','её','его','наша','их']:['мой','твой','его','её','его','наш','их'])[j]+(f?' подруга':' друг')}
  return phrase(who,neg+(t===1?'':t===2?future:past),x)
 }
 const forms=conjugations[L.wh==='how'?'commute':L.x==='from London'?'arrive':L.b];
 if(L.own||!forms)return [RU_Y[y],RU_T[t],RU_SUB[k],L.ru||[L.b,xs(L,k)].join(' ')].join(' · ');
 let verb=t===2?future+' '+forms[0]:t===1?forms[i+2]:plural?(forms[9]||forms[1]+'и'):f?(forms[8]||forms[1]+'а'):k==='it'?forms[1]+'о':forms[1];
 const completed=completedRu[L.x==='from London'?'arrive':L.b];
 if(completed&&L.kind!=='continuous'&&k!=='it'&&t!==1){
  if(t===0)verb=plural?(completed[7]||completed[0]+'и'):f?(completed[6]||completed[0]+'а'):completed[0];
  else verb=completed[i===5?5:i+1]
 }
 let x=({'here':'здесь','in London':'в Лондоне','football':'в футбол','books':'книги','English':'по-английски','dinner':'ужин','properly':'исправно','music':'музыку','a car':'машину','a lot':'много','the door':'дверь','a friend':'друга','home':'домой','to work':'на работу','the answer':'ответ','the task':'задание','hello':'«привет»','a ticket':'билет','water':'воду','lunch':'','better':'себя лучше','to Paris':'в Париж','the password':'пароль','for the best':'на лучшее','a gift':'подарок','the keys':'ключи','a question':'вопрос','a photo':'фотографию','the bill':'счёт','well':'хорошо','a plan':'план','a message':'сообщение','about work':'о работе','a story':'историю','the book on the table':'книгу на стол','a bag':'сумку','the lesson':'урок','a letter':'письмо','an alarm':'будильник','in the park':'в парке','by the window':'у окна','plants':'растения','the question':'вопрос','at the picture':'на картинку','left':'налево','in Moscow':'в Москве','to school':'в школу','from London':'из Лондона','a book':'книгу','to speak English':'говорить по-английски','to dance':'танцевать','to be your friend':'быть твоим другом','to travel':'путешествовать'})[L.x]||'';
 if(L.b==='study')x='английский';if(L.b==='leave')x='из дома';if(L.b==='answer')x='на вопрос';if(L.b==='help'&&L.x==='a friend')x='другу';
 if(L.kind==='object'&&L.x==='it'&&L.b==='call')return phrase(who,neg+verb,'туда');
 if(L.kind==='object'){const j=OBJECTS.findIndex(([p])=>p===L.x);x=(L.b==='see'?['меня','тебя','его','её','это','нас','их']:['мне','тебе','ему','ей','этому','нам','им'])[j]}
 if(L.kind==='whoSubject')return phrase('кто',verb,'тебе');
 const wh={what:'что',who:'кого',where:'где',when:'когда',why:'почему',how:'как'}[L.wh];
 const time=L.kind==='continuous'?['в тот момент','сейчас','в этот момент завтра'][t]:'';
 return phrase(wh,who,neg+verb,x,time)
}
function ruPrompt(c){return drillFor(Lx(c))?.[0]||russianSentence(c)}
function taskPrompt(c){return promptLanguage==="ru"?ruPrompt(c):extendedPrompt(c,promptLanguage)|| (promptLanguage==='short'?compactPrompt(c):promptLanguage==='en'?promptText(c):ruPrompt(c))}
function taskLabel(c){if(Lx(c).kind==='drill')return promptLanguage==='ru'?'Переведи на английский':'Say the full sentence';if(c.dlg)return 'Ответь о себе на английском';if(promptLanguage!=='ru')return 'Build a sentence';return 'Переведи · '+(Lx(c).kind==='wouldLike'?'would like':TN[c.t]+(Lx(c).kind==='continuous'?' Continuous':''))}
function allowedCell(l,t,y){
 return (!['wh','whoSubject','nameQuestion'].includes(l.kind)||y===2)&&(!['nameQuestion','wouldLike','possessiveSubject','possessive'].includes(l.kind)||t===1)
}
function practiceGrid(c,id,initial=false){
 const unit=unitOf(c),l=Lx(c),nominal=['whoSubject','nameQuestion','possessiveSubject'].includes(l.kind);
 const available=new Set(D.cards.map(x=>x.lx));const options=D.lex.map((v,i)=>({v,i})).filter(({v,i})=>i===c.lx||(!v.own&&v.kind!=='drill'&&(v.unit||1)===unit&&available.has(i))).map(({v,i})=>'<option value="'+i+'" '+(i===c.lx?'selected':'')+'>'+esc([v.wh,v.b,v.x,v.target].filter(Boolean).join(' '))+'</option>').join('');
 const persons=['I','you','he','she','we','they','it',...new Set([...D.names.he,...D.names.she,'Daniel','Masha','Misha','Dasha'])];
 return `<div class="matrix-editor" id="${id}" data-t="${c.t}" data-y="${c.y}"><div class="matrix-fields"><select aria-label="Кто" ${nominal?'disabled':''} onchange="drawMatrix('${id}')">${persons.map(k=>'<option '+(k===c.k?'selected':'')+'>'+esc(k)+'</option>').join('')}</select><select aria-label="Слово или конструкция" onchange="drawMatrix('${id}')">${options}</select></div><div class="matrix-body">${matrixCells(c,id)}</div><div class="matrix-example" aria-live="polite" ${initial?'':'hidden'}></div></div>`
}
function cellFormula(c){
 const l=Lx(c),{t,y,k}=c;
 if(l.kind==='nameQuestion')return 'What + is + S?';
 if(l.kind==='whoSubject')return 'Who + '+['V2','Vs','will + V1'][t]+'?';
 const parts=sl(c).map(p=>{
  if(p.t==='S')return 'S';
  if(p.t==='V')return l.kind==='continuous'&&p.w===l.ing?'V-ing':p.w==='be'&&['be','continuous','possessive'].includes(l.kind)?'be':l.kind==='wouldLike'?'like':y===0&&t===0?'V2':y===0&&t===1&&P[k].s3?'Vs':'V1';
  if(p.t==='X')return l.kind==='wh'&&p.w.toLowerCase()===l.wh?cap(l.wh):'';
  return p.w
 }).filter(Boolean);
 return parts.join(' + ')+(y===2?'?':'')
}
function matrixCells(c,id){
 return '<table class="grammar-matrix"><thead><tr><th>Время</th>'+RU_ORDER_Y.map(y=>'<th>'+RU_Y[y]+'</th>').join('')+'</tr></thead><tbody>'+RU_ORDER_T.map(t=>'<tr><th scope="row">'+RU_T[t]+'</th>'+RU_ORDER_Y.map(y=>{
 const on=t===c.t&&y===c.y,ok=allowedCell(Lx(c),t,y);
 return `<td class="${on?'on':''}"><button type="button" aria-pressed="${on}" aria-label="${RU_T[t]}, ${RU_Y[y]}" ${ok?`onclick="drawMatrix('${id}',${t},${y})"`:'disabled'}>${ok?esc(cellFormula({...c,t,y})):'—'}</button></td>`
 }).join('')+'</tr>').join('')+'</tbody></table>'
}
function drawMatrix(id,t,y){
 const box=$('#'+id);if(!box)return;
 const [person,word]=box.querySelectorAll('select'),lx=Number(word.value),l=D.lex[lx],name=person.value;
 const nominal=['whoSubject','nameQuestion','possessiveSubject'].includes(l.kind);
 person.disabled=nominal;
 const k=nominal?'he':Object.hasOwn(P,name)?name:D.names.she.includes(name)||['Masha','Dasha'].includes(name)?'she':'he';
 t=t??Number(box.dataset.t);y=y??Number(box.dataset.y);
 if(!allowedCell(l,t,y)){if(['wh','whoSubject','nameQuestion'].includes(l.kind))y=2;if(!allowedCell(l,t,y))t=1}
 box.dataset.t=t;box.dataset.y=y;const c={t,y,k,lx};
 box.querySelector('.matrix-body').innerHTML=matrixCells(c,id);
 const parts=sl(c).map(s=>s.t==='S'&&!nominal&&!Object.hasOwn(P,name)?{...s,w:name}:s);
 const en=cap(parts.map(s=>s.w).join(' '))+(y===2?'?':'.');
 let ru=ruPrompt(c);if(!nominal&&!Object.hasOwn(P,name)&&l.kind==='wouldLike')ru=ru.replace(/^(Ему|Ей)/,'Персонажу '+name);else if(!nominal&&!Object.hasOwn(P,name))ru=ru.replace(/(^| )(он|она)(?= |[?.])/i,(_,space)=>space+(RU_NAMES[name]||name));
 const ex=box.querySelector('.matrix-example');ex.hidden=false;ex.innerHTML='<button class="lnk" data-t="'+esc(en)+'" onclick="playLessonWord(this.dataset.t)">▶ '+esc(en)+'</button><div class="mk">'+esc(ru)+'</div>'
}
function grammarTable(c,th){
 if(Lx(c).kind==='drill')return '<div id="tb" class="notes-pattern '+(th?'':'hide')+'">'+esc(COURSE[unitOf(c)].pattern)+'</div>';
 const row=t=>'<tr><th scope="row">'+RU_T[t]+'</th>'+RU_ORDER_Y.map(y=>t===c.t&&y===c.y?'<td class="on" aria-current="true">●</td>':'<td>—</td>').join('')+'</tr>';
 return '<table id="tb" aria-label="Подсказка по времени и типу предложения" class="grammar-matrix '+(th?'':'hide')+'"><thead><tr><th></th>'+RU_ORDER_Y.map(y=>'<th>'+RU_Y[y]+'</th>').join('')+'</tr></thead><tbody>'+RU_ORDER_T.map(row).join('')+'</tbody></table>'
}
function focusDesktopAnswer(){
 if(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches&&!navigator.userAgentData?.mobile&&!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||''))$('#in')?.focus({preventScroll:true})
}
function switchSessionMode(hf){
 if(!S||!$('#in'))return;
 const value=$('#in').value,feedback=$('#fb').innerHTML,old={tries:S.tries,mode:S.mode,retryDraft:S.retryDraft,editingAnswer:S.editingAnswer};
 clearWrongAdvance();stopRec();cancelAudio();releaseWake();S.tok++;S.hf=hf?1:0;S.paused=false;
 card(true);Object.assign(S,old);$('#in').value=value;$('#fb').innerHTML=feedback;acts();
 if(hf){wake();if(S.mode!=='ok'){if(value||S.tries)hfListen(++S.tok);else hfRun()}}
}
function sessionLanguage(value){
 if(!S)return;
 const listen=!!S.hf;clearWrongAdvance();stopRec();cancelAudio();S.tok++;setPromptLanguage(value);S.promptPending=false;
 const other=$('#lessonQuick #promptLanguage');if(other)other.value=value;
 $('#taskAudio').textContent='';refreshTaskAudio();prepareWindow();
 if(S.mode!=='ok'&&!S.paused){if(listen)hfRun();else if(normalPromptAuto)playCurrentTask()}
}
function card(switching=false){clearWrongAdvance();S.resumeQuick=false;cancelAudio();if(S.hf){S.tok++}const c=cur(),L=Lx(c);S.tries=0;S.mode="ask";S.retryDraft=false;S.editingAnswer=false;S.manualPaused=false;S.promptPending=false;S.wh=characterName(c)||S.names[S.q[0]];const th=!c.dlg&&D.table;
 view(`<div class="top"><button class="back" onclick="goBack()">‹</button><span class="tag">${{lesson:UNITS[S.unit||activeUnit].title,exam:"Экзамен",dlg:"Диалог"}[S.m]}${L.own?" · моё слово":""}</span><button class="lnk" onclick="fix()">⚑ исправить</button><button class="lnk" onclick="D.table=!D.table;save();$('#tb')&&$('#tb').classList.toggle('hide')">${L.kind==='drill'?'подсказка':'таблица'}</button></div>
 <details class="lesson-menu"><summary aria-label="Меню урока">Меню урока <span>⌄</span></summary>${promptLanguageSelect().replace('id="promptLanguage"','id="sessionPrompt"').replace('setPromptLanguage','sessionLanguage')}<label class="prompt-auto"><input type="checkbox" ${S.hf||S.paused?'checked':''} onchange="switchSessionMode(this.checked)"> Без рук</label><div class="lesson-tools"><button class="btn g" id="quickToggle" type="button" aria-expanded="false" aria-controls="lessonQuick" onclick="openQuickSettings()">⚙ Настройки</button><button class="btn g" type="button" onclick="toggleLessonInfo()">ⓘ Об уроке</button></div></details>${quickSettingsMarkup()}
 <div class="card task-card"><div class="task-heading"><div class="tag" id="taskLabel">${taskLabel(c)}</div><button type="button" class="task-play" onclick="playCurrentTask()" aria-label="Озвучить задание" title="Озвучить задание · Ctrl + Space"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5ZM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg></button></div><div class="task russian-task" id="taskText" lang="${promptLanguage==="ru"?"ru":"en"}">${esc(taskPrompt(c))}</div>
 ${c.dlg?'':grammarTable(c,th)}<div class="mk" id="taskAudio"></div></div>${lessonInfoMarkup(true)}
 ${S.hf?'<div class="row"><button class="btn g" onclick="hfPause()" title="Alt + Space">⏸ Пауза</button><button class="btn g" onclick="hfRepeat()">🔊 Повторить</button></div><div class="mk" id="speechHint" style="margin-top:8px"></div>':S.paused?'<div class="row"><button class="btn" onclick="hfResume()">▶ Продолжить без рук</button></div>':""}<div class="iw"><input id="in" lang="en-US" type="text" enterkeyhint="done" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Скажи в микрофон или напиши…"><button class="er" onclick="erase()" aria-label="Стереть">✕</button></div>
 <div id="fb"></div><div class="row" id="act"></div>
 <div class="micwrap"><button class="mic mic-wide" id="mic" aria-label="Говорить" title="Space — начать или перезапустить запись"><span class="mic-symbol">🎤</span><span class="mic-meter mic-wave" id="micMeter" data-state="off" aria-hidden="true"><i style="--amp:0.43;--delay:0.000s;--speed:0.62s"></i><i style="--amp:0.51;--delay:-0.057s;--speed:0.74s"></i><i style="--amp:0.58;--delay:-0.114s;--speed:0.86s"></i><i style="--amp:0.65;--delay:-0.171s;--speed:0.98s"></i><i style="--amp:0.72;--delay:-0.228s;--speed:1.10s"></i><i style="--amp:0.78;--delay:-0.285s;--speed:0.62s"></i><i style="--amp:0.84;--delay:-0.342s;--speed:0.74s"></i><i style="--amp:0.88;--delay:-0.399s;--speed:0.86s"></i><i style="--amp:0.93;--delay:-0.456s;--speed:0.98s"></i><i style="--amp:0.96;--delay:-0.513s;--speed:1.10s"></i><i style="--amp:0.98;--delay:-0.570s;--speed:0.62s"></i><i style="--amp:1.00;--delay:-0.627s;--speed:0.74s"></i><i style="--amp:1.00;--delay:-0.684s;--speed:0.86s"></i><i style="--amp:1.00;--delay:-0.741s;--speed:0.98s"></i><i style="--amp:0.98;--delay:-0.798s;--speed:1.10s"></i><i style="--amp:0.96;--delay:-0.855s;--speed:0.62s"></i><i style="--amp:0.93;--delay:-0.912s;--speed:0.74s"></i><i style="--amp:0.88;--delay:-0.969s;--speed:0.86s"></i><i style="--amp:0.84;--delay:-1.026s;--speed:0.98s"></i><i style="--amp:0.78;--delay:-1.083s;--speed:1.10s"></i><i style="--amp:0.72;--delay:-1.140s;--speed:0.62s"></i><i style="--amp:0.65;--delay:-1.197s;--speed:0.74s"></i><i style="--amp:0.58;--delay:-1.254s;--speed:0.86s"></i><i style="--amp:0.51;--delay:-1.311s;--speed:0.98s"></i><i style="--amp:0.43;--delay:-1.368s;--speed:1.10s"></i></span><span class="mk" id="micSignal">Микрофон выключен</span><span class="tag" id="ml">Нажми и говори</span></button></div>`,1,null,"session");
 const input=$("#in");input.addEventListener("pointerdown",beginAnswerEdit);input.addEventListener("beforeinput",beginAnswerEdit);input.addEventListener("input",()=>{beginAnswerEdit();if(S.mode==='wrong'){S.mode='ask';acts()}});focusDesktopAnswer();acts();mic();prog();if(S.hf){$("#speechHint").textContent=speechHint();if(!switching)hfRun()}else if(!switching&&!S.paused&&normalPromptAuto)playCurrentTask();prepareWindow();refreshTaskAudio()}
function fix(){const c=cur(),a=prompt("Как правильно сказать? (сохраню как допустимый вариант)",c.dlg?"":sent(c));if(!a||!a.trim())return;
 (D.alt[key(c)]=D.alt[key(c)]||[]).push(norm(a));save();$("#fb").innerHTML='<div class="msg ok">Вариант принят: засчитаю его как верный</div>'}
// Editing takes over only the current answer, leaving hands-free mode enabled.
function beginAnswerEdit(){
 if(!S||S.mode==='ok'||S.editingAnswer)return;
 clearWrongAdvance();S.tok++;S.editingAnswer=true;S.retryDraft=false;S.promptPending=false;
 cancelAudio();stopRec();if(S.hf){$('#ml').textContent='Редактирование · Enter или «Проверить»';const hint=$('#speechHint');if(hint)hint.textContent='Исправь текст или нажми микрофон, чтобы снова говорить.'}
}
function erase(){if(S.hf){hfRetry();return}stopRec();if(S.mode==='wrong'){S.mode='ask';acts()}$("#in").value="";if(S.mode!="ok")$("#fb").innerHTML="";$("#ml").textContent="Стёрто — диктуй снова";$("#in").focus()}
function retryWrong(){if(!S||S.mode!=="wrong")return;S.mode="ask";acts();restartSpeech()}
function restartSpeech(){if(!S||S.mode==="ok")return;if(S.mode==="wrong"){retryWrong();return}if(S.paused){hfResume();return}if(S.hf){hfRetry();return}const resume=S.manualPaused;S.manualPaused=false;S.editingAnswer=false;S.retryDraft=false;cancelAudio();stopRec();if(!resume){$("#in").value="";$("#fb").innerHTML=""}startManualSpeech()}
function startManualSpeech(){if(!S||S.mode==="ok")return;if(isLocalCaptureEngine())startSelectedLocal(null,false);else startBrowserRecognition(null,false)}
function openKeyboardDictation(){
 const input=$('#in');
 if(!S||!input||S.mode==='ok')return;
 beginAnswerEdit();
 input.focus();
 input.select();
 $('#ml').textContent='Выбери английский язык и нажми микрофон на клавиатуре. Затем нажми «Проверить».';
}
function acts(){const micButton=$("#mic");if(micButton)micButton.disabled=S.mode==="ok";$("#act").innerHTML=S.mode=="ok"?`<button class="btn" onclick="next()">Дальше →</button>`:S.mode==="wrong"?`<button class="btn g" onclick="check()">Проверить</button><button class="btn" onclick="next()">Дальше →</button>`:`<button class="btn" onclick="check()">Проверить</button>`
 if(S.mode!=='ok'&&(/Android/i.test(navigator.userAgent)||navigator.userAgentData?.platform==='Android')){
  const btn=document.createElement('button');
  btn.type='button';btn.className='btn g';btn.id='dictate';
  btn.textContent='🎙 Gboard';btn.setAttribute('aria-label','Открыть клавиатуру для диктовки');
  btn.onclick=openKeyboardDictation;
  $('#act').prepend(btn);
 }
}
function pick(c,v){if(c.dlg){const A=build(c.t,0,"I",Lx(c)),B=build(c.t,1,"I",Lx(c)),a=diff(A,v),b=diff(B,v);return a.bad.length<=b.bad.length?{sx:A,d:a}:{sx:B,d:b}}const marker=MK[c.t].toLowerCase(),n=norm(v);let best=null;for(const sx of answerVariants(c)){const expected=norm(sx.map(s=>s.w).join(" "));const inputs=new Set([n]);if(Lx(c).kind==='drill'){
 const unit=unitOf(c);
 if(unit===36) inputs.add(n.replace(/^(she said|he told me) that /,'$1 '));
 if(unit===35) inputs.add(n.replace('know whether ','know if '));
 if(unit===15) inputs.add(n.replace('stay at home','stay home'));
 inputs.add(n.replace(/\b(i|you|we|they)'ve\b/g,'$1 have').replace(/^(she|he|it) is /,(_,p)=>expected.startsWith(p+' has ')&&/'s\b/i.test(v)?p+' has ':p+' is ').replace(/\b(i|we|they|you|she|he)'d\b/g,(_,p)=>p+(expected.includes(p+' had ')?' had':' would ')).replace(/\s+/g,' '))}else if(!Lx(c).wh&&!Lx(c).kind?.includes("continuous")&&!(" "+expected+" ").includes(" "+marker+" ")){const variations=c.t===1?[marker,"everyday"]:[marker];for(const m of variations){if(n.endsWith(" "+m))inputs.add(n.slice(0,-m.length-1));if(n.startsWith(m+" "))inputs.add(n.slice(m.length+1));}}const subject=norm(sx.find(s=>s.t==='S')?.w||'');if(subject&&expected.startsWith(subject+" would like ")&&n.startsWith(subject+"'d like "))inputs.add(subject+" would "+n.slice(subject.length+3));if(subject&&expected.startsWith(subject+" is "))for(const input of [...inputs])if(input.startsWith(subject+"'s "))inputs.add(subject+" is "+input.slice(subject.length+3));for(const input of inputs){const d=diff(sx,input);if(!best||d.bad.length<best.d.bad.length)best={sx,d};if(!d.bad.length)return best}}return best}
function check(silent=false){if(!silent&&S.retryDraft)beginAnswerEdit();if(!silent&&!S.editingAnswer&&finishSpeechForCheck())return;if(S.hf&&!silent){hfJudge(S.tok);return}const c=cur(),v=S.editingAnswer?$("#in").value.trim():visibleSpeech($("#in").value);$("#in").value=v;if(!v.trim()||S.mode=="ok")return;cancelAudio();stopRec();S.editingAnswer=false;S.retryDraft=false;
 const{sx,d}=pick(c,v),fb=$("#fb"),al=(D.alt[key(c)]||[]).includes(norm(v));
 if(!d.bad.length||al){if(c.st!="bad"){c.st="ok";if(S.m=="lesson")c.s="l"}S.mode="ok";fb.innerHTML=`<div class="msg ok">Верно ✓</div>`+chips(sx)+variantButtons(c,sx);if(!silent){const session=S,tok=S.tok;saySequence(["Correct.",al?v:answerText(c,sx)],()=>{if(S===session&&S.tok===tok&&cur()===c&&S.mode==='ok'){clearWrongAdvance();wrongTimer=setTimeout(()=>{if(S===session&&S.tok===tok&&cur()===c&&S.mode==='ok'&&$('#in'))next()},500)}},cardVoice(c))}}
 else{
  S.tries++;
  // Only a second failed submission opens the answer and advance controls.
  S.mode=S.tries===1?'ask':'wrong';
  S.retryDraft=true;
  if(S.tries>=2&&c.st!="bad"){c.st="bad";c.e++;if(S.m=="exam"&&c.s=="l")c.s="a"}fb.innerHTML=`<div class="msg bad">${S.tries===1?'Попытка 2 из 2 · Ошибка пока не засчитана. Повтори или исправь текст.':'Повтори образец или переходи дальше.'}</div><div class="mk">Твой ответ · ${esc(v)}</div>`+(S.tries>1?chips(sx):'');if(!silent){saySequence(retryFeedback(c,sx),null,cardVoice(c));focusDesktopAnswer()}}
 save();acts();prog()}
function reveal(){const c=cur(),sx=c.dlg?build(c.t,0,"I",Lx(c)):sl(c);if(S.hf){stopRec();hfCommand('show',S.tok);return}$("#fb").innerHTML=`<div class="msg">Образец (нажми — услышишь), потом повтори вслух:</div>`+chips(sx)+variantButtons(c,sx);saySequence(feedbackAnswers(c,sx),null,cardVoice(c));$("#in").value=""}
function skip(){S.q.push(S.q.shift());card()}
function next(){if(!S?.q?.length)return;clearWrongAdvance();stopRec();cancelAudio();S.q.shift();S.q.length?card():finish()}
function finish(){if(S.hf||S.paused)hfStop(1);clearPreloads();const n=S.cs.length,ok=S.cs.filter(c=>c.st=="ok").length,x=stats(),pc=Math.round(ok/n*100),ls=S.m=="lesson";
 view(`<div class="top"><span class="tag">${ls?"Сессия":S.m=="exam"?"Экзамен":"Диалог"} завершён</span></div><div class="card"><div class="big">${pc}%</div>
 <p class="sub" style="text-align:center;margin:0">${pc>=90?"Порог 90% взят 🎉":"Порог 90% не взят"}${S.m=="exam"&&pc<90?" — ошибочные вернулись в набор":""}</p>
 <div class="stat"><span>верно <b>${ok}</b></span><span>с ошибкой <b>${n-ok}</b></span>${ls?`<span>в запасе <b>${x.r}</b></span>`:""}</div></div>
 ${ls&&x.l/x.n>=.9?`<div class="msg ok" style="margin:0 0 10px">${activeUnit>3?'Практика пройдена':'Урок освоен'}: ${x.l} из ${x.n} 🎉</div>`:""}
 ${ls?`<button class="btn" onclick="startS('lesson')">Продолжить</button><div class="row"><button class="btn g" onclick="resetL()">Урок заново</button><button class="btn g" onclick="lesson()">К уроку</button></div>`:`<button class="btn" onclick="startS('${S.m}')">Ещё раз</button><div class="row"><button class="btn g" onclick="home()">К урокам</button></div>`}`,0,"home","finish")}
function prog(){const n=S.cs.length,ok=S.cs.filter(c=>c.st=="ok").length,bad=S.cs.filter(c=>c.st=="bad").length;
 $("#prog .pi").innerHTML=`<div class="seg">${S.cs.map(c=>`<i class="${c.st=="new"?"":c.st}"></i>`).join("")}<span class="mark"></span></div>
 <div class="stat"><span>✓ <b>${ok}</b> &nbsp; ✗ <b>${bad}</b> &nbsp; осталось <b>${S.q.length}</b></span><span>сессия <b>${Math.round(ok/n*100)}%</b> из 90%</span></div>`}
function exam(){const n=courseCards().filter(c=>c.s!="r").length;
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
 <div class="card"><div class="tag">Мои имена · he / she</div><div class="row name-fields"><input id="nn" type="text" placeholder="Daniel" aria-label="Имя" maxlength="80"><select id="ng" aria-label="Местоимение"><option value="she">she</option><option value="he">he</option></select></div>
 <div class="row"><button id="nameSave" class="btn g" onclick="addN()">Добавить имя</button><button id="nameCancel" class="btn g" onclick="cancelN()" hidden>Отмена</button></div><div id="nameStatus" class="mk" role="status"></div><div class="name-list">${['he','she'].flatMap(g=>D.names[g].map((n,i)=>`<div class="name-item"><div><b>${esc(n)}</b><small>${g}</small></div><button class="name-action" onclick="editN('${g}',${i})" title="Редактировать" aria-label="Редактировать ${esc(n)}">✎</button><button class="name-action name-remove" onclick="delN('${g}',${i})" title="Удалить" aria-label="Удалить ${esc(n)}">×</button></div>`)).join('')||'<p class="mk">Пока нет своих имён.</p>'}</div></div>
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
function cancelN(){const el=$("#nn");if(!el)return;delete el.dataset.editGroup;delete el.dataset.editName;el.value='';$("#ng").value='she';$("#nameSave").textContent='Добавить имя';$("#nameCancel").hidden=true;$("#nameStatus").textContent=''}
function editN(g,i){const n=D.names[g]?.[i];if(!n)return;const el=$("#nn");el.dataset.editGroup=g;el.dataset.editName=n;el.value=n;$("#ng").value=g;$("#nameSave").textContent='Сохранить';$("#nameCancel").hidden=false;$("#nameStatus").textContent='';el.focus()}
function addN(){const el=$("#nn"),n=el.value.trim().replace(/\s+/g,' '),g=$("#ng").value,oldGroup=el.dataset.editGroup,oldName=el.dataset.editName,status=$("#nameStatus");if(!n||!['he','she'].includes(g)){status.textContent='Введи имя';return}
 const original=oldGroup?D.names[oldGroup].indexOf(oldName):-1;
 if(oldGroup&&original<0){status.textContent='Имя изменилось. Открой его для редактирования снова.';return}
 const duplicate=['he','she'].some(group=>D.names[group].some((x,i)=>nameKey(x)===nameKey(n)&&!(group===oldGroup&&i===original)));
 if(duplicate&&!oldGroup){status.textContent='Имя уже добавлено. Нажми карандаш, чтобы изменить местоимение.';return}
 if(duplicate&&oldGroup&&nameKey(n)!==nameKey(oldName)){status.textContent='Такое имя уже существует';return}
 if(oldGroup)D.names[oldGroup].splice(original,1);
 // If the same name was added to both groups earlier, keep the selected group only.
 for(const group of ['he','she'])D.names[group]=D.names[group].filter(x=>nameKey(x)!==nameKey(n));
 D.names[g].push(cap(n));save();clearPreloads();words();$("#nameStatus").textContent=oldGroup?'Имя обновлено ✓':'Имя добавлено ✓'}
function delN(g,i){const name=D.names[g]?.[i];if(!name||!confirm('Удалить '+name+' из '+g+'?'))return;D.names[g].splice(i,1);save();clearPreloads();words();$("#nameStatus").textContent='Имя удалено ✓'}
function mic(){
 const b=$("#mic"),l=$("#ml");
 if(!isLocalCaptureEngine()&&!(window.SpeechRecognition||window.webkitSpeechRecognition)){b.style.opacity=.4;l.textContent="Голос тут не поддерживается — пиши текстом";return}
 b.onclick=restartSpeech;
}


// Session keyboard shortcuts; leave ordinary typing and native button activation intact.
document.addEventListener("keydown",e=>{
 if(e.key==="Enter"||e.code==="NumpadEnter"){
  const input=$("#in");
  if(!S||!input||S.paused||S.mode==="ok"||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
  if(($("#lessonQuick")&&!$("#lessonQuick").hidden)||($("#lessonInfo")&&!$("#lessonInfo").hidden))return;
  if(e.target!==input&&e.target!==$("#mic")&&e.target!==document.body&&e.target!==document.documentElement)return;
  if(!input.value.trim()&&!ron&&!localCapture)return;
  e.preventDefault();if(!e.repeat)check();return
 }
 if(e.code!=="Space"||e.repeat||e.isComposing||!$("#in")||!$("#mic")||!S||e.metaKey||e.shiftKey)return;if(e.ctrlKey&&e.altKey)return;const editable=e.target?.closest?.("input,textarea,select,[contenteditable=true]");if(e.target?.closest?.(".lesson-menu, .matrix-editor"))return;if($("#lessonQuick")&&!$("#lessonQuick").hidden||$("#lessonInfo")&&!$("#lessonInfo").hidden)return;if(!e.ctrlKey&&!e.altKey&&!S.paused&&(S.mode==='ok'||S.mode==='wrong'&&e.target!==$('#in'))){e.preventDefault();next();return}if(S.mode==='ok'||!e.ctrlKey&&!e.altKey&&editable&&(e.target!==$('#in')||S.editingAnswer||$('#in').value.length))return;e.preventDefault();if(e.ctrlKey){if(S.hf)hfRepeat();else if(!S.paused)playCurrentTask(false)}else if(e.altKey){if(S.hf)hfPause();else if(S.paused)hfResume();else if(S.manualPaused)restartSpeech();else{S.manualPaused=true;cancelAudio();stopRec();$("#ml").textContent="Пауза — нажми микрофон для продолжения"}}else restartSpeech()});


