/* 上午自动巡检；未达标的晚上在店里来回踱步十分钟。 */
const dailyBasePulse=gamePulse,dailyBaseRoutine=reconcileRoutine,dailyBaseAct=act,dailyBaseGo=goPlace,dailyBaseMove=move,dailyBaseHour=autoHour,dailyBaseNight=autoNight,dailyBaseSpeech=speechForState,dailyBaseRender=render,dailyBaseBeginInspection=beginShelfInspection,dailyBaseDraw=drawMiou;
const miouSide=new Image();miouSide.src='assets/miou-side.png';miouSide.onload=()=>{drawScene();paintActionGallery()};
function paintPaceGallery(canvas){
 const c=canvas.getContext('2d');let phase=0,last=0;
 function frame(now){if(!canvas.isConnected)return;if(!last)last=now;
  if(idleRunning&&document.getElementById('animationEnabled').checked&&now-last>=500){phase=(phase+1)%4;last=now}
  c.clearRect(0,0,canvas.width,canvas.height);c.imageSmoothingEnabled=false;let offset=[-12,0,12,0][phase];
  c.save();c.translate(60+offset,50);if(phase>=2)c.scale(-1,1);c.drawImage(miouSide,328,68,536,1192,-20,-45,40,90);c.restore();requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);
}
placesV2.pacingSpot={name:'杂货铺内的空地',x:25,y:55};
function failedNight(){let s=data.state;return s.scene==='street'&&!!s.nightEvaluable&&!s.ringActivated&&(s.time>=20||s.time<1)}
function eveningKey(){return (data.state.day||1)-(data.state.time<1?1:0)}
beginShelfInspection=function(kind='inspect'){let ok=dailyBaseBeginInspection(kind);if(ok&&kind==='inspect')data.state.inspectionDay=data.state.day||1;return ok};
function pacingTravel(task){
 task.phase='walking';data.state.intent='前往杂货铺空地，来回踱步。';
 if(!dailyBaseGo('pacingSpot',()=>{if(data.state.nightPace!==task)return;task.phase='pacing';task.remainingSeconds=600;task.step=0;task.direction='right';data.state.pose='pacing';data.state.intent='今晚无法进入地下室，在店里踱步。';note('米欧侧身来回踱步，持续 10 游戏分钟。')})){
  data.state.nightPace=null;routineKey='';note('暂时找不到店内踱步的位置。');return false
 }
 return true;
}
function beginPacing(manual=false){
 let s=data.state;if(!failedNight()){if(manual)alert('只有当晚无法进入地下室时，米欧才会在店里踱步。');return false}
 if(s.shelfInspection||s.currentAction||walking||s.nightPace){if(manual)alert('米欧正在行动，请等当前动作完成。');return false}
 let task=s.nightPace={phase:'walking',day:eveningKey(),remainingSeconds:600,step:0,direction:'right'};
 if(!pacingTravel(task))return false;s.nightPaceDay=task.day;persist();return true;
}
function forceShelfInspection(){
 let s=data.state;if(batchMode){alert('请先停止多日测试。');return}
 if(s.scene==='basement'){alert('请先返回杂货铺，再开始巡检。');return}
 routeJob=null;walking=false;walkAccumulator=0;s.currentAction=null;s.nightPace=null;s.shelfInspection=null;s.pose='standing';routineKey='';
 note('按下立即巡检：停止当前动作，开始检查五个货架。');
 if(!idleRunning)setRunning(true);
 beginShelfInspection();persist();
}
reconcileRoutine=function(){
 let s=data.state;if(s.nightPace)return;
 if(failedNight()&&s.nightPaceDay!==eveningKey())return;
 dailyBaseRoutine();
};
act=function(type){if(data.state.nightPace){alert('米欧正在踱步，请等他平静下来。');return}if(type==='pace')return beginPacing(true);return dailyBaseAct(type)};
goPlace=function(id,done){if(data.state.nightPace){note('米欧正在踱步。');return false}return dailyBaseGo(id,done)};
move=function(dx,dy){if(!data.state.nightPace)dailyBaseMove(dx,dy)};
autoHour=function(h){if(!data.state.nightPace)dailyBaseHour(h)};
autoNight=function(){if(!data.state.nightPace)dailyBaseNight()};
function prepareDailyBehavior(){
 let s=data.state,day=s.day||1;
 if(s.nightPace&&!failedNight()){if(s.nightPace.phase==='walking'){routeJob=null;walking=false}s.nightPace=null;s.pose='standing';routineKey='';reconcileRoutine();return}
 if(failedNight()&&s.nightPaceDay!==eveningKey()&&!s.nightPace&&!s.shelfInspection&&!s.currentAction){
  if(walking&&routeJob?.routineSegment&&routeJob.id==='living'){routeJob=null;walking=false;s.pose='standing';routineKey=''}
  if(!walking)beginPacing();
  return;
 }
 if(s.time>=8&&s.time<18&&(s.time<12||s.time>=13)&&s.inspectionDay!==day&&!s.shelfInspection&&!s.nightPace&&!walking&&s.scene==='street'){
  if(s.currentAction?.id==='organize'){s.currentAction=null;s.pose='standing';note('结束旧的原地整理动作，开始逐个检查货架。')}
  if(!s.currentAction)beginShelfInspection();
 }
}
gamePulse=function(){
 let task=data.state.nightPace,pacing=task&&task.phase==='pacing';dailyBasePulse();
 if(pacing&&data.state.nightPace===task&&task.phase==='pacing'){
  task.remainingSeconds--;if(task.remainingSeconds%2===0){let pattern=[30,35,30,25],x=pattern[task.step%4];task.direction=x>data.state.position.x?'right':'left';data.state.position={x,y:55,place:'store'};task.step++}
  if(task.remainingSeconds<=0){data.state.nightPace=null;data.state.energy=cap(data.state.energy-2);data.state.pose='standing';data.state.intent='踱步结束，准备休息。';note('米欧踱步 10 游戏分钟，体力 −2。');routineKey='';reconcileRoutine()}
 }
 prepareDailyBehavior();
};
speechForState=function(s){return s.nightPace?(s.nightPace.phase==='walking'?'今晚先留在店里。':'今天没能进去……怎么办？'):dailyBaseSpeech(s)};
render=function(){dailyBaseRender();let task=data.state.nightPace,p=document.getElementById('actionProgress');if(task&&p)p.textContent=task.phase==='walking'?'前往店内空地踱步':'来回踱步 · 剩余 '+Math.floor(task.remainingSeconds/60)+' 分 '+String(task.remainingSeconds%60).padStart(2,'0')+' 秒'};
drawMiou=function(c,s){
 if(!s.nightPace||s.nightPace.phase!=='pacing'||!miouSide.complete||!miouSide.naturalWidth){dailyBaseDraw(c,s);return}
 let x=s.position.x*8,y=s.position.y*4.8;c.save();c.translate(x,y);if(s.nightPace.direction==='left')c.scale(-1,1);c.drawImage(miouSide,328,68,536,1192,-13,-29,26,48);c.restore();
 let words=speechForState(s);c.font='11px Microsoft YaHei';let bw=Math.min(160,c.measureText(words).width+14),bx=Math.max(2,Math.min(798-bw,x-bw/2)),by=Math.max(2,y-52);c.fillStyle='#fff9e9';c.fillRect(bx,by,bw,19);c.strokeStyle='#795a3e';c.strokeRect(bx,by,bw,19);c.fillStyle='#3b3329';c.fillText(words,bx+7,by+13)
};
if(data.state.nightPace?.phase==='walking'){walking=false;routeJob=null;if(failedNight())pacingTravel(data.state.nightPace);else data.state.nightPace=null}
render();
