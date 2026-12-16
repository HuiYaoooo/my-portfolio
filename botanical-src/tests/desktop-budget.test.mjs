import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDesktopBudget,desktopPixelRatio} from '../src/effects/desktop-budget.js';

function frameClock(budget) {
  let now=0;
  let start=true;
  return (fps, windows=1) => {
    for(let i=0;i<windows;i++) {
      if(start) budget.sample(now);
      for(let j=1;j<=fps*1.5;j++) start=budget.sample(now+j*1000/fps);
      now+=1500;
    }
  };
}

test('device hints only decide the initial tier', () => {
  assert.equal(createDesktopBudget().profile.name,'full');
  assert.equal(createDesktopBudget({hardwareConcurrency:4}).profile.name,'balanced');
  const budget=createDesktopBudget({deviceMemory:4});
  frameClock(budget)(60,5);
  assert.equal(budget.profile.name,'full');
});
test('each sustained load adjusts the sky, mirror and focus budget', () => {
  for(const [fps,tier] of [[60,'full'],[46,'balanced'],[30,'efficient'],[18,'light']]){
    const budget=createDesktopBudget();
    frameClock(budget)(fps,2);
    assert.equal(budget.profile.name,tier);
    assert.ok(budget.profile.taps >= 8);
  }
});
test('navigation and an isolated slow interval do not lower quality',()=>{
  const b=createDesktopBudget();
  frameClock(b)(18);
  assert.equal(b.profile.name,'full');
  b.reset();
  frameClock(b)(18);
  assert.equal(b.profile.name,'full');
  for(let i=0;i<180;i++)b.sample(1500+(i+1)*1000/60);
  assert.equal(b.profile.name,'full');
});
test('recovers one step at a time and delays a failed upgrade',()=>{
  const b=createDesktopBudget();
  const run=frameClock(b);
  run(20,2);
  run(60,4);
  assert.equal(b.profile.name,'light');
  run(60,1);
  assert.equal(b.profile.name,'efficient');
  run(20,2);
  run(60,8);
  assert.equal(b.profile.name,'light');
  run(60,24);
  assert.equal(b.profile.name,'efficient');
});
test('keeps foreground detail on normal displays and bounds large buffers',()=>{
  const high=createDesktopBudget().profile;
  assert.equal(desktopPixelRatio(high,1440,900,2,4096),1.8);
  assert.equal(desktopPixelRatio(high,1920,1080,1,4096),1);
  const ratio=desktopPixelRatio(high,5120,2880,2,2048);
  assert.ok(5120*ratio<=2048);
  assert.ok(5120*2880*ratio**2<=high.pixels);
});

test('a brief stall does not skip two tiers when the next window is only mildly slow',()=>{
  const budget=createDesktopBudget();
  const run=frameClock(budget);
  run(16);
  run(48);
  assert.equal(budget.profile.name,'balanced');
  assert.equal(desktopPixelRatio(budget.profile,1440,900,2,4096),1.8);
});
