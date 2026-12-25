const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(process.argv[2]||'miou-agent-demo.html','utf8');
function create(saved){
 const nodes={},storage={'miou-solo-v2':JSON.stringify(saved)};
 const canvas=new Proxy({measureText:t=>({width:String(t).length*8})},{get:(o,k)=>o[k]||(()=>{})});
 function element(id=''){return {id,value:id==='clockSpeed'?'1':id==='testDays'?'1':'',checked:true,style:{},dataset:{},classList:{contains:()=>false,add(){},remove(){}},textContent:'',innerHTML:'',addEventListener(){},appendChild(){},getContext(){return canvas},click(){}}}
 for(const m of html.matchAll(/\bid="([^"]+)"/g))nodes[m[1]]=element(m[1]);
 const c={console,Math,Date,JSON,Blob,URL,performance:{now:()=>0},localStorage:{getItem:k=>storage[k]??null,setItem:(k,v)=>storage[k]=v},document:{hidden:false,getElementById:id=>nodes[id]||null,querySelectorAll:()=>[],createElement:()=>element()},Image:class{constructor(){this.complete=false;this.naturalWidth=0}addEventListener(){}},setInterval(){},clearInterval(){},setTimeout(){},requestAnimationFrame(){},alert:x=>{throw Error(x)},confirm:()=>true,...nodes};c.window=c;c.addEventListener=()=>{};vm.createContext(c);
 for(const m of html.matchAll(/<script(?:\s+src="([^"]+)")?[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(m[1]?fs.readFileSync(m[1],'utf8'):m[2],c,{filename:m[1]||'inline'});
 return c;
}
const base={schemaVersion:'1.1',agent:{id:'miou-grocery-owner-001',name:'米欧',role:'杂货铺老板',bio:'',traits:[]},state:{day:1,time:0,position:{x:30,y:15,place:'store'},scene:'street',pose:'standing',layoutVersion:2,energy:60,wealth:100,mood:70,health:90,magic:0,salesProgress:0,ringActivated:false},inventory:[{name:'轻盈药水',type:'potion',price:10,qty:0}],relationships:{},memory:[],eventLog:[],wealthSeedMigrated:true};
function run(goal){
 let seed=JSON.parse(JSON.stringify(base));seed.state.salesProgress=goal?6:0;
 let c=create(seed);vm.runInContext("data.inventory.forEach(x=>{if(x.type==='stock')x.qty=0})",c);
 function advance(seconds){for(let i=0;i<seconds;i++)vm.runInContext('gamePulse()',c)}
 function s(){return vm.runInContext('JSON.parse(JSON.stringify(data.state))',c)}
 function check(at,expected){let state=s();try{expected(state)}catch(e){throw Error((goal?'达标':'未达标')+' '+at+' 状态 '+JSON.stringify(state)+'\n'+e.message)}}
 advance(300);check('00:05',x=>{assert.equal(x.pose,'sleeping');assert.equal(x.position.place,'home');assert(x.intent.includes('睡觉'))});
 vm.runInContext('render()',c);assert.equal(c.condition.textContent,'夜间休息');
 advance(7*3600+300-300);check('07:05',x=>{assert.equal(x.pose,'washing');assert(x.intent.includes('洗漱'))});
 advance(600);check('07:15',x=>{assert.equal(x.pose,'eating');assert(x.intent.includes('吃饭'))});
 advance(50*60);check('08:05',x=>{assert(x.shelfInspection);assert(x.intent.includes('检查'))});
 advance(60*60);check('09:05',x=>{assert.equal(x.position.place,'store');assert.equal(x.position.x,30);assert(x.intent.includes('营业'))});
 vm.runInContext('render()',c);assert.equal(c.condition.textContent,'白天营业');
 advance(3*3600);check('12:05',x=>{assert.equal(x.pose,'eating');assert(x.intent.includes('吃饭'))});
 advance(3600);check('13:05',x=>{assert.equal(x.position.place,'store');assert(x.intent.includes('营业'))});
 advance(4*3600);check('17:05',x=>{assert.equal(x.position.place,'store');assert(x.intent.includes('销量'))});
 advance(3600);check('18:05',x=>{assert.equal(x.position.place,'store');assert(x.intent.includes('结算'));assert.equal(x.ringActivated,goal)});
 advance(3600);check('19:05',x=>{assert.equal(x.pose,'eating');assert(x.intent.includes('吃饭'))});
 advance(3600);check('20:05',x=>{if(goal){assert.equal(x.scene,'basement');assert.equal(x.scheduleTask.kind,'potion');assert(x.intent.includes('制作'))}else{assert.equal(x.nightPace.phase,'pacing');assert(x.intent.includes('踱步'))}});
 advance(35*60);check('20:40',x=>{if(goal){assert.equal(x.scene,'basement');assert.equal(x.magic,4)}else assert.equal(x.nightPace,null)});
 advance(85*60);check('22:05',x=>{if(goal){assert.equal(x.scene,'basement');assert(x.intent.includes('夜间'))}else{assert.equal(x.pose,'reading');assert(x.intent.includes('阅读'))}});
 advance(90*60);check('23:35',x=>{assert.equal(x.pose,'washing');assert(x.intent.includes('洗漱'))});
 advance(30*60);check('次日 00:05',x=>{assert.equal(x.pose,'sleeping');assert(x.intent.includes('睡觉'))});
 advance(8*3600);check('次日 08:05',x=>{assert.equal(x.day,2);assert(x.shelfInspection);assert(x.intent.includes('检查'))});
 console.log('PASS '+(goal?'销售达标':'销售未达标')+'：全天关键时段、位置、动作与意图');
}
run(false);run(true);
{
 let c=create(JSON.parse(JSON.stringify(base)));
 vm.runInContext("data.state.currentAction={id:'organize',remainingMinutes:30};timeChoice.value='07:30';setClock()",c);
 assert(vm.runInContext("data.state.intent.includes('卫生间')&&idleRunning&&!data.state.currentAction",c),'运行中调到 07:30 应继续运行并准备洗漱');
 for(let i=0;i<100;i++)vm.runInContext('gamePulse()',c);
 assert.equal(vm.runInContext('data.state.pose',c),'washing');
 vm.runInContext("timeChoice.value='08:00';setClock()",c);
 assert(vm.runInContext('!!data.state.shelfInspection',c),'调到 08:00 应自动安排巡检');
 vm.runInContext("timeChoice.value='08:50';setClock()",c);
 assert(vm.runInContext("data.state.intent.includes('准备营业')",c),'08:50 应如实显示时间不足并准备营业');
 vm.runInContext("timeChoice.value='20:00';setClock()",c);
 for(let i=0;i<100;i++)vm.runInContext('gamePulse()',c);
 assert.equal(vm.runInContext('data.state.nightPace.phase',c),'pacing','调到未达标的 20:00 应安排踱步');
 vm.runInContext("setRunning(false);timeChoice.value='12:00';setClock()",c);
 assert(vm.runInContext("!idleRunning&&data.state.intent.includes('餐厅')",c),'暂停时调时应保持暂停，并准备午餐');
 console.log('PASS 手动调时：取消旧动作，并按新时段安排洗漱、巡检或踱步');
}
