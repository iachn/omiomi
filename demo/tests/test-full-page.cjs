/* 加载实际 HTML 和全部脚本，覆盖旧存档阻塞自动巡检的情况。 */
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(process.argv[2]||'miou-agent-demo.html','utf8');
function load(saved){
 const nodes={},storage={},timers=[];let now=0;if(saved)storage['miou-solo-v2']=JSON.stringify(saved);
 const ctx2d=new Proxy({measureText:t=>({width:String(t).length*8})},{get:(o,k)=>o[k]||(()=>{})});
 function element(id=''){return {id,value:id==='clockSpeed'?'1':id==='testDays'?'1':'',checked:true,style:{},dataset:{},classList:{contains:()=>false,add(){},remove(){}},textContent:'',innerHTML:'',children:[],addEventListener(){},appendChild(x){this.children.push(x)},replaceChildren(){this.children=[]},getContext(){return ctx2d},click(){}}}
 for(const match of html.matchAll(/\bid="([^"]+)"/g))nodes[match[1]]=element(match[1]);
 const c={console,Math,Date,JSON,Blob,URL,performance:{now:()=>now},localStorage:{getItem:k=>storage[k]??null,setItem:(k,v)=>{storage[k]=v}},document:{hidden:false,getElementById:id=>nodes[id]||null,querySelectorAll:()=>[],createElement:()=>element()},Image:class{constructor(){this.complete=false;this.naturalWidth=0}addEventListener(){}},setInterval(fn){timers.push(fn)},clearInterval(){},setTimeout(){},requestAnimationFrame(){},alert:x=>{throw Error(x)},confirm:()=>true,...nodes};c.window=c;c.addEventListener=()=>{};
 vm.createContext(c);
 for(const m of html.matchAll(/<script(?:\s+src="([^"]+)")?[^>]*>([\s\S]*?)<\/script>/g)){
  const file=m[1]||'inline';vm.runInContext(m[1]?fs.readFileSync(m[1],'utf8'):m[2],c,{filename:file});
 }
 return {c,storage,nodes,advance(ms){for(let elapsed=0;elapsed<ms;elapsed+=100){now+=100;for(const timer of timers)timer()}}};
}
const fresh=load();for(let i=0;i<40;i++)vm.runInContext('gamePulse()',fresh.c);
assert(vm.runInContext("data.state.position.place==='store'&&data.state.intent.includes('营业')",fresh.c),'09:00 应在收银台营业');
const prior=JSON.parse(fresh.storage['miou-inspection-verified-v1']||fresh.storage['miou-solo-v2']);prior.state.position={x:30,y:15,place:'store'};prior.state.time=8;prior.state.pose='using';prior.state.currentAction={id:'organize',label:'整理货架',remainingMinutes:30};delete prior.state.inspectionDay;delete prior.state.shelfInspection;delete prior.state.scheduleVersion;
const restored=load(prior);for(let i=0;i<40;i++)vm.runInContext('gamePulse()',restored.c);
assert(vm.runInContext('!!data.state.shelfInspection',restored.c),'旧的整理动作不能阻止巡检');
assert(vm.runInContext('data.state.position.x!==30||data.state.position.y!==15',restored.c),'旧存档中米欧也必须离开收银台');
assert(vm.runInContext('data.state.currentAction===null',restored.c));
for(let i=0;i<1700;i++)vm.runInContext('gamePulse()',restored.c);
assert.equal(vm.runInContext("data.eventLog.filter(x=>x.text.startsWith('完成检查')).length",restored.c),5,'五个货架必须全部检查');
assert(vm.runInContext('data.state.shelfInspection===null',restored.c));
const manual=load();vm.runInContext("data.state.inspectionDay=1;gamePulse();act('organize')",manual.c);
assert.equal(vm.runInContext('data.state.shelfInspection.kind',manual.c),'organize');
for(let i=0;i<50&&vm.runInContext("data.state.shelfInspection.phase==='walking'",manual.c);i++)vm.runInContext('gamePulse()',manual.c);
assert.equal(vm.runInContext('data.state.shelfInspection.remainingSeconds',manual.c),360,'整理每个货架应保留原有总时长');
assert(vm.runInContext('data.state.position.x!==30||data.state.position.y!==15',manual.c),'整理按钮也应实际离开收银台');
const nightSave=JSON.parse(JSON.stringify(prior));nightSave.state.time=20;nightSave.state.currentAction=null;nightSave.state.nightEvaluable=true;nightSave.state.settled=true;nightSave.state.ringActivated=false;
const night=load(nightSave);for(let i=0;i<100;i++)vm.runInContext('gamePulse()',night.c);
assert.equal(vm.runInContext('data.state.nightPace.phase',night.c),'pacing','未达标夜晚应真正走到店内并开始踱步');
assert(vm.runInContext('data.state.position.y===55',night.c),'踱步必须在杂货铺内');
const timed=load(prior);timed.nodes.clockSpeed.value='60';timed.advance(2000);
assert(vm.runInContext('data.state.position.x!==30||data.state.position.y!==15',timed.c),'真实计时器应驱动米欧离开收银台');
assert(vm.runInContext('!!data.state.shelfInspection',timed.c));
assert(timed.nodes.actionProgress.textContent.includes('货架巡检'),'页面必须显示巡检进度');
const slow=load(prior),fast=load(prior);slow.nodes.clockSpeed.value='60';fast.nodes.clockSpeed.value='600';slow.advance(10000);fast.advance(1000);
const snapshot=c=>vm.runInContext('JSON.stringify({position:data.state.position,energy:data.state.energy,time:data.state.time,inspection:data.state.shelfInspection,task:data.state.scheduleTask})',c);
assert.equal(snapshot(slow.c),snapshot(fast.c),'相同游戏时间下快进不能改变位置、任务或体力');
console.log('PASS 完整页面加载：自动日程可从旧存档恢复，并自动巡检');
