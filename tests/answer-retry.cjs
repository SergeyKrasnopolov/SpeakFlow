const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const nodes={},events={},store=new Map(),cache=new Map();
const node=()=>({style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){}},handlers:{},addEventListener(k,fn){this.handlers[k]=fn},focus(){},value:'',hidden:true,select(){},innerHTML:'',textContent:''});
for(const id of ['app','nav','prog','prog .pi','act','fb','in','ml','mic','speechHint','taskAudio','packStatus','packLibrary','taskText','taskLabel','lessonInfo','lessonQuick'])nodes['#'+id]=node();
const ctx={console,assert,URL,Blob,Response,TextEncoder,TextDecoder,clearTimeout,setTimeout,clearInterval,setInterval,
 localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},history:{state:null,replaceState(x){this.state=x},pushState(x){this.state=x},go(){},back(){}},location:{href:'https://example.org/SpeakFlow/'},navigator:{onLine:false},scrollTo(){},addEventListener(){},document:{referrer:'',body:node(),querySelector:k=>nodes[k]||null,querySelectorAll:()=>[],addEventListener:(k,fn)=>events[k]=fn},
 caches:{open:async()=>({keys:async()=>[...cache.keys()].map(url=>({url})),put:async(k,r)=>cache.set(k,r),match:async k=>cache.get(k)?.clone()})},events,cache};
ctx.window=ctx;vm.createContext(ctx);
for(const f of ['course','app','audio','updates','sync','offline','improvements'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8'),ctx,{filename:f+'.js'});

vm.runInContext(`(()=>{
 normalPromptAuto=false;
 saySequence=()=>{};
 hfRun=()=>{};
 prepareWindow=()=>{};
 refreshTaskAudio=()=>{};
 class FakeRecognition {
  start(){this.onstart?.()}
  abort(){}
 }
 window.SpeechRecognition=FakeRecognition;
 const input=$('#in');
 launchUnit(1,0);
 const start=(handsFree=false)=>{
  stopRec();clearWrongAdvance();S.hf=handsFree?1:0;card(true);const c=cur();c.st='new';c.s='a';return c
 };
 const submit=(text)=>{input.value=text;check()};
 let c=start(),before=c.e,answer=sent(c);
 submit('zebra nonsense');
 assert.equal(S.tries,1);assert.equal(c.e,before);assert.equal(c.st,'new');assert.equal(c.s,'a');assert.equal(input.value,'zebra nonsense');assert(S.retryDraft);
 input.handlers.pointerdown();submit(answer);
 assert.equal(c.e,before);assert.equal(c.st,'ok');assert.equal(c.s,'l');
 c=start();before=c.e;
 submit('zebra nonsense');submit('second wrong answer');assert.equal(c.st,'bad');assert.equal(c.e,before+1);
 submit(sent(c));assert.equal(c.st,'bad');assert.equal(c.e,before+1);

 c=start(true);before=c.e;answer=sent(c);input.value='zebra nonsense';hfJudge(S.tok);
 assert.equal(c.st,'new');assert.equal(c.e,before);assert.equal(input.value,'zebra nonsense');
 hfListen(S.tok);const old=rec;assert(old);
 old.onresult({results:[]});assert.equal(input.value,'zebra nonsense');
 input.handlers.pointerdown();assert.equal(S.hf,1);assert(!S.paused);assert.equal(rec,null);assert(S.editingAnswer);
 input.value=answer;input.handlers.input();
 old.onresult({results:[Object.assign([{transcript:'late speech'}],{isFinal:true})]});assert.equal(input.value,answer);
 events.keydown({key:'Enter',target:input,preventDefault(){}});
 assert.equal(c.st,'ok');assert.equal(c.e,before);assert.equal(S.hf,1);

 c=start(true);before=c.e;answer=sent(c);
 input.value='zebra nonsense';hfJudge(S.tok);hfListen(S.tok);
 rec.onresult({results:[Object.assign([{transcript:answer}],{isFinal:true})]});
 assert.equal(input.value,answer);assert(!S.retryDraft);
 hfJudge(S.tok);assert.equal(c.st,'ok');assert.equal(c.e,before);
 c=start(true);before=c.e;
 input.value='zebra nonsense';hfJudge(S.tok);assert.equal(speechBase(),'');
 updateSpokenAnswer('');assert.equal(input.value,'zebra nonsense');
 updateSpokenAnswer('second wrong answer');hfJudge(S.tok);assert.equal(c.st,'bad');assert.equal(c.e,before+1);
 stopRec();clearWrongAdvance();
 console.log('PASS: first attempt not counted; second attempt scores; editable transcript without pausing hands-free; stale ASR ignored; fresh retry replaces draft');
})()`,ctx);
