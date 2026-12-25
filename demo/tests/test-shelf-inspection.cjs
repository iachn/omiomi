const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('miou-agent-demo.html','utf8'),map=fs.readFileSync('assets/map-layout.js','utf8');
const pathCode=html.split('\n').find(x=>x.startsWith('function traversable'));
const blockedCode=map.slice(map.indexOf('blocked=function'),map.indexOf('\ngoPlace='));
const c={console,data:{state:{position:{x:30,y:15,place:'store'},scene:'street',energy:100,pose:'standing'},memory:[]},placesV2:{},walking:false,routeJob:null,routineKey:'work',document:{getElementById:()=>({})},alert(x){throw Error(x)},persist(){},note(x){c.data.memory.push(x)},cap:x=>Math.max(0,Math.min(100,x))};
vm.createContext(c);
vm.runInContext(`var blocked,act=function(){},move=function(){},autoHour=function(){},autoNight=function(){},render=function(){},speechForState=()=>'',openBasement=function(){},reconcileRoutine=function(){};
var goPlace=function(id,done){let target=placesV2[id],path=pathTo(data.state.position,target);if(!path)return false;walking=true;routeJob={id,target,path,onArrival:done};return true};
var gamePulse=function(){if(!routeJob)return;let j=routeJob;if(j.path.length){let p=j.path.shift();data.state.position={...p,place:'lane'};data.state.energy=cap(data.state.energy-1/12)}if(!j.path.length){data.state.position.place=j.id;walking=false;routeJob=null;j.onArrival?.()}};`,c);
vm.runInContext(blockedCode+'\n'+pathCode,c);
vm.runInContext(fs.readFileSync('assets/shelf-inspection.js','utf8'),c);
vm.runInContext("act('inspect')",c);
for(let index=0;index<5;index++){
 let count=0;
 while(c.data.state.shelfInspection.phase==='walking'){
  let before={...c.data.state.position};vm.runInContext('gamePulse()',c);
  let after=c.data.state.position;assert(!(before.x!==after.x&&before.y!==after.y),'只能横竖行走');
  assert(vm.runInContext(`!blocked(${after.x},${after.y})`,c),'不能穿过货架或墙');
  assert(++count<100,'必须能找到货架');
 }
 let task=c.data.state.shelfInspection;assert.equal(task.index,index);assert.equal(task.remainingSeconds,300);
 let position={...c.data.state.position};for(let i=0;i<299;i++)vm.runInContext('gamePulse()',c);
 assert.equal(c.data.state.shelfInspection.index,index);assert.equal(c.data.state.shelfInspection.remainingSeconds,1);assert.deepEqual(c.data.state.position,position);
 vm.runInContext('gamePulse()',c);
}
assert.equal(c.data.state.shelfInspection,null);assert.equal(c.data.memory.filter(x=>x.startsWith('完成检查')).length,5);
assert(c.data.memory.some(x=>x.includes('体力 −2')));console.log('PASS 五个货架依次抵达，每个停留 300 游戏秒，路径无穿墙');
