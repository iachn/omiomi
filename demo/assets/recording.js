(() => {
  const start=document.getElementById('recordStart'),stop=document.getElementById('recordStop');
  const scope=document.getElementById('recordScope'),status=document.getElementById('recordStatus');
  const preview=document.getElementById('recordPreview'),video=document.getElementById('recordVideo'),download=document.getElementById('recordDownload');
  let recorder=null,stream=null,parts=[],previewUrl=null,timer=null,startedAt=0;
  const resetControls=()=>{start.disabled=false;stop.disabled=true;scope.disabled=false;clearInterval(timer);timer=null};
  function stopRecording(){if(recorder&&recorder.state!=='inactive')recorder.stop()}
  start.addEventListener('click',async()=>{
    if(recorder&&recorder.state!=='inactive')return;
    if(typeof MediaRecorder==='undefined'){status.textContent='此浏览器不支持录屏，请使用新版 Chrome 或 Edge。';return}
    start.disabled=true;scope.disabled=true;status.textContent='正在准备录制……';
    try{
      if(scope.value==='map'){
        const canvas=document.getElementById('scene');
        if(typeof canvas.captureStream!=='function')throw new Error('此浏览器不支持地图录制，请使用屏幕录制或新版浏览器。');
        stream=canvas.captureStream(30);
      }else{
        if(!navigator.mediaDevices||typeof navigator.mediaDevices.getDisplayMedia!=='function')throw new Error('当前页面无法请求屏幕共享，请在新版 Chrome 或 Edge 中打开，或选择仅录制游戏地图。');
        stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});
      }
      const options=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(x=>MediaRecorder.isTypeSupported(x));
      recorder=options?new MediaRecorder(stream,{mimeType:options}):new MediaRecorder(stream);
      parts=[];
      recorder.addEventListener('dataavailable',e=>{if(e.data&&e.data.size)parts.push(e.data)});
      recorder.addEventListener('error',()=>{status.textContent='录制发生错误，请停止后重新尝试。'});
      recorder.addEventListener('stop',()=>{
        clearInterval(timer);stream?.getTracks().forEach(track=>track.stop());
        const type=recorder.mimeType||'video/webm';const file=new Blob(parts,{type});
        if(!file.size){status.textContent='未生成有效画面，请重新录制。';resetControls();return}
        if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(file);
        video.src=previewUrl;download.href=previewUrl;download.download='guorizi-recording.'+(type.includes('mp4')?'mp4':'webm');
        preview.hidden=false;status.textContent='录制完成，可预览并下载。';resetControls();
      });
      stream.getVideoTracks().forEach(track=>track.addEventListener('ended',stopRecording));
      recorder.start(1000);startedAt=Date.now();stop.disabled=false;status.textContent='录制中 · 00:00';
      timer=setInterval(()=>{const seconds=Math.floor((Date.now()-startedAt)/1000);status.textContent='录制中 · '+String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')},1000);
    }catch(error){stream?.getTracks().forEach(track=>track.stop());stream=null;recorder=null;status.textContent=error.name==='NotAllowedError'?'未授权共享，录制没有开始。':(error.message||'无法启动录制。');resetControls()}
  });
  stop.addEventListener('click',stopRecording);
  window.addEventListener('beforeunload',()=>{if(recorder&&recorder.state!=='inactive')recorder.stop();stream?.getTracks().forEach(track=>track.stop());if(previewUrl)URL.revokeObjectURL(previewUrl)});
})();
