// Local Russian synthesis. Keep a single worker/model to avoid duplicating ~400 MB of weights.
const BASE='https://huggingface.co/Supertone/supertonic-3/resolve/feb60dc71302ce7b6144d8e4d514790a6fbf17ca';
let apiPromise=null,modelPromise=null,styles=new Map();
async function load(){
 if(!apiPromise)apiPromise=import('./vendor/supertonic-helper.js');
 const api=await apiPromise;
 if(!modelPromise)modelPromise=api.loadTextToSpeech(BASE+'/onnx',{executionProviders:['wasm'],graphOptimizationLevel:'all'},(name,i,n)=>self.postMessage({type:'progress',message:'Supertonic: '+name+' · '+i+'/'+n})).catch(e=>{modelPromise=null;throw e});
 const {textToSpeech}=await modelPromise;
 return {api,textToSpeech};
}
self.onmessage=async e=>{
 const {id,text,voice,rate}=e.data;
 try{
  if(typeof text!=='string'||!text.trim()||text.length>2000)throw Error('Unsupported prompt length');
  const {api,textToSpeech}=await load(),name=voice==='female'?'F1':'M1';
  if(!styles.has(name))styles.set(name,await api.loadVoiceStyle([BASE+'/voice_styles/'+name+'.json']));
  const spoken=text.replace(/\(а\)/gi,voice==='female'?'а':'').replace(/\s*\(it\)\s*$/i,'').trim();
  const {wav,duration}=await textToSpeech.call(spoken,'ru',styles.get(name),8,rate);
  const samples=wav.slice(0,Math.floor(textToSpeech.sampleRate*duration[0]));
  if(!samples.length)throw Error('Empty synthesized audio');
  const blob=new Blob([api.writeWavFile(samples,textToSpeech.sampleRate)],{type:'audio/wav'});
  self.postMessage({id,blob});
 }catch(e){self.postMessage({id,error:String(e?.message||e)})}
};
