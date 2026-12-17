const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const nodes={},events={},store=new Map(),cache=new Map();
const node=()=>({style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},value:'',hidden:true,select(){},innerHTML:'',textContent:''});
for(const id of ['app','nav','prog','prog .pi','act','fb','in','ml','mic','speechHint','taskAudio','packStatus','packLibrary','taskText','taskLabel','lessonInfo','lessonQuick'])nodes['#'+id]=node();
const ctx={console,assert,URL,Blob,Response,TextEncoder,TextDecoder,clearTimeout,setTimeout,clearInterval,setInterval,
 localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},history:{state:null,replaceState(x){this.state=x},pushState(x){this.state=x},go(){},back(){}},location:{href:'https://example.org/SpeakFlow/'},navigator:{onLine:false},scrollTo(){},addEventListener(){},document:{referrer:'',body:node(),querySelector:k=>nodes[k]||null,querySelectorAll:()=>[],addEventListener:(k,fn)=>events[k]=fn},
 caches:{open:async()=>({keys:async()=>[...cache.keys()].map(url=>({url})),put:async(k,r)=>cache.set(k,r),match:async k=>cache.get(k)?.clone()})},events,cache};
ctx.window=ctx;vm.createContext(ctx);
for(const f of ['app','audio','updates','sync','offline','improvements'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8'),ctx,{filename:f+'.js'});
vm.runInContext(`(async()=>{
 assert.equal(courseCards().length,300);assert(packEntries('en').size<=614);
 for(const u of [1,2,3]){const cs=lessonCards(u);assert.equal(new Set(cs.map(c=>c.t+'-'+c.y)).size,9);assert(new Set(cs.map(c=>c.k)).size>=6)}
 assert($('#app').innerHTML.includes('unit-actions'));
 for(const unit of [1,2,3]){
  activeUnit=unit;const html=lessonInfoMarkup();
  assert(!html.includes('Конструктор'));assert.equal(html.split('id="notesGrid"').length,2);
  assert(html.indexOf('Посмотреть слова урока')<html.indexOf('notes-rules'));assert(html.indexOf('aria-label="Кто"')<html.indexOf('aria-label="Слово или конструкция"'));
 }
 let focused=0;$('#in').focus=()=>focused++;window.matchMedia=()=>({matches:true});
 normalPromptAuto=false;launchUnit(1,0);const c=cur();assert.equal(focused,1);
 assert(!$('#app').innerHTML.includes('taskGrid'));assert(!grammarTable(c,true).includes('<button'));assert.equal(grammarTable(c,true).split('aria-current').length,2);
 navigator.userAgent='Android';focusDesktopAnswer();assert.equal(focused,1);navigator.userAgent='';window.matchMedia=()=>({matches:false});focusDesktopAnswer();assert.equal(focused,1);
 assert.equal(cellFormula({lx:0,k:'he',t:1,y:0}),'S + Vs');assert.equal(cellFormula({lx:0,k:'he',t:0,y:2}),'Did + S + V1?');
 
 assert.equal((matrixCells(c,'taskGrid').match(/<button/g)||[]).length,9);
 const input=$('#in');input.value='draft';hfListen=()=>{};hfRun=()=>{};switchSessionMode(true);assert.equal(input.value,'draft');assert.equal(cur(),c);assert(S.hf);
 sessionLanguage('ru');assert.equal($('#taskText').textContent,ruPrompt(c));switchSessionMode(false);assert.equal(cur(),c);
 saySequence=()=>{};input.value=sent(c);
 const enter=target=>events.keydown({key:'Enter',target,preventDefault(){}});enter(input);assert.equal(S.mode,'ok');
 events.keydown({code:'Space',target:input,preventDefault(){}});assert.notEqual(cur(),c);
 input.value=sent(cur());let finished=0;rec={sfFinish:checkAfter=>{if(checkAfter)finished++}};enter($('#mic'));assert.equal(finished,1);rec=null;
 enter($('#mic'));assert.equal(S.mode,'ok');
 
 const wav=new Uint8Array(64);wav.set(new TextEncoder().encode('RIFF'));wav.set(new TextEncoder().encode('WAVE'),8);
 const orig=clipKey('Hello','male',1),alt=clipKey('Hello','female',.9),{prefix,header}=packHeader([{k:orig,n:64}]),file=new Blob([prefix,header,wav]);
 await importPack(file);assert.equal(cache.size,1);assert.equal(clipIndex.size,1);assert.equal((await diskGet(alt)).size,64);
 await importPack(file);assert(lastImport.includes('Новых записей нет'));assert.equal(cache.size,1);
 assert(!matchClip(ruClipKey('Hello','male',1)));assert(!matchClip(clipKey('Hello?','male',1)));
 allowRecordedVariants=false;assert(!matchClip(alt));assert.equal(matchClip(orig),orig);
 console.log('PASS: full app startup, 300 cards, all matrix cells, in-session switches, Space, Cache API simulation and duplicate import');
})()`,ctx).catch(e=>{console.error(e);process.exitCode=1});
