// Los índices apuntan al único MP4. El descodificador recibe grupos cerrados
// de tamaño fijo y conserva como máximo cuatro grupos alrededor del gesto.
export async function openFrames(video, wake, recover, surface=null) {
  if (!window.VideoDecoder) throw Error('VideoDecoder unavailable');
  const index=await video.index || await fetch(video.src.replace(/\.mp4$/,'.json')).then(r=>r.json());
  const {group,offsets,codec,description}=index;
  const config={codec,description:new Uint8Array(description),
    optimizeForLatency:true,hardwareAcceleration:'prefer-software'};
  if (!(await VideoDecoder.isConfigSupported(config)).supported) throw Error('Codec unavailable');
  const response=await video.stream || await fetch(video.src);
  if (!response.ok) throw Error('Video unavailable');
  const data=new Uint8Array(offsets.at(-1));
  const reader=response.body.getReader();
  const canvas=surface||document.createElement('canvas');
  if(!surface){
    canvas.width=video.width;
    canvas.height=video.height;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',video.getAttribute('aria-label'));
  }
  const ctx=canvas.getContext('2d',{alpha:false});
  const cache=new Map();
  let available=0, wanted=[], busy=false, disposed=false, shown=-1;
  const decoder=new VideoDecoder({
    output(frame) {
      const n=Math.round(frame.timestamp*48/1e6);
      if(disposed||!wanted.includes(Math.floor(n/group))) return frame.close();
      cache.get(n)?.close();
      cache.set(n,frame);
    },
    error:fail
  });
  decoder.configure(config);

  function close(){
    if(disposed)return;
    disposed=true;
    reader.cancel().catch(()=>{});
    if(decoder.state!=='closed')decoder.close();
    cache.forEach(frame=>frame.close());
    cache.clear();
    if(!surface){canvas.remove();video.hidden=false;}
  }
  function fail(){
    if(disposed)return;
    close();
    recover();
  }
  async function pump(){
    if(busy||disposed)return;
    const id=wanted.find(i=>i>=0&&(i+1)*group<offsets.length&&offsets[(i+1)*group]<=available&&!cache.has(i*group));
    if(id===undefined)return;
    busy=true;
    try {
      for(let n=id*group;n<(id+1)*group;n++){
        decoder.decode(new EncodedVideoChunk({
          timestamp:Math.round(n*1e6/48),type:n%group?'delta':'key',
          data:data.subarray(offsets[n],offsets[n+1])
        }));
      }
      await decoder.flush();
      if(disposed)return;
      if(wanted.includes(id)&&!cache.has(id*group))return fail();
      busy=false;
      wake();
      pump();
    } catch {fail();}
  }
  async function receive(){
    while(!disposed){
      const {done,value}=await reader.read();
      if(done){
        if(available<data.length)fail();
        return;
      }
      const length=Math.min(value.length,data.length-available);
      data.set(value.subarray(0,length),available);
      available+=length;
      pump();
    }
  }
  receive().catch(fail);
  function draw(position,direction){
    if(disposed)return;
    const frame=Math.round(position*(offsets.length-2));
    const id=Math.floor(frame/group);
    if(wanted[0]!==id||wanted[1]!==id+direction){
      wanted=[id,id+direction,id-direction,id+2*direction];
      for(const [n,f] of cache){
        if(!wanted.includes(Math.floor(n/group))){f.close();cache.delete(n);}
      }
      pump();
    }
    if(shown===frame||!cache.has(frame))return false;
    ctx.drawImage(cache.get(frame),0,0,canvas.width,canvas.height);
    if(!surface&&!canvas.isConnected){
      video.before(canvas);
      video.hidden=true;
    }
    shown=frame;
    return true;
  }
  return {draw,close,atEnd:()=>shown===offsets.length-2};
}
