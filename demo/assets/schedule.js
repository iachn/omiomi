/* 挂机日程的唯一调度入口。模拟每秒推进路线与短任务，10 分钟结算一次其他动作。 */
const scheduleBasePulse=gamePulse,scheduleBaseRender=render;
prepareDailyBehavior=function(){};
cancelOldRoutine=function(){return false};
note=function(text){
 let s=data.state,day=s.day||1,seconds=((Math.floor(s.time*3600+simAccumulator*600+gamePendingMs/1000+1e-5)%86400)+86400)%86400;
 let time=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
 data.memory.unshift({day,time,text});data.memory=data.memory.slice(0,12);
 data.eventLog.unshift({at:new Date().toISOString(),day,simulationTime:time,text});
};
function scheduleSlot(h){
 if(h<7)return 'sleep';if(h<8)return 'morning';if(h<9)return 'prepare';
 if(h<12)return 'workMorning';if(h<13)return 'lunch';if(h<17)return 'workAfternoon';
 if(h<18)return 'salesReview';if(h<19)return 'settlement';if(h<20)return 'dinner';
 if(h<22)return 'magic';if(h<23.5)return 'late';return 'bedtime';
}
function scheduleKey(){return (data.state.day||1)+':'+scheduleSlot(data.state.time)}
function scheduleDone(key){return !!(data.state.scheduleDone||{})[key]}
function markScheduleDone(key){let s=data.state;s.scheduleDone=s.scheduleDone||{};s.scheduleDone[key]=true;let day=s.day||1;for(let k of Object.keys(s.scheduleDone))if(Number(k.split(':')[0])<day-1)delete s.scheduleDone[k]}
function stopScheduleMotion(){
 let s=data.state;
 if(routeJob){routeJob=null;walking=false}
 if(s.shelfInspection){s.shelfInspection=null}
 if(s.nightPace){s.nightPace=null}
 if(s.currentAction){s.currentAction=null}
 s.scheduleTask=null;s.pose='standing';routineKey='';
}
function enterScheduleSlot(key){
 let s=data.state,old=s.scheduleKey;
 if(old&&old!==key)stopScheduleMotion();
 s.scheduleKey=key;
 let slot=scheduleSlot(s.time);
 if(s.scene==='basement'&&!['magic','late'].includes(slot)){
  s.scene='street';s.position={x:30,y:15,place:'store'};s.pose='standing';note('米欧离开地下室，继续日常活动。')
 }
}
function scheduleRoute(kind,id,after){
 let s=data.state,key=scheduleKey(),task={key,kind,phase:'walking'};s.scheduleTask=task;
 s.intent='前往'+(placesV2[id]?.name||'目的地')+'。';
 let ok=goPlace(id,()=>{if(data.state.scheduleTask!==task||scheduleKey()!==key)return;task.phase='active';after(task)});
 if(!ok){s.scheduleTask=null;s.intent='暂时无法到达目的地，稍后重试。';return false}
 return true;
}
function scheduleWash(nextKind){
 return scheduleRoute('wash','bathroom',task=>{task.kind='wash';task.next=nextKind;task.remainingSeconds=600;data.state.pose='washing';data.state.intent='在卫生间洗漱。'});
}
function scheduleEat(key){
 let s=data.state;
 if((s.mealsEaten||0)>=mealLimit(s.mood)||s.wealth<10){markScheduleDone(key);s.scheduleTask=null;s.intent=s.wealth<10?'余额不足，这一餐暂时省下。':'今天的用餐次数已达上限。';note(s.intent);return}
 scheduleRoute('eat','dining',task=>{task.remainingSeconds=1800;data.state.pose='eating';data.state.intent='坐在餐厅吃饭。'});
}
function scheduleBed(){
 scheduleRoute('sleep','bedroom',task=>{data.state.pose='sleeping';data.state.intent='躺在卧室的床上睡觉。';data.state.scheduleTask=null});
}
function scheduleCounter(text){
 let s=data.state;
 if(s.position.place==='store'&&s.position.x===30&&s.position.y===15&&!walking){s.pose='standing';s.intent=text;return}
 if(scheduleRoute('counter','store',()=>{data.state.pose='standing';data.state.intent=text;data.state.scheduleTask=null}))s.intent='前往收银台：'+text;
}
function scheduleLiving(text){
 let s=data.state;
 if(s.position.place==='home'&&s.position.x===70&&s.position.y===40&&!walking){s.pose='reading';s.intent=text;return}
 scheduleRoute('reading','living',()=>{data.state.pose='reading';data.state.intent=text;data.state.scheduleTask=null});
}
function scheduleMagic(key){
 let s=data.state;
 if(!s.ringActivated){
  if(s.nightEvaluable&&s.nightPaceDay!==(s.day||1)){beginPacing();return}
  scheduleCounter('今晚未达标，在杂货铺休息。');return
 }
 if(s.scene==='basement'){
  if(scheduleDone(key)){s.intent='已制作药水，在地下室研究或休息。';return}
  let task=s.scheduleTask={key,kind:'potion',phase:'active',remainingSeconds:1800};s.pose='using';s.intent='在地下室制作轻盈药水。';note('开始制作轻盈药水，需 30 游戏分钟。');return
 }
 scheduleRoute('enterBasement','counter',task=>{
  if(!data.state.ringActivated||scheduleKey()!==key){data.state.scheduleTask=null;return}
  data.state.scene='basement';data.state.position={x:50,y:75,place:'basement'};data.state.enteredBasementTonight=true;data.state.scheduleTask=null;data.state.pose='using';note('米欧在收银台旁敲击机关，进入地下室。');
 });
}
function runSchedule(){
 let s=data.state,key=scheduleKey(),slot=scheduleSlot(s.time);
 if(s.scheduleKey!==key)enterScheduleSlot(key);
 if(s.scheduleTask){
  if(s.scheduleTask.kind==='inspection'&&!s.shelfInspection){markScheduleDone(key);s.scheduleTask=null}
  else return
 }
 if(s.shelfInspection||s.nightPace||s.currentAction||walking)return;
 if(slot==='sleep'){if(s.pose==='sleeping'&&s.position.place==='home'){s.intent='躺在卧室的床上睡觉。';return}scheduleBed();return}
 if(slot==='morning'){if(!scheduleDone(key)){scheduleWash('eat');return}s.intent='早餐后稍作休息，准备出门。';return}
 if(slot==='prepare'){
  if(!scheduleDone(key)&&s.inspectionDay!==(s.day||1)&&s.time<8.5){if(beginShelfInspection())s.scheduleTask={key,kind:'inspection',phase:'active'};return}
  if(!scheduleDone(key)){
   if(s.inspectionDay!==(s.day||1)){s.inspectionSkippedKey=key;note('距离营业时间不足，今天不再开始完整巡检。')}
   markScheduleDone(key)
  }
  scheduleCounter(s.inspectionSkippedKey===key?'巡检时间不足，在收银台准备营业。':'巡检完成，在收银台准备营业。');return
 }
 if(slot==='workMorning'||slot==='workAfternoon'){scheduleCounter('站在收银台后营业，接待顾客。');return}
 if(slot==='lunch'||slot==='dinner'){if(!scheduleDone(key)){scheduleEat(key);return}s.intent=slot==='lunch'?'午餐后稍作休息。':'晚餐后稍作休息。';return}
 if(slot==='salesReview'){scheduleCounter('在收银台检查今日销量。');return}
 if(slot==='settlement'){scheduleCounter(s.ringActivated?'结算完成，今日达标，戒指已激活。':'结算完成，今日未达标，戒指未激活。');return}
 if(slot==='magic'){scheduleMagic(key);return}
 if(slot==='late'){if(s.scene==='basement'){s.intent='在地下室进行夜间交易或研究。';return}scheduleLiving('在客厅阅读，进行夜间自由活动。');return}
 if(slot==='bedtime'){if(!scheduleDone(key)){scheduleWash('sleep');return}if(s.pose!=='sleeping')scheduleBed();else s.intent='躺在卧室的床上睡觉。'}
}
function completeScheduleTask(task){
 let s=data.state,key=task.key;
 if(scheduleKey()!==key||s.scheduleTask!==task)return;
 if(task.kind==='wash'){
  s.scheduleTask=null;if(task.next==='eat')scheduleEat(key);else{markScheduleDone(key);scheduleBed()}return
 }
 if(task.kind==='eat'){
  if(s.wealth>=10&&(s.mealsEaten||0)<mealLimit(s.mood)){s.wealth-=10;s.energy=cap(s.energy+20);s.mood=cap(s.mood+5);s.mealsEaten=(s.mealsEaten||0)+1;note('坐在餐厅吃了一餐，花费 10 na币。')}
  markScheduleDone(key);s.scheduleTask=null;s.pose='sitting';s.intent='用餐结束，稍作休息。';return
 }
 if(task.kind==='potion'){
  let potion=data.inventory.find(x=>x.name==='轻盈药水');
  if(potion&&s.magic>=1){potion.qty++;s.magic--;s.energy=cap(s.energy-2);note('制作完成：轻盈药水，消耗 1 点魔力。')}
  else note('魔力不足，未制作药水。');
  markScheduleDone(key);s.scheduleTask=null;s.pose='standing';s.intent='地下室工作告一段落。'
 }
}
/* 原模块在时钟推进时调用这些入口，统一由当前日程处理。 */
reconcileRoutine=function(){runSchedule()};
autoNight=function(){};
autoHour=function(hour){
 let s=data.state;
 if(hour>=1&&hour<=7&&s.pose==='sleeping'){s.energy=cap(s.energy+10);if(hour===7)s.health=cap(s.health+5)}
 if(hour>=9&&hour<18&&hour!==12&&s.position.place==='store'&&!walking&&!s.shelfInspection&&!s.scheduleTask){
  let stock=data.inventory.filter(x=>x.type==='stock'&&x.price!=null&&x.qty>0);
  if(stock.length&&s.energy>0){let it=stock[Math.floor(simRandom()*stock.length)];it.qty--;s.wealth+=it.price;s.salesProgress++;s.energy=cap(s.energy-1);note('顾客买走了 '+it.name+'，收入 '+it.price+' na币。')}
 }
 if(hour===22&&s.scene==='basement'&&s.ringActivated){let p=data.inventory.find(x=>x.type==='potion'&&x.qty>0);if(p){p.qty--;s.wealth+=p.price;note('夜间售出 '+p.name+'，收入 '+p.price+' na币。')}}
};
gamePulse=function(){
 runSchedule();let task=data.state.scheduleTask,active=task?.phase==='active'&&Number.isFinite(task.remainingSeconds);
 scheduleBasePulse();
 if(active&&data.state.scheduleTask===task&&scheduleKey()===task.key&&--task.remainingSeconds<=0)completeScheduleTask(task);
 runSchedule();
};
setClock=function(){
 let value=timeChoice.value;if(!/^\d\d:\d\d$/.test(value)){alert('请选择时间。');return}
 let [h,m]=value.split(':').map(Number);if(h>23||m>59){alert('请选择有效时间。');return}
 let s=data.state,before=s.time,target=h+m/60,wasRunning=idleRunning;stopScheduleMotion();s.scheduleKey=null;s.time=target;simAccumulator=0;gamePendingMs=0;s.clockFraction=0;
 if(s.scheduleDone)delete s.scheduleDone[scheduleKey()];
 if(scheduleSlot(target)==='prepare'){delete s.inspectionDay;delete s.inspectionSkippedKey}
 if(scheduleSlot(target)==='magic')delete s.nightPaceDay;
 if(target>=before)settleTime(before);else if(target>=1&&target<18){s.ringActivated=false;s.magic=0;s.settled=false;s.nightEvaluable=false}
 note('手动调整时间至 '+value+'；只重新安排当前时段，不补算跳过的日程。');setRunning(wasRunning);runSchedule();persist();
};
render=function(){
 scheduleBaseRender();let t=data.state.scheduleTask,p=document.getElementById('actionProgress');
 if(t&&p&&t.phase==='active'&&Number.isFinite(t.remainingSeconds))p.textContent='当前日程 · '+(t.kind==='wash'?'洗漱':t.kind==='eat'?'用餐':t.kind==='potion'?'制作药水':t.kind)+' · 剩余 '+Math.floor(t.remainingSeconds/60)+' 分 '+String(t.remainingSeconds%60).padStart(2,'0')+' 秒';
 let s=data.state,slot=scheduleSlot(s.time),labels={sleep:'夜间休息',morning:'起床与早餐',prepare:'营业准备',workMorning:'白天营业',lunch:'午餐与休息',workAfternoon:'白天营业',salesReview:'检查今日销量',settlement:'结算今日销售',dinner:'晚餐与自由活动',magic:s.ringActivated?'地下室工作时段':'今晚无法进入地下室',late:'夜间交易或自由活动',bedtime:'洗漱并准备睡觉'};
 condition.textContent=labels[slot];let px=s.position.x*8,py=s.position.y*4.8;
 if(s.scene==='street'&&px>20&&px<450&&py>35&&py<328)locationName.textContent='米欧杂货铺';
 else if(s.scene==='street'&&px>515&&px<780&&py>35&&py<253)locationName.textContent='米欧的家';
};
/* 恢复旧存档时清除旧版未完成的自动路线，保留财富、库存、关系与记忆。 */
if(data.state.scheduleVersion!==1){stopScheduleMotion();data.state.scheduleVersion=1;data.state.scheduleKey=null;data.state.scheduleDone={};delete data.state.inspectionDay}
else {routeJob=null;walking=false;data.state.scheduleTask=null;data.state.scheduleKey=null}
if(data.state.time>=18&&!data.state.settled){data.state.settled=true;data.state.nightEvaluable=true;data.state.ringActivated=data.state.salesProgress>=6;data.state.magic=data.state.ringActivated?5:0;note('根据今日销售恢复晚间结算状态。')}
else if(data.state.time>=18&&data.state.settled&&data.state.nightEvaluable==null)data.state.nightEvaluable=true;
runSchedule();render();
