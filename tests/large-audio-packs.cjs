const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','offline.js'),'utf8'),audio=fs.readFileSync(path.join(__dirname,'..','audio.js'),'utf8');
const code=src.slice(src.indexOf('const PACK_PART_BYTES='));
const M=1048576;
const run=new Function('assert','M', 'return (async()=>{'+
 'const PACK_MAGIC="SFAUDIO1",RU_MODEL="supertonic-3-ru-feb60dc-v1",CLIPS="test";let packRun=1,packBusy=false,packScan=0,packReady=0,packTotal=0;'+
 'const cache=new Map(),restored=new Map(),memoryClips=new Map(),messages=[];const caches={open:async()=>({keys:async()=>[...cache.keys()].map(k=>({url:\'https://example.test/__tts_cache__/\'+encodeURIComponent(k)})),match:async req=>{const k=typeof req===\'string\'?req:decodeURIComponent(req.url.split(\'/__tts_cache__/\')[1]);return cache.has(k)?{blob:async()=>cache.get(k)}:undefined}})};'+
 'let lastImport;const showLibrary=()=>{},scanPack=async()=>{},clipURL=k=>k,packStatus=s=>messages.push(s),renderPack=()=>{},diskPut=async(k,b)=>{restored.set(k,b);cache.set(k,b)},window={};'+code+`
 const key=(i,lang='en')=>JSON.stringify([lang==='en'?'kokoro-82m-q8-v1':RU_MODEL,i%2?'male':'female',.9,'Clip '+i]);
 const large=Array.from({length:110},(_,i)=>({k:key(i),n:6*M,req:key(i)}));
 for(const item of large)cache.set(item.req,{size:item.n});
 const groups=partitionPackItems(large);
 assert(groups.length>4);assert(groups.every(g=>g.bytes<=PACK_PART_BYTES));
 assert.deepEqual(groups.flatMap(g=>g.items),large,'all entries retained, in order');
 for(const g of groups)assert.equal(packHeader(g.items).bytes,g.bytes);
 const bigHeader=packHeader(large);assert(bigHeader.bytes>512*M);
 // A virtual 660MB file whose metadata is real; ensure the importer reads only
 // the small prefix and header, not the entire file.
 const metadata=new Blob([bigHeader.prefix,bigHeader.header]);
 let reads=0;
 const virtual={size:bigHeader.bytes,slice(a,b){assert(b<=metadata.size);reads++;return metadata.slice(a,b)}};
 const bigManifest=await readPackManifest(virtual);assert.equal(bigManifest.items.length,large.length);assert.equal(reads,2);
 let bytes=0,maxChunk=0,writes=0;
 await writePackItems(large,async b=>{const n=b.size??b.byteLength;bytes+=n;maxChunk=Math.max(maxChunk,n);writes++},1,'test');
 assert.equal(bytes,bigHeader.bytes);assert.equal(maxChunk,6*M);assert.equal(writes,large.length+2);
 // Round trip real WAV blobs from two independent old-format-compatible parts.
 const wav=new Uint8Array(64);wav.set(new TextEncoder().encode('RIFF'),0);wav.set(new TextEncoder().encode('WAVE'),8);
 const small=Array.from({length:6},(_,i)=>({k:key(200+i,i%2?'ru':'en'),n:wav.length,req:key(200+i,i%2?'ru':'en')}));
 for(const item of small){cache.set(item.req,new Blob([wav],{type:'audio/wav'}));memoryClips.set(item.k,'stale')}
 const parts=partitionPackItems(small,400);assert(parts.length>1);
 const files=[];
 for(const p of parts){const blobs=[];await writePackItems(p.items,b=>blobs.push(b),1,'test');files.push(new Blob(blobs));assert.equal(files.at(-1).size,p.bytes)}
 cache.clear();await importPack(files);assert.equal(restored.size,small.length);assert.equal(memoryClips.size,0);assert(messages.at(-1).includes('Импорт завершён'));
 assert.deepEqual([...restored.keys()],small.map(x=>x.k));
 for(const blob of restored.values())assert.deepEqual(new Uint8Array(await blob.arrayBuffer()),wav);
 await importPack(files);assert(lastImport.includes('Новых записей нет'));cache.clear();
 // Validate every manifest before writing, and reject damage.
 restored.clear();await importPack([files[0],new Blob(['not a pack'])]);assert.equal(restored.size,0);assert(messages.at(-1).startsWith('Импорт:'));
 // Legacy single-file argument remains valid.
 await importPack(files[0]);assert.equal(restored.size,parts[0].items.length);
 const bad={...small[0],n:11*M};assert.throws(()=>partitionPackItems([bad]),/Неподдерживаемая/);
 // Cancel before any write.
 let cancelledWrites=0;await assert.rejects(writePackItems(small,()=>cancelledWrites++,0,'test'),/Отменено/);assert.equal(cancelledWrites,0);
 // Exercise the real metadata preparation and one-file export entry point.
 cache.clear();
 for(const item of large)cache.set(item.req,{size:item.n,slice:()=>new Blob([wav.slice(0,12)])});
 cache.set(key(999),new Blob(['corrupt']));
 await exportPack();assert(packExportPlan);assert.equal(packExportPlan.items.length,large.length);assert.equal(packExportPlan.invalid,1);assert(packExportPlan.bytes>512*M);
 let written=0,closed=false,aborted=false;
 window.showSaveFilePicker=async()=>({createWritable:async()=>({write:async b=>{written+=b.size??b.byteLength},close:async()=>{closed=true},abort:async()=>{aborted=true}})});
 await saveWholePack();assert.equal(written,bigHeader.bytes);assert(closed&&!aborted);assert(packExportPlan.singleSaved);assert(messages.at(-1).includes('Экспорт завершён'));
 console.log('PASS: 660MB manifest and streaming writes, bounded 128MB parts, multiple-file WAV round trip, legacy import, preflight and cancellation');
 `+'})()');
assert(audio.includes('multiple hidden onchange="importPack(this.files)'));
run(assert,M).catch(e=>{console.error(e);process.exitCode=1});
