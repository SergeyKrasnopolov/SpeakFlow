let modelPromise=null;
async function getModel(){
 if(!modelPromise)modelPromise=(async()=>{
  const {KokoroTTS}=await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm');
  self.postMessage({type:'progress',message:'Kokoro: загрузка модели…'});
  return KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'wasm'});
 })().catch(e=>{modelPromise=null;throw e});
 return modelPromise;
}
self.onmessage=async e=>{const {id,text,voice,rate}=e.data;try{const model=await getModel();const data=await model.generate(text,{voice,speed:rate});self.postMessage({id,blob:data.toBlob()})}catch(e){self.postMessage({id,error:String(e?.message||e)})}};
