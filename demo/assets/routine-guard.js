/* 自动日程跨时段时取消过期路线和回调，手动动作不受此规则影响。 */
const guardedRoutine=reconcileRoutine,guardedGo=goPlace,guardedBeginAction=beginAction,guardedStep=simulationStep,guardedSetClock=setClock;
let planningRoutine=false;
function routineSegment(){let s=data.state,h=s.time;return (s.day||1)+':'+(h<7||h>=23?'sleep':h<8?'morning':h<12?'work':h<13?'lunch':h<18?'work2':h<19?'settle':h<20?'dinner':h<22?'night':'late')}
function cancelOldRoutine(){let key=routineSegment(),s=data.state,changed=false;if(routeJob&&routeJob.routineSegment&&routeJob.routineSegment!==key){routeJob=null;walking=false;walkAccumulator=0;s.pose='standing';routineKey='';changed=true;note('日程时段已变化，取消之前的自动路线。')}if(s.currentAction&&s.currentAction.routineSegment&&s.currentAction.routineSegment!==key){s.currentAction=null;s.pose='standing';routineKey='';changed=true;note('日程时段已变化，结束之前的自动活动。')}return changed}
reconcileRoutine=function(){if(data.state.shelfInspection)return;planningRoutine=true;try{guardedRoutine()}finally{planningRoutine=false}};
goPlace=function(id,done){let origin=planningRoutine?routineSegment():null;let arrived=done&&function(){if(origin&&origin!==routineSegment())return;let previous=planningRoutine;planningRoutine=!!origin;try{done()}finally{planningRoutine=previous}};let result=guardedGo(id,arrived);if(result&&origin&&routeJob)routeJob.routineSegment=origin;return result};
beginAction=function(...args){let result=guardedBeginAction(...args);if(result&&planningRoutine&&data.state.currentAction)data.state.currentAction.routineSegment=routineSegment();return result};
setClock=function(){let previous=data.state.time;guardedSetClock();if(data.state.time!==previous){simAccumulator=0;gamePendingMs=0;data.state.clockFraction=0;cancelOldRoutine();routineKey='';reconcileRoutine();persist()}};
simulationStep=function(){cancelOldRoutine();guardedStep();if(cancelOldRoutine())reconcileRoutine()};
reconcileRoutine();render();
