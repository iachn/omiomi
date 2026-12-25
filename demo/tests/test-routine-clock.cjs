const fs=require('fs'),vm=require('vm'),assert=require('assert');
let now=0,timer;
const c={console,performance:{now:()=>now},setInterval:f=>timer=f,setTimeout:f=>f(),document:{hidden:false,getElementById:()=>({checked:false,value:'1'})},modal:{classList:{contains:()=>false}},clockSpeed:{value:'1'},clock:{},idleToggle:{},idleStatus:{},simulationReport:{},batchButton:{},data:{state:{day:1,time:7.99,position:{x:0,y:0,place:'street'},energy:100,scene:'street'},inventory:[],memory:[],relationships:{},eventLog:[]},seed:{},idleRunning:true,walking:false,persist(){},render(){},note(x){c.data.memory.push(x)},cap:x=>Math.max(0,Math.min(100,x)),pathTo:()=>[{x:5,y:0},{x:10,y:0},{x:15,y:0}],settleTime(){},autoHour(){},stamp:()=>'',alert(){},confirm:()=>true,Blob,URL,BirdMechanic:{renderActor(){}},localStorage:{setItem(){}}};
vm.createContext(c);
vm.runInContext(`var goPlace,move=function(){},routineKey='',reconcileRoutine=function(){if(walking)return;if(data.state.time<8)goPlace('bathroom',()=>goPlace('dining',()=>{data.state.ate=true}));else goPlace('store')},speechForState=()=>'',resetDemo=function(){},exportJSON=function(){},beginAction=function(){return true},setClock=function(){},persistNormalPlaceholder;`,c);
vm.runInContext(fs.readFileSync('assets/simulator.js','utf8'),c);
vm.runInContext(fs.readFileSync('assets/routine-guard.js','utf8'),c);
assert.equal(vm.runInContext('routeJob.id',c),'bathroom');
// 进入营业时段，旧的洗漱路线和随后吃饭的回调必须取消。
vm.runInContext('simulationStep()',c);
assert.equal(vm.runInContext('routeJob.id',c),'store');
for(let i=0;i<3;i++)vm.runInContext('advanceRoute()',c);
assert.equal(c.data.state.position.place,'store');assert.equal(c.data.state.ate,undefined);
// 行走不推进时钟；1× 下 1 秒后只经过 1 游戏秒。
vm.runInContext("goPlace('bathroom')",c);const start=c.data.state.time;
for(let i=0;i<10;i++){now+=100;timer()}
assert.equal(c.data.state.position.x,5);assert.equal(c.data.state.time,start);assert(c.clock.textContent.endsWith(':01'));
vm.runInContext('setRunning(false)',c);const display=c.clock.textContent;now+=3000;timer();assert.equal(c.clock.textContent,display);
vm.runInContext('setRunning(true)',c);for(let i=0;i<10;i++){now+=100;timer()}assert(c.clock.textContent.endsWith(':02'));
for(let i=0;i<5980;i++){now+=100;timer()}
assert(Math.abs(c.data.state.time-(Math.round((start+1/6)*60)/60))<1e-8,'600 real seconds advance one 10-minute simulation step');
console.log('PASS 日程变更取消旧路线；1× 时钟、行走与暂停互不干扰');
