let modelPromise=null;
async function model(size){
 if(!modelPromise)modelPromise=(async()=>{
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2');
 env.allowLocalModels=false;env.useBrowserCache=true;
 if(env.backends?.onnx?.wasm){env.backends.onnx.wasm.numThreads=self.crossOriginIsolated?Math.min(4,Math.max(1,(navigator.hardwareConcurrency||2)-1)):1;env.backends.onnx.wasm.proxy=false}
 return pipeline('automatic-speech-recognition',size==='base'?'onnx-community/whisper-base.en':'onnx-community/whisper-tiny.en',{device:'wasm',dtype:'q8',progress_callback:p=>self.postMessage({type:'progress',file:p.file||'',status:p.status,loaded:p.loaded,total:p.total,progress:p.progress})});
 })().catch(e=>{modelPromise=null;throw e});
 return modelPromise;
}
self.onmessage=async e=>{const {id,type,audio,model:size}=e.data;try{const m=await model(size);if(type==='prepare'){await m(new Float32Array(16000),{return_timestamps:false});self.postMessage({id,ready:true});return}const r=await m(audio,{return_timestamps:false,max_new_tokens:64});self.postMessage({id,text:r.text||''})}catch(e){self.postMessage({id,error:String(e?.message||e)})}};
