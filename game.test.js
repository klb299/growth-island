const test = require('node:test');
const assert = require('node:assert/strict');
const Game = require('./game');
const monday = Game.today(new Date(2026,11,21));
function run(state,id,payload,now=monday) {
  return Game.apply(state,{id,day:Game.view(state,now).day,payload},now);
}
test('答错可重试，升级保留溢出经验，同一任务只发一次奖励',()=>{
  const start = Game.create(monday);
  assert.throws(()=>run(start,'learn',{answer:0}));
  assert.equal(Game.view(start,monday).experience,410);
  const after = run(start,'learn',{answer:1,xp:9999});
  const {lv,progress,earned} = Game.view(after,monday);
  assert.equal(lv,4);
  assert.equal(progress,10);
  assert.ok(earned.includes('star'));
  assert.throws(()=>run(after,'learn',{answer:1}));
});
test('连续七天领宝箱，次日开始新一轮，断签后重新计数',()=>{
  let state = Game.create(monday);
  for (let i=0;i<4;i++) {
    state=run(state,'sign',{},monday+i);
    assert.throws(()=>run(state,'sign',{},monday+i));
    assert.equal(state.events.at(-1).xp, i===3?90:10);
  }
  assert.ok(Game.view(state,monday+3).earned.includes('chest'));
  assert.equal(Game.view(state,monday+4).position,0);
  assert.equal(Game.view(state,monday+4).streak,7);
  assert.equal(Game.view(state,monday+5).streak,0);
  assert.equal(Game.view(state,monday+5).experience,530);
});
test('周一刷新周任务，每日任务跨日刷新，历史徽章保留',()=>{
  let state = Game.create(monday);
  assert.throws(()=>run(state,'thanks',{who:Game.colleagues[0],text:'    '}));
  state=run(state,'thanks',{who:Game.colleagues[0],text:'谢谢你的协助'});
  state=run(state,'ai',{who:Game.colleagues[1],project:Game.projects[0],text:'让会议记录更准确'});
  state=run(state,'learn',{answer:1});
  assert.equal(Game.view(state,monday).done.length,4);
  assert.deepEqual(Game.view(state,monday+6).done,['ai','review']);
  assert.deepEqual(Game.view(state,monday+7).done,[]);
  state=run(state,'review',{text:'下周二前对齐培训目标'},monday+7);
  assert.ok(Game.view(state,monday+7).earned.includes('target'));
  assert.deepEqual(Game.view(state,monday+7).done,['review']);
});
