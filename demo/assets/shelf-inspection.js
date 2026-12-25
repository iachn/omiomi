/* 巡检按游戏秒计时：五个货架各停留 300 秒，行走和暂停沿用模拟器。 */
const inspectionShelves=[
 {id:'shelfDigital',name:'数码产品区',x:25,y:25},
 {id:'shelfClothes',name:'服装配饰区',x:25,y:45},
 {id:'shelfHousehold',name:'生活用品区',x:35,y:25},
 {id:'shelfSnacks',name:'零食饮品区',x:35,y:35},
 {id:'shelfFestival',name:'节庆用品区',x:35,y:50}
];
for(const shelf of inspectionShelves)placesV2[shelf.id]=shelf;
const inspectionBaseAct=act,inspectionBaseGo=goPlace,inspectionBaseMove=move,inspectionBaseHour=autoHour,inspectionBaseNight=autoNight,inspectionBasePulse=gamePulse,inspectionBaseRender=render,inspectionBaseSpeech=speechForState,inspectionBaseOpen=openBasement;
function inspectionTravel(){
 const task=data.state.shelfInspection,shelf=task&&inspectionShelves[task.index];if(!shelf)return;
 task.phase='walking';task.remainingSeconds=task.waitSeconds||300;data.state.intent='前往'+shelf.name+(task.kind==='organize'?'整理货架。':'检查货架。');
 if(!inspectionBaseGo(shelf.id,()=>{
  const current=data.state.shelfInspection;if(current!==task)return;
  task.phase='checking';task.remainingSeconds=task.waitSeconds||300;data.state.pose='standing';
  data.state.intent='正在'+(task.kind==='organize'?'整理':'检查')+shelf.name+'，停留 '+(task.remainingSeconds/60)+' 游戏分钟。';note('到达'+shelf.name+'，开始'+(task.kind==='organize'?'整理':'检查')+'货架。');
 })){data.state.shelfInspection=null;data.state.pose='standing';routineKey='';note('暂时找不到前往'+shelf.name+'的路线，巡检已停止。');return false}
 return true;
}
function beginShelfInspection(kind='inspect'){
 let s=data.state;if(s.currentAction||walking||s.shelfInspection){alert('米欧正在行动，请等当前动作完成。');return false}
 if(s.scene==='basement'){alert('请先返回杂货铺，再开始检查货架。');return false}
 let organize=kind==='organize',waitSeconds=organize?360:300;s.shelfInspection={index:0,phase:'walking',remainingSeconds:waitSeconds,waitSeconds,kind};
 note(organize?'开始依次整理五个货架，每个货架停留 6 游戏分钟。':'开始依次检查五个货架，每个货架停留 5 游戏分钟。');
 let ok=inspectionTravel();persist();return ok;
}
act=function(type){if(data.state.shelfInspection){alert('米欧正在处理货架，请等结束后再操作。');return}if(type==='inspect'||type==='organize')return beginShelfInspection(type);return inspectionBaseAct(type)};
goPlace=function(id,done){if(data.state.shelfInspection){note('米欧正在检查货架，请等巡检结束。');return false}return inspectionBaseGo(id,done)};
move=function(dx,dy){if(data.state.shelfInspection)return;inspectionBaseMove(dx,dy)};
autoHour=function(h){if(!data.state.shelfInspection)inspectionBaseHour(h)};
autoNight=function(){if(!data.state.shelfInspection)inspectionBaseNight()};
openBasement=function(){if(data.state.shelfInspection){alert('请等巡检结束后再打开地下室。');return}inspectionBaseOpen()};
gamePulse=function(){
 let task=data.state.shelfInspection,checking=task&&task.phase==='checking';inspectionBasePulse();
 if(!checking||data.state.shelfInspection!==task||task.phase!=='checking')return;
 task.remainingSeconds--;
 if(task.remainingSeconds>0)return;
 let shelf=inspectionShelves[task.index],category={shelfDigital:'数码产品',shelfClothes:'服装配饰',shelfHousehold:'生活用品',shelfSnacks:'零食饮品',shelfFestival:'节庆用品'}[shelf.id];
 let stock=(data.inventory||[]).filter(item=>item.category===category&&item.type==='stock'),quantity=stock.reduce((sum,item)=>sum+(Number(item.qty)||0),0);
 note('完成'+(task.kind==='organize'?'整理':'检查')+shelf.name+'：'+stock.length+' 种商品，库存共 '+quantity+' 件。');task.index++;
 if(task.index<inspectionShelves.length){inspectionTravel();return}
 let organize=task.kind==='organize';data.state.shelfInspection=null;if(!organize)data.state.energy=cap(data.state.energy-2);data.state.pose='standing';
 data.state.intent=organize?'五个货架整理完毕。':'五个货架检查完毕。';note(organize?'五个货架全部整理完成。':'五个货架全部检查完成，体力 −2。');routineKey='';reconcileRoutine();
};
speechForState=function(s){let task=s.shelfInspection;if(task){let name=inspectionShelves[task.index]?.name||'货架';return task.phase==='walking'?'去'+name+'看看。':'正在'+(task.kind==='organize'?'整理':'检查')+name+'。'}return inspectionBaseSpeech(s)};
render=function(){inspectionBaseRender();let task=data.state.shelfInspection,p=document.getElementById('actionProgress');if(task&&p){let n=inspectionShelves[task.index]?.name||'货架',sec=task.remainingSeconds;p.textContent=(task.kind==='organize'?'货架整理 ':'货架巡检 ')+(task.index+1)+'/5 · '+n+' · '+(task.phase==='walking'?'正在前往':'剩余 '+Math.floor(sec/60)+' 分 '+String(sec%60).padStart(2,'0')+' 秒')}};
if(data.state.shelfInspection?.phase==='walking'){walking=false;routeJob=null;inspectionTravel()}
render();
