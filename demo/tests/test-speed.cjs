const fs=require('fs'),vm=require('vm'),assert=require('assert');
function run(speed,seconds){
 let now=0,timer;
 const c={performance:{now:()=>now},setInterval:f=>timer=f,setTimeout:f=>f(),document:{hidden:false,getElementById:()=>({value:'1'})},modal:{classList:{contains:()=>false}},clockSpeed:{value:String(speed)},clock:{},idleToggle:{},idleStatus:{},simulationReport:{},batchButton:{},data:{state:{time:9,position:{x:0,y:0,place:'street'},energy:100,scene:'street'},inventory:[]},seed:{},idleRunning:true,walking:false,persist(){},note(){},cap:x=>Math.max(0,Math.min(100,x)),pathTo:()=>Array.from({length:80},(_,i)=>({x:(i+1)*5,y:0})),settleTime(){},autoHour(){},reconcileRoutine(){},stamp:()=>'',alert(){},confirm:()=>true};
 vm.createContext(c);vm.runInContext('var goPlace,move,resetDemo,exportJSON,washThen,eatAtTable,sleepAtBed,poseBrief,autoNight,openBasement,toggleIdle;',c);
 vm.runInContext(fs.readFileSync('assets/simulator.js','utf8'),c);
 vm.runInContext("goPlace('store')",c);
 for(let i=0;i<seconds*10;i++){now+=100;timer()}
 return {position:c.data.state.position,energy:c.data.state.energy,time:c.data.state.time,fraction:c.data.state.clockFraction};
}
let normal=run(1,60),fast=run(60,1);assert.deepEqual(fast.position,normal.position);assert.equal(fast.position.x,300);assert.equal(fast.energy,normal.energy);assert(Math.abs(fast.fraction-normal.fraction)<1e-9);assert.equal(fast.time,normal.time);
let longNormal=run(1,600),longFast=run(600,1);assert.deepEqual(longFast.position,longNormal.position);assert.equal(longFast.energy,longNormal.energy);assert.equal(longFast.time,longNormal.time);assert(Math.abs(longFast.fraction-longNormal.fraction)<1e-9);
console.log('PASS 1× / 60× / 600× 在相同游戏时间内的位置、体力与时间一致');
