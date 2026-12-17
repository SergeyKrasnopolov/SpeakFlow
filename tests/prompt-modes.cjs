const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const app=read('app.js'),imp=read('improvements.js');
const section=(s,a,b)=>{const start=s.indexOf(a),end=s.indexOf(b,start);assert(start>=0&&end>start);return s.slice(start,end)};
const storage=new Map();
const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))};
const source=section(app,'const $=','function view(')+section(app,'const RU_T=','function grammarTable(')+section(imp,'const FEEDBACK=','function cardVoice(')+section(app,'function pick(','function check(');
const run=new Function('localStorage','window','document','clearPreloads','assert',source+`
 const c={k:'she',lx:3,t:1,y:0};
 assert.equal(D.cards.filter(c=>c.k==='it'&&unitOf(c)===1).length,9);
 assert.equal(LEX0.length,6);
 assert.equal(init().cards.length,100);
 const d=init();d.cards[0].s='l';ensureItCards(d);ensureItCards(d);assert.equal(d.cards.length,109);assert.equal(d.cards[0].s,'l');
 assert.equal(pick(c,'She reads books every day.').d.bad.length,0);
 assert.equal(pick(c,'Every day, she reads books.').d.bad.length,0);
 assert.equal(pick(c,'She reads books everyday.').d.bad.length,0);
 assert.notEqual(pick(c,'She read books every day.').d.bad.length,0);
 assert.notEqual(pick(c,'She reads books yesterday.').d.bad.length,0);
 assert.notEqual(pick(c,'She reads books every day at school.').d.bad.length,0);
 const q={...c,y:2};assert.equal(pick(q,'Does she read books every day?').d.bad.length,0);
 assert.notEqual(pick(q,'Do she read books every day?').d.bad.length,0);
 assert.equal(pick({...c,t:0},'She read books yesterday.').d.bad.length,0);
 assert.equal(pick({...c,t:2},'She will read books tomorrow.').d.bad.length,0);
 const it=D.cards.find(c=>c.k==='it'&&c.t===1&&c.y===2);assert.equal(pick(it,'Does it work properly every day?').d.bad.length,0);
 assert.match(taskPrompt(c),/Statement/);setPromptLanguage('ru');assert.match(taskPrompt(c),/[а-я]/i);setPromptLanguage('en');assert.match(taskPrompt(q),/Ask a question/);assert.match(taskPrompt(q),/every day/);assert.match(taskPrompt(q),/“she”/);assert(!taskPrompt(q).includes('Does she read'));
 assert.match(taskPrompt(it),/“it”/);assert.equal(localStorage.getItem('sf-prompt-language'),'en');
 const n=D.cards.length;ensureCourse(D);assert.equal(D.cards.length,n);
 for(const unit of [1,2,3]){
 const deck=lessonCards(unit);assert.equal(deck.length,100);assert.equal(new Set(deck.map(key)).size,100);
 const ids=deck.map(key).sort();deck[45].s='l';deck[47].e++;assert.deepEqual(lessonCards(unit).map(key).sort(),ids);
 assert.deepEqual(new Set(deck.map(c=>c.lx)),new Set(D.cards.filter(c=>unitOf(c)===unit).map(c=>c.lx)));
 }
 for(const c of D.cards){assert.doesNotMatch(ruPrompt(c),/undefined|·/);assert(ruPrompt(c).endsWith(c.y===2?'?':'.'))}
 assert.equal(ruPrompt({t:2,y:1,k:'you',lx:5}),'Ты не приготовишь ужин.');
 assert.equal(ruPrompt({t:0,y:2,k:'she',lx:3}),'Она прочитала книги?');
 assert.equal(ruPrompt({t:1,y:0,k:'he',lx:0}),'Он работает здесь.');
 for(const c of D.cards)assert.equal(pick(c,sent(c)).d.bad.length,0);
 const whoCard=D.cards.find(c=>Lx(c).kind==='whoSubject'&&c.t===1);assert.equal(sent(whoCard),'Who helps you?');
 const name=D.cards.find(c=>Lx(c).kind==='nameQuestion');assert.equal(sent(name),'What is her name?');
 const would=D.cards.find(c=>Lx(c).kind==='wouldLike'&&c.k==='I'&&c.y===0);assert.equal(sent(would),'I would like to travel.');
 return true;
 `);
assert(run(localStorage,{}, {querySelector:()=>null,querySelectorAll:()=>[]},()=>{},assert));
assert(!app.includes('id="bufferStatus"'));assert(app.includes('restartSpeech'));
console.log('PASS: prompt language, nine supplementary it cards, optional matching time markers, grammatical errors, and retry UI');

